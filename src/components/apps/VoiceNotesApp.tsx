"use client";

import React, { useEffect, useState } from "react";
import { VOICE_NOTES } from "@/data/memories";
import { audioEngine } from "@/engine/audioEngine";
import { VoiceNote } from "@/types/game";

interface VoiceNotesAppProps {
  truthUnlocked: boolean;
  muted: boolean;
  reducedMotion: boolean;
  initialVoiceId?: string;
  onPlayVoice: (voiceId: string) => void;
  onCompleteFinalTape?: () => void;
}

export const VoiceNotesApp: React.FC<VoiceNotesAppProps> = ({
  truthUnlocked,
  muted,
  reducedMotion,
  initialVoiceId,
  onPlayVoice,
  onCompleteFinalTape,
}) => {
  const availableNotes = VOICE_NOTES.filter(
    (v) => !v.requiresTruth || truthUnlocked
  );
  const [selectedId, setSelectedId] = useState<string>(
    initialVoiceId && availableNotes.some((n) => n.id === initialVoiceId)
      ? initialVoiceId
      : availableNotes[0].id
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);

  const activeNote: VoiceNote =
    availableNotes.find((n) => n.id === selectedId) ?? availableNotes[0];

  useEffect(() => {
    return () => {
      audioEngine.stopVoiceTape();
    };
  }, []);

  useEffect(() => {
    if (!isPlaying) return;

    const timer = window.setInterval(() => {
      setElapsedSec((prev) => {
        const next = prev + 0.5;
        if (next >= activeNote.durationSec) {
          setIsPlaying(false);
          audioEngine.stopVoiceTape();
          if (activeNote.id === "voice_final_04nov" && onCompleteFinalTape) {
            onCompleteFinalTape();
          }
          return activeNote.durationSec;
        }
        return next;
      });
    }, 500);

    return () => window.clearInterval(timer);
  }, [isPlaying, activeNote.durationSec, activeNote.id, onCompleteFinalTape]);

  const startPlayback = () => {
    onPlayVoice(activeNote.id);
    if (elapsedSec >= activeNote.durationSec) {
      setElapsedSec(0);
    }
    setIsPlaying(true);
    audioEngine.playVoiceTape(activeNote);
  };

  const stopPlayback = () => {
    audioEngine.playClick();
    setIsPlaying(false);
    audioEngine.stopVoiceTape();
  };

  const selectTape = (noteId: string) => {
    audioEngine.stopVoiceTape();
    audioEngine.playClick();
    setIsPlaying(false);
    setElapsedSec(0);
    setSelectedId(noteId);
  };

  const finishTapeTranscriptImmediately = () => {
    audioEngine.stopVoiceTape();
    setIsPlaying(false);
    setElapsedSec(activeNote.durationSec);
    onPlayVoice(activeNote.id);
    if (activeNote.id === "voice_final_04nov" && onCompleteFinalTape) {
      onCompleteFinalTape();
    }
  };

  const pct = Math.min(100, Math.round((elapsedSec / activeNote.durationSec) * 100));

  return (
    <div className="app-panel voice-app">
      <div className="app-subtitle-bar">
        <span>C:\TARA\VOICE_NOTES\WAVEPLAY_14.EXE</span>
        <span className="badge-tag">{availableNotes.length} TAPES</span>
      </div>

      <div className="voice-layout">
        <div className="voice-list" role="listbox" aria-label="Recorded voice notes">
          {availableNotes.map((note) => {
            const isSelected = note.id === activeNote.id;
            return (
              <button
                key={note.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                className={`file-list-btn ${isSelected ? "is-active" : ""}`}
                onClick={() => selectTape(note.id)}
              >
                <span className="file-icon" aria-hidden="true">
                  [WAV]
                </span>
                <span className="file-name">{note.filename}</span>
              </button>
            );
          })}

          {!truthUnlocked && (
            <div className="locked-file-item">
              <span>[LCK]</span>
              <span>tape_04nov.wav</span>
              <span className="locked-tag">SECTOR LOCKED</span>
            </div>
          )}
        </div>

        <div className="voice-deck">
          <div className="voice-header">
            <strong>{activeNote.title}</strong>
            <span className="voice-date">{activeNote.dateLabel}</span>
          </div>
          <p className="voice-summary">{activeNote.summary}</p>

          <div className="cassette-bars" aria-hidden="true">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((bar) => (
              <span
                key={bar}
                className={`eq-bar ${isPlaying && !reducedMotion ? "is-animating" : ""}`}
                style={{
                  height: isPlaying
                    ? `${30 + ((bar * 19 + Math.floor(elapsedSec * 7)) % 65)}%`
                    : "22%",
                }}
              />
            ))}
          </div>

          <div className="tape-progress-row">
            <div
              className="tape-progress-track"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={activeNote.durationSec}
              aria-valuenow={Math.floor(elapsedSec)}
            >
              <div className="tape-progress-fill" style={{ width: `${pct}%` }} />
            </div>
            <span className="tape-time">
              {`00:${String(Math.floor(elapsedSec)).padStart(2, "0")} / 00:${String(
                activeNote.durationSec
              ).padStart(2, "0")}`}
            </span>
          </div>

          <div className="tape-controls">
            {!isPlaying ? (
              <button
                type="button"
                className="retro-btn retro-btn-primary"
                onClick={startPlayback}
              >
                PLAY TAPE
              </button>
            ) : (
              <button type="button" className="retro-btn" onClick={stopPlayback}>
                STOP
              </button>
            )}

            <button
              type="button"
              className="retro-btn"
              onClick={finishTapeTranscriptImmediately}
            >
              READ FULL TRANSCRIPT
            </button>
          </div>

          {muted && (
            <p className="muted-caption-hint">
              Audio is currently muted — live synchronized tape captions appear below.
            </p>
          )}

          <div className="voice-transcript" aria-live="polite">
            {activeNote.lines.map((line, idx) => {
              const revealed =
                elapsedSec >= line.atSec || elapsedSec >= activeNote.durationSec;
              return (
                <div
                  key={`${activeNote.id}_${idx}`}
                  className={`voice-line ${revealed ? "is-revealed" : "is-pending"}`}
                >
                  <span className="voice-speaker">{line.speaker}:</span>{" "}
                  <span>{revealed ? line.text : "..."}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
