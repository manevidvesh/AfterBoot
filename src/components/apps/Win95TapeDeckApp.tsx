"use client";

import React, { useEffect, useState } from "react";
import { AUDIO_FRAGMENTS_PUZZLE, TAPE_TRACKS, TapeTrack } from "@/data/osData";
import { audioEngine } from "@/engine/audioEngine";

interface Win95TapeDeckAppProps {
  songIdSolved: boolean;
  audioOrderSolved: boolean;
  muted: boolean;
  onSolvedSongId: () => void;
  onSolvedAudioOrder: () => void;
}

export const Win95TapeDeckApp: React.FC<Win95TapeDeckAppProps> = ({
  songIdSolved,
  audioOrderSolved,
  muted,
  onSolvedSongId,
  onSolvedAudioOrder,
}) => {
  const [tab, setTab] = useState<"deck" | "fragments">(
    songIdSolved && !audioOrderSolved ? "fragments" : "deck"
  );
  const [selectedTrackId, setSelectedTrackId] = useState(TAPE_TRACKS[0].id);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);

  // Corrupted track puzzle
  const [songGuess, setSongGuess] = useState("");
  const [songMsg, setSongMsg] = useState("");

  // Fragment order puzzle
  const [fragOrder, setFragOrder] = useState<string[]>(() =>
    audioOrderSolved
      ? ["frag_1", "frag_2", "frag_3", "frag_4"]
      : ["frag_3", "frag_1", "frag_4", "frag_2"]
  );
  const [fragMsg, setFragMsg] = useState("");

  const activeTrack: TapeTrack =
    TAPE_TRACKS.find((t) => t.id === selectedTrackId) ?? TAPE_TRACKS[0];

  useEffect(() => {
    return () => {
      audioEngine.stopSong();
    };
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    const t = window.setInterval(() => {
      setElapsedSec((prev) => {
        if (prev + 1 >= activeTrack.durationSec) {
          setIsPlaying(false);
          audioEngine.stopSong();
          return activeTrack.durationSec;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [isPlaying, activeTrack.durationSec]);

  const togglePlay = () => {
    if (isPlaying) {
      audioEngine.playClick();
      audioEngine.stopSong();
      setIsPlaying(false);
      return;
    }
    audioEngine.playClick();
    if (elapsedSec >= activeTrack.durationSec) setElapsedSec(0);
    setIsPlaying(true);
    audioEngine.playSong({
      id: activeTrack.id,
      trackNumber: "01",
      title: activeTrack.title,
      artist: "Archive",
      duration: "00:12",
      note: "",
      isFavourite: true,
      tempoMs: activeTrack.tempoMs,
      notesHz: activeTrack.notesHz,
    });
  };

  const handleSongGuess = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = songGuess.trim().toLowerCase();
    if (
      clean === "paper lanterns" ||
      clean === "paperlanterns" ||
      clean === "lanterns" ||
      clean === "paper lantern"
    ) {
      audioEngine.playNotify(false);
      setSongMsg("Track identified: Paper Lanterns. Hidden directory FORGOTTEN surfaced.");
      onSolvedSongId();
    } else {
      audioEngine.playGlitch();
      setSongMsg("Not quite. Check ticket_stub_back.txt inside TARA/letters_and_notes.");
    }
  };

  const moveFrag = (idx: number, dir: -1 | 1) => {
    if (audioOrderSolved) return;
    audioEngine.playClick();
    const next = [...fragOrder];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    setFragOrder(next);
  };

  const verifyFragments = () => {
    const expected = ["frag_1", "frag_2", "frag_3", "frag_4"];
    if (expected.every((id, i) => fragOrder[i] === id)) {
      audioEngine.playNotify(false);
      setFragMsg("Voice recording sequence repaired.");
      onSolvedAudioOrder();
    } else {
      audioEngine.playGlitch();
      setFragMsg('Not quite — order from "red light blinking" to "Look up... Astronomer."');
    }
  };

  return (
    <div className="win95-app-col">
      <div className="win95-tab-row">
        <button
          type="button"
          className={`win95-btn ${tab === "deck" ? "win95-btn-primary" : ""}`}
          onClick={() => {
            audioEngine.playClick();
            setTab("deck");
          }}
        >
          Tape Deck
        </button>
        {songIdSolved && (
          <button
            type="button"
            className={`win95-btn ${tab === "fragments" ? "win95-btn-primary" : ""}`}
            onClick={() => {
              audioEngine.playClick();
              audioEngine.stopSong();
              setIsPlaying(false);
              setTab("fragments");
            }}
            data-testid="tape-fragments-tab"
          >
            Repair Tape {audioOrderSolved ? "(Fixed)" : "(Puzzle)"}
          </button>
        )}
      </div>

      {tab === "deck" ? (
        <div className="win95-inset-box">
          <div className="win95-tab-row" style={{ marginBottom: "0.45rem" }}>
            {TAPE_TRACKS.map((tr) => (
              <button
                key={tr.id}
                type="button"
                className={`win95-btn ${selectedTrackId === tr.id ? "win95-btn-primary" : ""}`}
                onClick={() => {
                  audioEngine.stopSong();
                  setIsPlaying(false);
                  setElapsedSec(0);
                  setSelectedTrackId(tr.id);
                }}
              >
                {tr.id === "corrupted_track" && songIdSolved ? tr.solvedTitle : tr.title}
              </button>
            ))}
          </div>

          <div className="tape-deck-status">
            <strong>
              {activeTrack.id === "corrupted_track" && songIdSolved
                ? activeTrack.solvedTitle
                : activeTrack.title}
            </strong>
            <span>
              00:{String(elapsedSec).padStart(2, "0")} / 00:{activeTrack.durationSec}
            </span>
          </div>

          <div className="win95-tab-row" style={{ margin: "0.4rem 0" }}>
            <button type="button" className="win95-btn" onClick={togglePlay}>
              {isPlaying ? "STOP" : "PLAY"}
            </button>
            {muted && <span className="history-time">(Audio muted — captions shown below)</span>}
          </div>

          <div className="tape-captions-box">
            {activeTrack.captions.map((c, idx) => (
              <div key={idx}>{c.text}</div>
            ))}
          </div>

          {activeTrack.requiresSongIdPuzzle && !songIdSolved && (
            <form className="song-id-form" onSubmit={handleSongGuess}>
              <label htmlFor="song-id-input" className="win95-label">
                Identify corrupted track title:
              </label>
              <div className="win95-address-bar">
                <input
                  id="song-id-input"
                  type="text"
                  className="win95-input"
                  value={songGuess}
                  onChange={(e) => setSongGuess(e.target.value)}
                  placeholder="Track title..."
                />
                <button type="submit" className="win95-btn" data-testid="song-id-submit">
                  VERIFY
                </button>
              </div>
              {songMsg && <div className="history-time">{songMsg}</div>}
            </form>
          )}

          {songIdSolved && (
            <div className="clue-callout" style={{ marginTop: "0.45rem" }}>
              Corrupted track identified: Paper Lanterns.
            </div>
          )}
        </div>
      ) : (
        <div className="win95-inset-box">
          <p className="win95-box-heading">REORDER BROKEN VOICE NOTE</p>
          <p className="history-time" style={{ marginBottom: "0.45rem" }}>
            Arrange the 4 fragments in natural order from start (&quot;red light blinking&quot;) to
            farewell (&quot;Look up... Astronomer&quot;).
          </p>

          <div className="fragment-list" data-testid="audio-fragment-list">
            {fragOrder.map((fid, idx) => {
              const frag = AUDIO_FRAGMENTS_PUZZLE.find((f) => f.id === fid)!;
              return (
                <div key={fid} className="fragment-row">
                  <div style={{ flex: 1 }}>
                    <div className="history-time">{frag.label}</div>
                    <div>{frag.line}</div>
                  </div>
                  <button
                    type="button"
                    className="win95-btn"
                    onClick={() => moveFrag(idx, -1)}
                    disabled={idx === 0 || audioOrderSolved}
                    aria-label={`Move ${frag.label} up`}
                    data-testid={`frag-up-${idx}`}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className="win95-btn"
                    onClick={() => moveFrag(idx, 1)}
                    disabled={idx === fragOrder.length - 1 || audioOrderSolved}
                    aria-label={`Move ${frag.label} down`}
                    data-testid={`frag-down-${idx}`}
                  >
                    ↓
                  </button>
                </div>
              );
            })}
          </div>

          <div className="win95-tab-row" style={{ marginTop: "0.5rem" }}>
            <button
              type="button"
              className="win95-btn win95-btn-primary"
              onClick={verifyFragments}
              disabled={audioOrderSolved}
              data-testid="verify-fragments-btn"
            >
              {audioOrderSolved ? "Tape Repaired ✓" : "Verify Sequence"}
            </button>
            {fragMsg && <span className="history-time">{fragMsg}</span>}
          </div>
        </div>
      )}
    </div>
  );
};
