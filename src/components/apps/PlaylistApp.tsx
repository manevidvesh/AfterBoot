"use client";

import React, { useEffect, useState } from "react";
import { OUR_SONGS } from "@/data/memories";
import { audioEngine } from "@/engine/audioEngine";
import { SongTrack } from "@/types/game";

interface PlaylistAppProps {
  discoveredSongClue: boolean;
  songPuzzleSolved: boolean;
  onPlaySong: (songId: string) => void;
  onSolvePuzzle: () => void;
}

export const PlaylistApp: React.FC<PlaylistAppProps> = ({
  discoveredSongClue,
  songPuzzleSolved,
  onPlaySong,
  onSolvePuzzle,
}) => {
  const [playingTrackId, setPlayingTrackId] = useState<string | null>(null);
  const [puzzleFeedback, setPuzzleFeedback] = useState<string>(
    songPuzzleSolved
      ? "VERIFIED: 'Paper Lanterns at 2AM' matched archive key. C:\\TARA\\LAST_DAY.DAT unlocked."
      : "Select which song on this cassette was Tara & Dhruv's favourite."
  );

  useEffect(() => {
    return () => {
      audioEngine.stopSong();
    };
  }, []);

  const handleTogglePlay = (track: SongTrack) => {
    if (playingTrackId === track.id) {
      audioEngine.playClick();
      audioEngine.stopSong();
      setPlayingTrackId(null);
      return;
    }
    audioEngine.playClick();
    onPlaySong(track.id);
    setPlayingTrackId(track.id);
    audioEngine.playSong(track);
  };

  const handleSelectFavourite = (track: SongTrack) => {
    audioEngine.playClick();
    if (track.isFavourite) {
      audioEngine.stopSong();
      setPlayingTrackId(null);
      setPuzzleFeedback(
        "MEMORY VERIFIED: 'Paper Lanterns at 2AM' — C:\\TARA\\LAST_DAY.DAT detected!"
      );
      onSolvePuzzle();
    } else {
      setPuzzleFeedback(
        `Not "${track.title}". ${
          discoveredSongClue
            ? "Remember Tara's chat log: Track 3 on the Walkman!"
            : "Check CHAT_HISTORY and ask about your favourite song for Tara's clue."
        }`
      );
    }
  };

  return (
    <div className="app-panel playlist-app">
      <div className="app-subtitle-bar">
        <span>C:\TARA\OUR_SONGS\CASSETTE_INDEX.EXE</span>
        <span className="badge-tag">SIDE A — 1999</span>
      </div>

      <div className="puzzle-status-banner" role="status">
        <strong>ARCHIVE VERIFICATION:</strong> {puzzleFeedback}
      </div>

      <div className="track-list">
        {OUR_SONGS.map((track) => {
          const isPlaying = playingTrackId === track.id;
          return (
            <div
              key={track.id}
              className={`track-row ${
                songPuzzleSolved && track.isFavourite ? "is-verified" : ""
              }`}
            >
              <div className="track-main">
                <span className="track-num">{track.trackNumber}</span>
                <div className="track-info">
                  <div className="track-title">
                    {track.title}{" "}
                    <span className="track-artist">— {track.artist}</span>
                  </div>
                  <div className="track-note">{track.note}</div>
                </div>
                <span className="track-dur">{track.duration}</span>
              </div>

              <div className="track-actions">
                <button
                  type="button"
                  className="retro-btn"
                  onClick={() => handleTogglePlay(track)}
                >
                  {isPlaying ? "STOP" : "PLAY"}
                </button>
                <button
                  type="button"
                  className={`retro-btn ${
                    songPuzzleSolved && track.isFavourite
                      ? "retro-btn-success"
                      : "retro-btn-primary"
                  }`}
                  onClick={() => handleSelectFavourite(track)}
                  disabled={songPuzzleSolved}
                >
                  {songPuzzleSolved && track.isFavourite
                    ? "OUR SONG [VERIFIED]"
                    : "SET AS OUR SONG"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
