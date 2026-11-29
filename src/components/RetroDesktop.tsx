"use client";

import React, { useEffect, useState } from "react";
import { AppWindowId, GameState } from "@/types/game";
import { GameAction } from "@/engine/gameReducer";
import { audioEngine } from "@/engine/audioEngine";
import { ChatArchiveApp } from "@/components/apps/ChatArchiveApp";
import { PhotoViewerApp } from "@/components/apps/PhotoViewerApp";
import { VoiceNotesApp } from "@/components/apps/VoiceNotesApp";
import { PlaylistApp } from "@/components/apps/PlaylistApp";
import { NotesApp } from "@/components/apps/NotesApp";
import { FinalMemoriesApp } from "@/components/apps/FinalMemoriesApp";

interface RetroDesktopProps {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
}

const WINDOW_TITLES: Record<AppWindowId, string> = {
  tara_folder: "C:\\TARA",
  chat_history: "C:\\TARA\\CHAT_HISTORY",
  photographs: "C:\\TARA\\PHOTOGRAPHS",
  voice_notes: "C:\\TARA\\VOICE_NOTES",
  our_songs: "C:\\TARA\\OUR_SONGS",
  favourite_things: "C:\\TARA\\FAVOURITE_THINGS",
  mailbox: "LOCALMAIL v2.0",
  readme: "README.TXT",
  last_day_lock: "C:\\TARA\\LAST_DAY.DAT",
  final_memories: "C:\\TARA\\FINAL_MEMORIES",
  recovery_log: "RECOVERY_LOG.SYS",
};

function FolderIcon({ variant = "folder" }: { variant?: "folder" | "mail" | "doc" | "locked" | "star" }) {
  if (variant === "mail") {
    return (
      <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true" shapeRendering="crispEdges">
        <rect x="3" y="6" width="22" height="16" fill="#e8dec4" stroke="#2c241d" strokeWidth="2" />
        <polyline points="4,7 14,15 24,7" fill="none" stroke="#2c241d" strokeWidth="2" />
        <rect x="19" y="4" width="6" height="6" fill="#c94b4b" />
      </svg>
    );
  }
  if (variant === "doc") {
    return (
      <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true" shapeRendering="crispEdges">
        <rect x="6" y="3" width="16" height="22" fill="#f3ebd8" stroke="#2c241d" strokeWidth="2" />
        <rect x="9" y="8" width="10" height="2" fill="#5b5046" />
        <rect x="9" y="12" width="10" height="2" fill="#5b5046" />
        <rect x="9" y="16" width="7" height="2" fill="#5b5046" />
      </svg>
    );
  }
  if (variant === "locked") {
    return (
      <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true" shapeRendering="crispEdges">
        <rect x="5" y="11" width="18" height="13" fill="#b84a46" stroke="#1d1212" strokeWidth="2" />
        <rect x="9" y="5" width="10" height="6" fill="none" stroke="#d9cfc0" strokeWidth="2" />
        <rect x="13" y="16" width="2" height="4" fill="#1d1212" />
      </svg>
    );
  }
  if (variant === "star") {
    return (
      <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true" shapeRendering="crispEdges">
        <rect x="3" y="7" width="10" height="4" fill="#6f87a8" />
        <rect x="3" y="9" width="22" height="14" fill="#89a3c4" stroke="#182230" strokeWidth="2" />
        <rect x="13" y="13" width="2" height="6" fill="#fff3bd" />
        <rect x="11" y="15" width="6" height="2" fill="#fff3bd" />
      </svg>
    );
  }
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true" shapeRendering="crispEdges">
      <rect x="3" y="6" width="10" height="4" fill="#d49e52" />
      <rect x="3" y="9" width="22" height="14" fill="#e6b76c" stroke="#2c2116" strokeWidth="2" />
      <rect x="5" y="11" width="18" height="2" fill="#f5d493" />
    </svg>
  );
}

export const RetroDesktop: React.FC<RetroDesktopProps> = ({ state, dispatch }) => {
  const [retrying, setRetrying] = useState(false);

  // Auto-advance recovery screen
  useEffect(() => {
    if (state.sceneMode !== "crt_recovering") return;
    const delay = state.reducedMotion ? 700 : 2100;
    const t = window.setTimeout(() => {
      audioEngine.playNotify(false);
      dispatch({ type: "FINISH_RECOVERY" });
    }, delay);
    return () => window.clearTimeout(t);
  }, [state.sceneMode, state.reducedMotion, dispatch]);

  // Auto-clear ghost cursor safely
  useEffect(() => {
    if (!state.ghostCursorActive) return;
    const t = window.setTimeout(() => {
      dispatch({ type: "CLEAR_GHOST_CURSOR" });
    }, 3200);
    return () => window.clearTimeout(t);
  }, [state.ghostCursorActive, dispatch]);

  const handleRetry404 = () => {
    if (retrying) return;
    audioEngine.playClick();
    setRetrying(true);
    dispatch({ type: "RETRY_CRT_404" });
    window.setTimeout(
      () => {
        audioEngine.playGlitch();
        setRetrying(false);
      },
      state.reducedMotion ? 500 : 1200
    );
  };

  const handleRecover404 = () => {
    audioEngine.playClick();
    dispatch({ type: "START_RECOVERY" });
  };

  const openWindow = (windowId: AppWindowId) => {
    audioEngine.playClick();
    dispatch({ type: "OPEN_WINDOW", windowId });
  };

  const hasSecondaryMemory =
    state.viewedPhotoIds.length >= 1 || state.playedVoiceIds.length >= 1;

  const isColdTheme =
    state.chapter === "horror" || state.chapter === "truth" || state.truthUnlocked;

  const crtThemeClass = isColdTheme ? "crt-theme-cold" : "crt-theme-warm";

  return (
    <div className={`crt-bezel ${crtThemeClass}`} data-testid="crt-monitor">
      <div className="crt-screen">
        {!state.reducedMotion && <div className="crt-scanlines" aria-hidden="true" />}

        {state.sceneMode === "crt_404" && (
          <div className="crt-terminal-view" data-testid="crt-404-screen">
            <pre className="crt-terminal-text">
              {`SYSTEM STARTING...\n\nRECOVERING OLD FILES...\n\nPLEASE WAIT...\n\nERROR 404\n\nMEMORY NOT FOUND.\n\nThe requested memory\ncould not be located.`}
            </pre>

            {retrying && (
              <p className="crt-retry-msg" role="status">
                SCANNING SECTOR 04... RECOVERY FAILED (RETRY #{state.retryCount}).
              </p>
            )}

            {!retrying && state.retryCount > 0 && (
              <p className="crt-retry-msg subtle" role="status">
                Sector index damaged. Try [ RECOVER ] to scan archived directories.
              </p>
            )}

            <div className="crt-terminal-actions">
              <button
                type="button"
                className="retro-btn"
                onClick={handleRetry404}
                disabled={retrying}
              >
                [ RETRY ]
              </button>
              <button
                type="button"
                className="retro-btn retro-btn-primary"
                onClick={handleRecover404}
                disabled={retrying}
              >
                [ RECOVER ]
              </button>
            </div>
          </div>
        )}

        {state.sceneMode === "crt_recovering" && (
          <div className="crt-terminal-view" role="status">
            <pre className="crt-terminal-text">
              {`SEARCHING ARCHIVE...\n\nSCANNING OLD DIRECTORIES...\n\n1 FOLDER FOUND.\n\nMOUNTING C:\\TARA ...`}
            </pre>
            <div className="crt-loading-bar" aria-hidden="true">
              <div className="crt-loading-fill" />
            </div>
          </div>
        )}

        {state.sceneMode === "desktop" && (
          <div className="os-desktop" data-testid="retro-desktop">
            {/* Desktop Icons Grid */}
            <div className="desktop-icons" role="navigation" aria-label="Desktop folders">
              <button
                type="button"
                className={`desktop-icon-btn ${
                  !state.taraOpened && !state.reducedMotion ? "is-flickering" : ""
                }`}
                onClick={() => openWindow("tara_folder")}
                data-testid="icon-tara"
              >
                <FolderIcon variant="folder" />
                <span>{state.taraFolderLabelOverride ?? "TARA"}</span>
              </button>

              <button
                type="button"
                className="desktop-icon-btn"
                onClick={() => openWindow("mailbox")}
              >
                <FolderIcon variant="mail" />
                <span>MAILBOX</span>
              </button>

              <button
                type="button"
                className="desktop-icon-btn"
                onClick={() => openWindow("readme")}
              >
                <FolderIcon variant="doc" />
                <span>README.TXT</span>
              </button>

              {state.songPuzzleSolved && !state.truthUnlocked && (
                <button
                  type="button"
                  className="desktop-icon-btn is-alert-icon"
                  onClick={() => {
                    audioEngine.playClick();
                    dispatch({ type: "ATTEMPT_LAST_DAY" });
                  }}
                  data-testid="icon-last-day"
                >
                  <FolderIcon variant="locked" />
                  <span>LAST_DAY.DAT</span>
                </button>
              )}

              {state.truthUnlocked && (
                <button
                  type="button"
                  className="desktop-icon-btn is-truth-icon"
                  onClick={() => openWindow("final_memories")}
                  data-testid="icon-final-memories"
                >
                  <FolderIcon variant="star" />
                  <span>FINAL_MEMORIES</span>
                </button>
              )}
            </div>

            {/* Active Window */}
            {state.openWindow && (
              <section
                className="os-window"
                aria-label={WINDOW_TITLES[state.openWindow]}
                data-testid={`window-${state.openWindow}`}
              >
                <header className="os-window-titlebar">
                  <div className="titlebar-left">
                    {state.openWindow !== "tara_folder" &&
                      state.openWindow !== "mailbox" &&
                      state.openWindow !== "readme" &&
                      state.openWindow !== "final_memories" && (
                        <button
                          type="button"
                          className="titlebar-back-btn"
                          onClick={() => openWindow("tara_folder")}
                          aria-label="Back to TARA folder"
                        >
                          ← TARA
                        </button>
                      )}
                    <span className="titlebar-text">
                      {state.chapter === "unease" && state.openWindow === "tara_folder"
                        ? "C:\\TARA — DON'T FORGET"
                        : WINDOW_TITLES[state.openWindow]}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="titlebar-close-btn"
                    onClick={() => {
                      audioEngine.playClick();
                      audioEngine.stopSong();
                      audioEngine.stopVoiceTape();
                      dispatch({ type: "CLOSE_WINDOW" });
                    }}
                    aria-label="Close window"
                  >
                    ✕
                  </button>
                </header>

                <div className="os-window-body">
                  {state.openWindow === "tara_folder" && (
                    <div className="folder-view">
                      <div className="app-subtitle-bar">
                        <span>DIRECTORY: C:\TARA</span>
                        <span className="badge-tag">
                          {state.truthUnlocked ? "6 OBJECTS" : "5 OBJECTS"}
                        </span>
                      </div>
                      <div className="folder-grid">
                        <button
                          type="button"
                          className="folder-entry-btn"
                          onClick={() => openWindow("chat_history")}
                          data-testid="folder-chat"
                        >
                          <FolderIcon />
                          <strong>CHAT_HISTORY</strong>
                          <span>Search archived messages</span>
                        </button>

                        <button
                          type="button"
                          className="folder-entry-btn"
                          onClick={() => openWindow("photographs")}
                          data-testid="folder-photos"
                        >
                          <FolderIcon />
                          <strong>PHOTOGRAPHS</strong>
                          <span>3 film scans (Oct 1999)</span>
                        </button>

                        <button
                          type="button"
                          className="folder-entry-btn"
                          onClick={() => openWindow("voice_notes")}
                          data-testid="folder-voice"
                        >
                          <FolderIcon />
                          <strong>VOICE_NOTES</strong>
                          <span>Cassette audio logs</span>
                        </button>

                        <button
                          type="button"
                          className="folder-entry-btn"
                          onClick={() => openWindow("our_songs")}
                          data-testid="folder-songs"
                        >
                          <FolderIcon />
                          <strong>OUR_SONGS</strong>
                          <span>Walkman cassette playlist</span>
                        </button>

                        <button
                          type="button"
                          className="folder-entry-btn"
                          onClick={() => openWindow("favourite_things")}
                          data-testid="folder-favs"
                        >
                          <FolderIcon variant="doc" />
                          <strong>FAVOURITE_THINGS</strong>
                          <span>tara_notes.txt</span>
                        </button>

                        {state.songPuzzleSolved && !state.truthUnlocked && (
                          <button
                            type="button"
                            className="folder-entry-btn is-alert-entry"
                            onClick={() => {
                              audioEngine.playClick();
                              dispatch({ type: "ATTEMPT_LAST_DAY" });
                            }}
                          >
                            <FolderIcon variant="locked" />
                            <strong>LAST_DAY.DAT</strong>
                            <span>Access denied — inspect</span>
                          </button>
                        )}

                        {state.truthUnlocked && (
                          <button
                            type="button"
                            className="folder-entry-btn is-truth-entry"
                            onClick={() => openWindow("final_memories")}
                          >
                            <FolderIcon variant="star" />
                            <strong>FINAL_MEMORIES</strong>
                            <span>04 NOV 1999 — Recovered</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {state.openWindow === "chat_history" && (
                    <ChatArchiveApp
                      truthUnlocked={state.truthUnlocked}
                      onRecordSearch={(foundSongClue) =>
                        dispatch({ type: "RECORD_CHAT_SEARCH", foundSongClue })
                      }
                    />
                  )}

                  {state.openWindow === "photographs" && (
                    <PhotoViewerApp
                      chapter={state.chapter}
                      truthUnlocked={state.truthUnlocked}
                      viewedPhotoIds={state.viewedPhotoIds}
                      reducedMotion={state.reducedMotion}
                      onViewPhoto={(photoId) =>
                        dispatch({ type: "VIEW_PHOTO", photoId })
                      }
                    />
                  )}

                  {state.openWindow === "voice_notes" && (
                    <VoiceNotesApp
                      truthUnlocked={state.truthUnlocked}
                      muted={state.muted}
                      reducedMotion={state.reducedMotion}
                      onPlayVoice={(voiceId) =>
                        dispatch({ type: "PLAY_VOICE", voiceId })
                      }
                      onCompleteFinalTape={() =>
                        dispatch({ type: "COMPLETE_FINAL_TAPE" })
                      }
                    />
                  )}

                  {state.openWindow === "our_songs" && (
                    <PlaylistApp
                      discoveredSongClue={state.discoveredSongClue}
                      songPuzzleSolved={state.songPuzzleSolved}
                      onPlaySong={(songId) =>
                        dispatch({ type: "PLAY_SONG", songId })
                      }
                      onSolvePuzzle={() => {
                        audioEngine.playNotify(true);
                        dispatch({ type: "SOLVE_SONG_PUZZLE" });
                      }}
                    />
                  )}

                  {(state.openWindow === "favourite_things" ||
                    state.openWindow === "readme" ||
                    state.openWindow === "mailbox" ||
                    state.openWindow === "last_day_lock" ||
                    state.openWindow === "recovery_log") && (
                    <NotesApp
                      mode={state.openWindow}
                      hasSecondaryMemory={hasSecondaryMemory}
                      onOpenApp={openWindow}
                      onTriggerDecrypt={() =>
                        dispatch({ type: "TRIGGER_HORROR_CUTSCENE" })
                      }
                    />
                  )}

                  {state.openWindow === "final_memories" && (
                    <FinalMemoriesApp
                      viewedTruthIds={state.viewedTruthIds}
                      finalTapeCompleted={state.finalTapeCompleted}
                      muted={state.muted}
                      reducedMotion={state.reducedMotion}
                      onViewTruthItem={(itemId) =>
                        dispatch({ type: "VIEW_TRUTH_ITEM", itemId })
                      }
                      onPlayVoice={(voiceId) =>
                        dispatch({ type: "PLAY_VOICE", voiceId })
                      }
                      onCompleteFinalTape={() =>
                        dispatch({ type: "COMPLETE_FINAL_TAPE" })
                      }
                      onProceedToShutdown={() =>
                        dispatch({ type: "TRIGGER_REVELATION_CUTSCENE" })
                      }
                    />
                  )}
                </div>
              </section>
            )}

            {/* Controlled Weirdness: Phantom Ghost Cursor (decorative only, disabled under reducedMotion) */}
            {state.ghostCursorActive && !state.reducedMotion && (
              <div className="ghost-cursor" aria-hidden="true">
                ↖
              </div>
            )}

            {/* System Notification Toast */}
            {state.activeToast && (
              <aside
                className={`os-toast os-toast-${state.activeToast.variant}`}
                role="status"
                aria-live="polite"
              >
                <div className="toast-header">
                  <strong>{state.activeToast.title}</strong>
                  <button
                    type="button"
                    className="toast-dismiss"
                    onClick={() => dispatch({ type: "DISMISS_TOAST" })}
                    aria-label="Dismiss notification"
                  >
                    ✕
                  </button>
                </div>
                <p>{state.activeToast.body}</p>
              </aside>
            )}

            {/* Taskbar */}
            <footer className="os-taskbar">
              <button
                type="button"
                className="taskbar-start-btn"
                onClick={() =>
                  openWindow(state.truthUnlocked ? "final_memories" : "tara_folder")
                }
              >
                MEMORIES OS
              </button>
              <div className="taskbar-active-tab">
                {state.openWindow
                  ? WINDOW_TITLES[state.openWindow]
                  : "DESKTOP — C:\\"}
              </div>
              <div className="taskbar-clock" aria-label="System clock">
                {state.clockOverride ?? "10:42 PM"}
              </div>
            </footer>
          </div>
        )}
      </div>
    </div>
  );
};
