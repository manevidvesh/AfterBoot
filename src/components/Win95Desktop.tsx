"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ARCHIVE_DOCUMENTS,
  BROWSER_HISTORY,
  CURATED_TARA_EXCHANGES,
  FINAL_VOICE_TRANSCRIPT,
  RECYCLE_BIN_ITEM,
} from "@/data/osData";
import { DiscoveryState, ErrorDialogState, OsWindowId, OsWindowState } from "@/types/os";
import { audioEngine } from "@/engine/audioEngine";
import { PixelPhotoCanvas } from "@/components/PixelPhotoCanvas";
import { Win95PhotoPuzzleApp } from "@/components/apps/Win95PhotoPuzzleApp";
import { Win95TapeDeckApp } from "@/components/apps/Win95TapeDeckApp";
import { Win95ChatApp } from "@/components/apps/Win95ChatApp";

interface Win95DesktopProps {
  missingPath: string;
  reducedMotion: boolean;
  muted: boolean;
  onTriggerEnding: () => void;
}

const INITIAL_WINDOWS: Record<OsWindowId, OsWindowState> = {
  browser: {
    id: "browser",
    title: "NetBrowse 4.0 — [404 Not Found]",
    isOpen: true,
    isMinimized: false,
    isMaximized: false,
    zIndex: 10,
    x: 196,
    y: 22,
  },
  explorer: {
    id: "explorer",
    title: "My Computer — C:\\",
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: 9,
    x: 132,
    y: 44,
  },
  recycle_bin: {
    id: "recycle_bin",
    title: "Recycle Bin",
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: 8,
    x: 156,
    y: 62,
  },
  notepad: {
    id: "notepad",
    title: "dhruv_notes.txt — Notepad",
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: 11,
    x: 176,
    y: 36,
  },
  chat: {
    id: "chat",
    title: "Keepsake Chat — Archive",
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: 12,
    x: 148,
    y: 38,
  },
  photos: {
    id: "photos",
    title: "Photo Album",
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: 13,
    x: 164,
    y: 30,
  },
  music: {
    id: "music",
    title: "Tape Deck — OUR_SONGS",
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: 14,
    x: 140,
    y: 48,
  },
  forgotten_key: {
    id: "forgotten_key",
    title: "FORGOTTEN — Encrypted Journal",
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: 15,
    x: 184,
    y: 72,
  },
  tara_reveal: {
    id: "tara_reveal",
    title: "Recovered Page — /archive/1999/look-up",
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: 18,
    x: 112,
    y: 18,
  },
};

function WinIcon({ type }: { type: OsWindowId | "forgotten_folder" }) {
  if (type === "browser") {
    return (
      <svg width="26" height="26" viewBox="0 0 28 28" aria-hidden="true" shapeRendering="crispEdges">
        <circle cx="14" cy="14" r="10" fill="#2b6cb0" stroke="#000" strokeWidth="2" />
        <rect x="6" y="13" width="16" height="2" fill="#90cdf4" />
        <rect x="13" y="6" width="2" height="16" fill="#90cdf4" />
      </svg>
    );
  }
  if (type === "recycle_bin") {
    return (
      <svg width="26" height="26" viewBox="0 0 28 28" aria-hidden="true" shapeRendering="crispEdges">
        <rect x="7" y="8" width="14" height="16" fill="#d0d4d8" stroke="#000" strokeWidth="2" />
        <rect x="5" y="6" width="18" height="3" fill="#a0a4a8" stroke="#000" strokeWidth="1" />
        <rect x="10" y="11" width="2" height="10" fill="#555" />
        <rect x="16" y="11" width="2" height="10" fill="#555" />
      </svg>
    );
  }
  if (type === "notepad") {
    return (
      <svg width="26" height="26" viewBox="0 0 28 28" aria-hidden="true" shapeRendering="crispEdges">
        <rect x="6" y="4" width="16" height="20" fill="#fffef0" stroke="#000" strokeWidth="2" />
        <rect x="6" y="4" width="16" height="4" fill="#316ac5" />
        <rect x="9" y="11" width="10" height="2" fill="#444" />
        <rect x="9" y="15" width="8" height="2" fill="#444" />
      </svg>
    );
  }
  if (type === "chat") {
    return (
      <svg width="26" height="26" viewBox="0 0 28 28" aria-hidden="true" shapeRendering="crispEdges">
        <rect x="4" y="6" width="20" height="14" fill="#e6f2ff" stroke="#000" strokeWidth="2" />
        <rect x="8" y="10" width="12" height="2" fill="#1d4ed8" />
        <rect x="8" y="14" width="8" height="2" fill="#1d4ed8" />
        <rect x="8" y="20" width="4" height="4" fill="#e6f2ff" stroke="#000" strokeWidth="1" />
      </svg>
    );
  }
  if (type === "photos") {
    return (
      <svg width="26" height="26" viewBox="0 0 28 28" aria-hidden="true" shapeRendering="crispEdges">
        <rect x="4" y="6" width="20" height="16" fill="#fef3c7" stroke="#000" strokeWidth="2" />
        <rect x="7" y="9" width="14" height="9" fill="#3b82f6" />
        <rect x="17" y="10" width="3" height="3" fill="#fde047" />
      </svg>
    );
  }
  if (type === "music") {
    return (
      <svg width="26" height="26" viewBox="0 0 28 28" aria-hidden="true" shapeRendering="crispEdges">
        <rect x="4" y="8" width="20" height="13" fill="#2d3748" stroke="#000" strokeWidth="2" />
        <rect x="8" y="12" width="4" height="4" fill="#e2e8f0" />
        <rect x="16" y="12" width="4" height="4" fill="#e2e8f0" />
      </svg>
    );
  }
  if (type === "forgotten_folder" || type === "forgotten_key") {
    return (
      <svg width="26" height="26" viewBox="0 0 28 28" aria-hidden="true" shapeRendering="crispEdges">
        <rect x="4" y="7" width="10" height="4" fill="#8b2635" />
        <rect x="4" y="10" width="20" height="13" fill="#b84a46" stroke="#000" strokeWidth="2" />
        <rect x="13" y="14" width="2" height="5" fill="#fff" />
      </svg>
    );
  }
  if (type === "tara_reveal") {
    return (
      <svg width="26" height="26" viewBox="0 0 28 28" aria-hidden="true" shapeRendering="crispEdges">
        <rect x="4" y="6" width="20" height="16" fill="#f2c96d" stroke="#000" strokeWidth="2" />
        <rect x="13" y="10" width="2" height="8" fill="#1a1a1a" />
        <rect x="10" y="13" width="8" height="2" fill="#1a1a1a" />
      </svg>
    );
  }
  return (
    <svg width="26" height="26" viewBox="0 0 28 28" aria-hidden="true" shapeRendering="crispEdges">
      <rect x="4" y="5" width="20" height="14" fill="#d6d2c4" stroke="#000" strokeWidth="2" />
      <rect x="7" y="8" width="14" height="8" fill="#1d4e68" />
      <rect x="9" y="20" width="10" height="4" fill="#a8a498" stroke="#000" strokeWidth="1" />
    </svg>
  );
}

type ExplorerFolderId =
  | "C:\\"
  | "C:\\TARA\\"
  | "C:\\TARA\\letters_and_notes\\"
  | "C:\\NOTHING\\"
  | "C:\\ARCHIVE\\1999\\"
  | "C:\\FORGOTTEN\\";

export const Win95Desktop: React.FC<Win95DesktopProps> = ({
  missingPath,
  reducedMotion,
  muted,
  onTriggerEnding,
}) => {
  const [windows, setWindows] = useState<Record<OsWindowId, OsWindowState>>(INITIAL_WINDOWS);
  const [topZ, setTopZ] = useState(20);
  const [startOpen, setStartOpen] = useState(false);

  const [discoveries, setDiscoveries] = useState<DiscoveryState>({
    taraUnlocked: false,
    songIdSolved: false,
    photoTileSolved: false,
    audioOrderSolved: false,
    phraseSolved: false,
    browserHistoryChecked: false,
    recycleBinRestored: false,
    routeRecovered: false,
  });

  // Browser state
  const [addressInput, setAddressInput] = useState(missingPath || "/404");
  const [browserView, setBrowserView] = useState<"error" | "history" | "recovering">("error");
  const [browserMessage, setBrowserMessage] = useState<string>(
    "The requested URL could not be found on this archive node."
  );

  // Explorer & Notepad & Puzzle input state
  const [explorerPath, setExplorerPath] = useState<ExplorerFolderId>("C:\\");
  const [activeDocId, setActiveDocId] = useState<string>("dhruv_notes");
  const [taraPinInput, setTaraPinInput] = useState("");
  const [taraPinError, setTaraPinError] = useState("");
  const [phraseInput, setPhraseInput] = useState("");
  const [phraseError, setPhraseError] = useState("");

  // Error dialog & weirdness
  const [errorDialog, setErrorDialog] = useState<ErrorDialogState | null>(null);
  const [clockText, setClockText] = useState("10:42 PM");
  const [toastText, setToastText] = useState<string | null>(null);
  const [tapePlayed, setTapePlayed] = useState(false);

  const dragRef = useRef<{
    id: OsWindowId;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const allForgottenSolved =
    discoveries.photoTileSolved &&
    discoveries.audioOrderSolved &&
    discoveries.phraseSolved;

  useEffect(() => {
    if (discoveries.songIdSolved && !discoveries.routeRecovered) {
      setClockText("04:11 AM");
      setToastText("SYSTEM: Hidden directory FORGOTTEN surfaced on C:\\.");
      const t = window.setTimeout(() => setToastText(null), 5000);
      return () => window.clearTimeout(t);
    }
  }, [discoveries.songIdSolved, discoveries.routeRecovered]);

  useEffect(() => {
    if (allForgottenSolved && !discoveries.routeRecovered) {
      setToastText("ARCHIVE GUARDIAN: All fragments repaired. Recover the 404 route in NetBrowse.");
      const t = window.setTimeout(() => setToastText(null), 5000);
      return () => window.clearTimeout(t);
    }
  }, [allForgottenSolved, discoveries.routeRecovered]);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (!dragRef.current) return;
      const { id, startX, startY, origX, origY } = dragRef.current;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      setWindows((prev) => ({
        ...prev,
        [id]: {
          ...prev[id],
          x: Math.max(0, Math.min(360, origX + dx)),
          y: Math.max(0, Math.min(240, origY + dy)),
        },
      }));
    };
    const onPointerUp = () => {
      dragRef.current = null;
    };
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, []);

  const focusWindow = (id: OsWindowId) => {
    const nextZ = topZ + 1;
    setTopZ(nextZ);
    setWindows((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        isOpen: true,
        isMinimized: false,
        zIndex: nextZ,
      },
    }));
    setStartOpen(false);
  };

  const openApp = (id: OsWindowId) => {
    audioEngine.playClick();
    focusWindow(id);
  };

  const openDocumentInNotepad = (docId: string) => {
    audioEngine.playClick();
    const doc = ARCHIVE_DOCUMENTS[docId];
    if (!doc) return;
    setActiveDocId(docId);
    setWindows((prev) => ({
      ...prev,
      notepad: { ...prev.notepad, title: `${doc.title} — Notepad` },
    }));
    focusWindow("notepad");
  };

  const closeWindow = (id: OsWindowId) => {
    audioEngine.playClick();
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], isOpen: false },
    }));
  };

  const toggleMinimize = (id: OsWindowId) => {
    audioEngine.playClick();
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], isMinimized: !prev[id].isMinimized },
    }));
  };

  const toggleMaximize = (id: OsWindowId) => {
    audioEngine.playClick();
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], isMaximized: !prev[id].isMaximized },
    }));
  };

  const handleTaraPinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (taraPinInput.trim().replace(/\s+/g, "") === "1408") {
      audioEngine.playNotify(false);
      setTaraPinError("");
      setDiscoveries((d) => ({ ...d, taraUnlocked: true }));
    } else {
      audioEngine.playGlitch();
      setTaraPinError("Incorrect PIN. Check NOTHING/small_clue.txt on C:\\.");
    }
  };

  const handlePhraseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = phraseInput.trim().toLowerCase();
    if (clean === "astronomer" || clean === "the astronomer") {
      audioEngine.playNotify(false);
      setPhraseError("");
      setDiscoveries((d) => ({ ...d, phraseSolved: true }));
    } else {
      audioEngine.playGlitch();
      setPhraseError('Not quite. Check rules_for_dhruv.txt or search Keepsake Chat for "stars".');
    }
  };

  const handleAddressSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    audioEngine.playClick();

    const raw = addressInput.trim().toLowerCase().replace(/\/+$/, "");
    const normalized = raw.startsWith("/") ? raw : `/${raw}`;

    if (
      normalized === "/archive/1999/look-up" ||
      normalized === "/archive/1999/look-up.html"
    ) {
      setBrowserView("recovering");
      setBrowserMessage("Archive header located. Restoring page...");
      audioEngine.playNotify(false);
      window.setTimeout(
        () => {
          setDiscoveries((d) => ({ ...d, routeRecovered: true }));
          setWindows((prev) => ({
            ...prev,
            browser: { ...prev.browser, title: "NetBrowse 4.0 — [/archive/1999/look-up]" },
          }));
          focusWindow("tara_reveal");
        },
        reducedMotion ? 300 : 950
      );
      return;
    }

    audioEngine.playGlitch();
    if (!raw || normalized === "/") {
      setBrowserView("error");
      setBrowserMessage("404 — No archive path entered.");
    } else if (normalized.includes("archive") || normalized.includes("1999")) {
      setBrowserView("error");
      setBrowserMessage("404 — The 1999 archive exists, but no page matched that name.");
      setErrorDialog({
        title: "NetBrowse 4.0 — 404 Error",
        message: "The 1999 archive folder exists on this node, but that page name was not found.",
      });
    } else if (normalized.includes("look-up") || normalized.includes("lookup")) {
      setBrowserView("error");
      setBrowserMessage(
        "404 — That page wasn't stored at the root. Check where archived records from that year lived."
      );
      setErrorDialog({
        title: "NetBrowse 4.0 — 404 Error",
        message: "That page isn't at the root level. Check how old archive entries were organized.",
      });
    } else {
      setBrowserView("error");
      setBrowserMessage(`404 — Nothing exists at '${addressInput.trim()}'.`);
    }
  };

  const openWindowsList = Object.values(windows).filter((w) => w.isOpen);
  const currentDoc = ARCHIVE_DOCUMENTS[activeDocId] ?? ARCHIVE_DOCUMENTS.dhruv_notes;

  const stageNum = discoveries.routeRecovered
    ? 6
    : allForgottenSolved
    ? 5
    : discoveries.songIdSolved
    ? 4
    : discoveries.taraUnlocked
    ? 2
    : 1;

  const currentObjective = !discoveries.taraUnlocked
    ? {
        code: "OBJECTIVE 01",
        text: "Unlock the TARA folder.",
        hint: "Open My Computer → NOTHING → small_clue.txt to find the 4-digit August PIN.",
      }
    : !discoveries.songIdSolved
    ? {
        code: "OBJECTIVE 02",
        text: "Explore Tara's notes and identify the corrupted song.",
        hint: "Check TARA\\letters_and_notes\\ticket_stub_back.txt, then open Tape Deck → Track 03.",
      }
    : !allForgottenSolved
    ? {
        code: "OBJECTIVE 03",
        text: "Repair the three broken fragments inside FORGOTTEN.",
        hint: "Fix the Observatory photo tiles, order the 4 voice fragments, and unlock locked_journal.enc.",
      }
    : !discoveries.routeRecovered
    ? {
        code: "OBJECTIVE 04",
        text: "Reconstruct the missing 404 route in NetBrowse 4.0.",
        hint: "Check NetBrowse History and restore look-up.html in Recycle Bin, then enter the full route.",
      }
    : {
        code: "OBJECTIVE 05",
        text: "Read Tara's recovered page and listen to the final tape.",
        hint: "Click PLAY / READ TAPE, then step outside to look up.",
      };

  return (
    <div className="crt-monitor-casing" data-testid="crt-monitor">
      <div className="crt-43-screen keepsake-screen" data-stage={stageNum}>
        {!reducedMotion && <div className="crt-scanlines" aria-hidden="true" />}

        <div className="win95-desktop" data-testid="retro-desktop">
          {/* Objective-Oriented HUD */}
          <div className="objective-hud" role="status" aria-live="polite" data-testid="objective-hud">
            <div className="objective-row">
              <span className="objective-badge">{currentObjective.code}</span>
              <strong className="objective-text">{currentObjective.text}</strong>
            </div>
            <div className="objective-hint">{currentObjective.hint}</div>
          </div>

          {/* Desktop Icons */}
          <div className="win95-icons" role="navigation" aria-label="Desktop icons">
            <button
              type="button"
              className="win95-icon-btn"
              onClick={() => openApp("browser")}
              data-testid="desktop-browser"
            >
              <WinIcon type="browser" />
              <span>NetBrowse 4.0</span>
            </button>

            <button
              type="button"
              className="win95-icon-btn"
              onClick={() => openApp("explorer")}
              data-testid="desktop-explorer"
            >
              <WinIcon type="explorer" />
              <span>My Computer</span>
            </button>

            <button
              type="button"
              className="win95-icon-btn"
              onClick={() => openApp("recycle_bin")}
              data-testid="desktop-recycle"
            >
              <WinIcon type="recycle_bin" />
              <span>Recycle Bin</span>
            </button>

            <button
              type="button"
              className="win95-icon-btn"
              onClick={() => openDocumentInNotepad("dhruv_notes")}
              data-testid="desktop-notepad"
            >
              <WinIcon type="notepad" />
              <span>dhruv_notes.txt</span>
            </button>

            <button
              type="button"
              className="win95-icon-btn"
              onClick={() => openApp("chat")}
              data-testid="desktop-chat"
            >
              <WinIcon type="chat" />
              <span>Keepsake Chat</span>
            </button>

            <button
              type="button"
              className="win95-icon-btn"
              onClick={() => openApp("photos")}
              data-testid="desktop-photos"
            >
              <WinIcon type="photos" />
              <span>Photo Album</span>
            </button>

            <button
              type="button"
              className="win95-icon-btn"
              onClick={() => openApp("music")}
              data-testid="desktop-music"
            >
              <WinIcon type="music" />
              <span>Tape Deck</span>
            </button>

            {discoveries.songIdSolved && (
              <button
                type="button"
                className="win95-icon-btn is-forgotten-icon"
                onClick={() => {
                  setExplorerPath("C:\\FORGOTTEN\\");
                  openApp("explorer");
                }}
                data-testid="desktop-forgotten"
              >
                <WinIcon type="forgotten_folder" />
                <span>FORGOTTEN</span>
              </button>
            )}

            {discoveries.routeRecovered && (
              <button
                type="button"
                className="win95-icon-btn is-recovered-icon"
                onClick={() => openApp("tara_reveal")}
                data-testid="desktop-tara"
              >
                <WinIcon type="tara_reveal" />
                <span>TARA</span>
              </button>
            )}
          </div>

          {/* Application Windows */}
          {openWindowsList.map((win) => {
            if (win.isMinimized) return null;
            return (
              <section
                key={win.id}
                className={`win95-window ${win.isMaximized ? "is-maximized" : ""}`}
                style={
                  win.isMaximized
                    ? { zIndex: win.zIndex }
                    : { zIndex: win.zIndex, left: `${win.x}px`, top: `${win.y}px` }
                }
                aria-label={win.title}
                onPointerDown={() => focusWindow(win.id)}
                data-testid={`window-${win.id}`}
              >
                <header
                  className="win95-titlebar"
                  onPointerDown={(e) => {
                    if (win.isMaximized) return;
                    if ((e.target as HTMLElement).closest("button")) return;
                    dragRef.current = {
                      id: win.id,
                      startX: e.clientX,
                      startY: e.clientY,
                      origX: win.x,
                      origY: win.y,
                    };
                  }}
                >
                  <span className="win95-title-text">{win.title}</span>
                  <div className="win95-title-controls">
                    <button
                      type="button"
                      className="win95-ctrl-btn"
                      onClick={() => toggleMinimize(win.id)}
                      aria-label={`Minimize ${win.title}`}
                    >
                      _
                    </button>
                    <button
                      type="button"
                      className="win95-ctrl-btn"
                      onClick={() => toggleMaximize(win.id)}
                      aria-label={`Maximize ${win.title}`}
                    >
                      □
                    </button>
                    <button
                      type="button"
                      className="win95-ctrl-btn"
                      onClick={() => closeWindow(win.id)}
                      aria-label={`Close ${win.title}`}
                    >
                      ×
                    </button>
                  </div>
                </header>

                <div className="win95-window-body">
                  {/* 1. NETBROWSE 4.0 */}
                  {win.id === "browser" && (
                    <div className="win95-app-col">
                      <form className="win95-address-bar" onSubmit={handleAddressSubmit}>
                        <label htmlFor="browser-address-input" className="win95-label">
                          Address:
                        </label>
                        <input
                          id="browser-address-input"
                          type="text"
                          className="win95-input"
                          value={addressInput}
                          onChange={(e) => setAddressInput(e.target.value)}
                          placeholder="/archive/1999/..."
                        />
                        <button type="submit" className="win95-btn">
                          GO
                        </button>
                        <button
                          type="button"
                          className="win95-btn"
                          onClick={() => {
                            audioEngine.playClick();
                            setBrowserView(browserView === "history" ? "error" : "history");
                            setDiscoveries((d) => ({ ...d, browserHistoryChecked: true }));
                          }}
                          data-testid="browser-history-btn"
                        >
                          {browserView === "history" ? "BACK" : "HISTORY"}
                        </button>
                      </form>

                      {browserView === "history" ? (
                        <div className="win95-inset-box" data-testid="browser-history-list">
                          <p className="win95-box-heading">BROWSING HISTORY (NOV 1999)</p>
                          {BROWSER_HISTORY.map((entry) => (
                            <div
                              key={entry.id}
                              className={`history-row ${entry.isClue ? "is-clue-row" : ""}`}
                            >
                              <div>
                                <strong>{entry.title}</strong>
                                <div className="history-url">{entry.url}</div>
                                <div className="history-time">{entry.visitedAt}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="win95-inset-box browser-page-box">
                          <p className="browser-404-title">
                            {browserView === "recovering"
                              ? "RECOVERING ARCHIVED PAGE..."
                              : "404 — PAGE NOT FOUND"}
                          </p>
                          <p className="browser-404-msg">{browserMessage}</p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* 2. FILE EXPLORER */}
                  {win.id === "explorer" && (
                    <div className="win95-app-col">
                      <div className="explorer-toolbar">
                        <span>
                          Location: <strong>{explorerPath}</strong>
                        </span>
                        {explorerPath !== "C:\\" && (
                          <button
                            type="button"
                            className="win95-btn"
                            onClick={() => {
                              audioEngine.playClick();
                              setExplorerPath(
                                explorerPath === "C:\\TARA\\letters_and_notes\\"
                                  ? "C:\\TARA\\"
                                  : "C:\\"
                              );
                            }}
                          >
                            UP ONE LEVEL
                          </button>
                        )}
                      </div>

                      <div className="win95-inset-box explorer-list">
                        {explorerPath === "C:\\" && (
                          <>
                            <button
                              type="button"
                              className="explorer-item-btn"
                              onClick={() => {
                                audioEngine.playClick();
                                setExplorerPath("C:\\TARA\\");
                              }}
                              data-testid="exp-tara"
                            >
                              {discoveries.taraUnlocked ? "📁 TARA\\" : "🔒 TARA\\ (Locked)"}
                            </button>
                            <button
                              type="button"
                              className="explorer-item-btn"
                              onClick={() => {
                                audioEngine.playClick();
                                setExplorerPath("C:\\NOTHING\\");
                              }}
                              data-testid="exp-nothing"
                            >
                              📁 NOTHING\
                            </button>
                            <button
                              type="button"
                              className="explorer-item-btn"
                              onClick={() => {
                                audioEngine.playClick();
                                setExplorerPath("C:\\ARCHIVE\\1999\\");
                              }}
                            >
                              📁 ARCHIVE\1999\
                            </button>
                            {discoveries.songIdSolved && (
                              <button
                                type="button"
                                className="explorer-item-btn"
                                onClick={() => {
                                  audioEngine.playClick();
                                  setExplorerPath("C:\\FORGOTTEN\\");
                                }}
                                data-testid="exp-forgotten"
                              >
                                📁 FORGOTTEN\
                              </button>
                            )}
                          </>
                        )}

                        {explorerPath === "C:\\TARA\\" && (
                          !discoveries.taraUnlocked ? (
                            <form className="lock-prompt-col" onSubmit={handleTaraPinSubmit}>
                              <strong>Folder &quot;TARA&quot; is password-protected.</strong>
                              <span className="history-time">
                                Format: DDMM — the rainy August day with the yellow umbrella.
                              </span>
                              <div className="win95-address-bar">
                                <input
                                  type="text"
                                  className="win95-input"
                                  value={taraPinInput}
                                  onChange={(e) => setTaraPinInput(e.target.value)}
                                  placeholder="Enter 4-digit PIN..."
                                  maxLength={8}
                                  data-testid="tara-pin-input"
                                />
                                <button
                                  type="submit"
                                  className="win95-btn win95-btn-primary"
                                  data-testid="tara-pin-submit"
                                >
                                  Unlock
                                </button>
                              </div>
                              {taraPinError && <span className="error-inline">{taraPinError}</span>}
                            </form>
                          ) : (
                            <>
                              <button
                                type="button"
                                className="explorer-item-btn"
                                onClick={() => {
                                  audioEngine.playClick();
                                  setExplorerPath("C:\\TARA\\letters_and_notes\\");
                                }}
                                data-testid="exp-letters"
                              >
                                📁 letters_and_notes\
                              </button>
                              <button
                                type="button"
                                className="explorer-item-btn"
                                onClick={() => openApp("photos")}
                              >
                                🖼 Photo Album
                              </button>
                              <button
                                type="button"
                                className="explorer-item-btn"
                                onClick={() => openApp("music")}
                              >
                                🎵 OUR_SONGS (Tape Deck)
                              </button>
                            </>
                          )
                        )}

                        {explorerPath === "C:\\TARA\\letters_and_notes\\" && (
                          <>
                            <button
                              type="button"
                              className="explorer-item-btn"
                              onClick={() => openDocumentInNotepad("ticket_stub_back")}
                              data-testid="exp-ticket-stub"
                            >
                              📝 ticket_stub_back.txt
                            </button>
                            <button
                              type="button"
                              className="explorer-item-btn"
                              onClick={() => openDocumentInNotepad("rules_for_dhruv")}
                              data-testid="exp-rules"
                            >
                              📝 rules_for_dhruv.txt
                            </button>
                            <button
                              type="button"
                              className="explorer-item-btn"
                              onClick={() => openDocumentInNotepad("tara_chai_rules")}
                            >
                              📝 tara_chai_rules.txt
                            </button>
                          </>
                        )}

                        {explorerPath === "C:\\NOTHING\\" && (
                          <button
                            type="button"
                            className="explorer-item-btn"
                            onClick={() => openDocumentInNotepad("small_clue")}
                            data-testid="exp-small-clue"
                          >
                            📝 small_clue.txt
                          </button>
                        )}

                        {explorerPath === "C:\\ARCHIVE\\1999\\" && (
                          discoveries.recycleBinRestored ? (
                            <div className="explorer-file-preview" data-testid="explorer-restored-file">
                              <div className="star-preview-box">
                                <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true" shapeRendering="crispEdges">
                                  <rect width="26" height="26" fill="#091326" />
                                  <rect x="12" y="5" width="2" height="16" fill="#fff2b2" />
                                  <rect x="5" y="12" width="16" height="2" fill="#fff2b2" />
                                  <rect x="10" y="10" width="6" height="6" fill="#fff9db" />
                                </svg>
                                <div>
                                  <strong>{RECYCLE_BIN_ITEM.name}</strong>
                                  <div className="history-time">{RECYCLE_BIN_ITEM.previewPhrase}</div>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <p className="explorer-empty">(Folder is empty.)</p>
                          )
                        )}

                        {explorerPath === "C:\\FORGOTTEN\\" && (
                          <>
                            <button
                              type="button"
                              className="explorer-item-btn"
                              onClick={() => openApp("photos")}
                              data-testid="forgotten-photo-btn"
                            >
                              🖼 observatory_fragments.pic{" "}
                              {discoveries.photoTileSolved ? "[FIXED ✓]" : "[SCRAMBLED]"}
                            </button>
                            <button
                              type="button"
                              className="explorer-item-btn"
                              onClick={() => openApp("music")}
                              data-testid="forgotten-audio-btn"
                            >
                              🎵 broken_autumn_tape.wav{" "}
                              {discoveries.audioOrderSolved ? "[REPAIRED ✓]" : "[FRAGMENTED]"}
                            </button>
                            <button
                              type="button"
                              className="explorer-item-btn"
                              onClick={() => openApp("forgotten_key")}
                              data-testid="forgotten-key-btn"
                            >
                              🔑 locked_journal.enc{" "}
                              {discoveries.phraseSolved ? "[UNLOCKED ✓]" : "[LOCKED]"}
                            </button>
                            {allForgottenSolved && (
                              <button
                                type="button"
                                className="explorer-item-btn"
                                onClick={() => openDocumentInNotepad("calendar_entries")}
                                data-testid="exp-calendar"
                              >
                                📄 calendar_entries.txt
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  )}

                  {/* 3. RECYCLE BIN */}
                  {win.id === "recycle_bin" && (
                    <div className="win95-app-col">
                      <div className="win95-inset-box">
                        <div className="recycle-row">
                          <div className="star-preview-box">
                            <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true" shapeRendering="crispEdges">
                              <rect width="30" height="30" fill="#091326" />
                              <rect x="14" y="6" width="2" height="18" fill="#fff2b2" />
                              <rect x="6" y="14" width="18" height="2" fill="#fff2b2" />
                              <rect x="11" y="11" width="8" height="8" fill="#fff9db" />
                            </svg>
                            <div>
                              <strong>{RECYCLE_BIN_ITEM.name}</strong>
                              <div className="recycle-phrase">&quot;{RECYCLE_BIN_ITEM.previewPhrase}&quot;</div>
                              <div className="history-time">
                                Original location: {RECYCLE_BIN_ITEM.originalLocation}
                              </div>
                              <div className="history-time">
                                Deleted: {RECYCLE_BIN_ITEM.deletedDate} ({RECYCLE_BIN_ITEM.size})
                              </div>
                            </div>
                          </div>

                          {!discoveries.recycleBinRestored ? (
                            <button
                              type="button"
                              className="win95-btn"
                              onClick={() => {
                                audioEngine.playNotify(false);
                                setDiscoveries((d) => ({ ...d, recycleBinRestored: true }));
                              }}
                              data-testid="restore-file-btn"
                            >
                              RESTORE
                            </button>
                          ) : (
                            <span className="restored-badge" data-testid="recycle-restored-msg">
                              Restored to {RECYCLE_BIN_ITEM.originalLocation}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 4. NOTEPAD */}
                  {win.id === "notepad" && (
                    <pre className="win95-notepad-pre" data-testid="notepad-content">
                      {`${currentDoc.title} — ${currentDoc.date}\n\n${currentDoc.content}`}
                    </pre>
                  )}

                  {/* 5. KEEPSAKE CHAT */}
                  {win.id === "chat" && (
                    <Win95ChatApp truthUnlocked={discoveries.routeRecovered} />
                  )}

                  {/* 6. PHOTO ALBUM + 3x3 TILE PUZZLE */}
                  {win.id === "photos" && (
                    <Win95PhotoPuzzleApp
                      songIdSolved={discoveries.songIdSolved}
                      photoTileSolved={discoveries.photoTileSolved}
                      routeRecovered={discoveries.routeRecovered}
                      reducedMotion={reducedMotion}
                      onSolvedPhotoPuzzle={() =>
                        setDiscoveries((d) => ({ ...d, photoTileSolved: true }))
                      }
                    />
                  )}

                  {/* 7. TAPE DECK + CORRUPTED SONG ID + FRAGMENT REORDER */}
                  {win.id === "music" && (
                    <Win95TapeDeckApp
                      songIdSolved={discoveries.songIdSolved}
                      audioOrderSolved={discoveries.audioOrderSolved}
                      muted={muted}
                      onSolvedSongId={() =>
                        setDiscoveries((d) => ({ ...d, songIdSolved: true }))
                      }
                      onSolvedAudioOrder={() =>
                        setDiscoveries((d) => ({ ...d, audioOrderSolved: true }))
                      }
                    />
                  )}

                  {/* 8. ENCRYPTED JOURNAL KEYWORD PUZZLE */}
                  {win.id === "forgotten_key" && (
                    <div className="win95-inset-box">
                      <form className="lock-prompt-col" onSubmit={handlePhraseSubmit}>
                        <strong>Encrypted Autumn Memory Lock</strong>
                        <p className="history-time">
                          &quot;What nickname did Tara always call Dhruv whenever he stared up at
                          the night sky?&quot;
                        </p>
                        <div className="win95-address-bar">
                          <input
                            type="text"
                            className="win95-input"
                            value={discoveries.phraseSolved ? "astronomer" : phraseInput}
                            onChange={(e) => setPhraseInput(e.target.value)}
                            disabled={discoveries.phraseSolved}
                            placeholder="Enter nickname..."
                            data-testid="phrase-input"
                          />
                          <button
                            type="submit"
                            className="win95-btn win95-btn-primary"
                            disabled={discoveries.phraseSolved}
                            data-testid="phrase-submit"
                          >
                            {discoveries.phraseSolved ? "Unlocked ✓" : "Verify"}
                          </button>
                        </div>
                        {phraseError && <span className="error-inline">{phraseError}</span>}
                        {discoveries.phraseSolved && (
                          <div className="clue-callout">
                            Journal unlocked. Look inside C:\FORGOTTEN\calendar_entries.txt or
                            recover the missing page in NetBrowse 4.0.
                          </div>
                        )}
                      </form>
                    </div>
                  )}

                  {/* 9. TARA'S RECOVERED PAGE */}
                  {win.id === "tara_reveal" && (
                    <div className="tara-reveal-box" data-testid="tara-reveal-content">
                      <div className="tara-reveal-header">
                        <strong>/archive/1999/look-up — RECOVERED</strong>
                        <span>04 NOV 1999</span>
                      </div>

                      <div className="tara-reveal-grid">
                        <div className="tara-photo-col">
                          <PixelPhotoCanvas
                            sceneKey="dawn_window"
                            desaturated
                            reducedMotion={reducedMotion}
                            alt="Early morning ward window sill with a yellow hairpin and folded paper star"
                          />
                          <p className="tara-photo-cap">
                            04 NOV 1999 — 06:18 AM. She left the hairpin by the window so Dhruv would
                            know she looked outside first.
                          </p>
                        </div>

                        <div className="tara-exchanges-col">
                          {CURATED_TARA_EXCHANGES.map((ex) => (
                            <div key={ex.id} className="tara-mini-ex">
                              <div className="tara-ex-date">{ex.date}</div>
                              {ex.lines.map((l, i) => (
                                <div key={i} className={`tara-ex-line speaker-${l.speaker.toLowerCase()}`}>
                                  <strong>{l.speaker}:</strong> {l.text}
                                </div>
                              ))}
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="tara-tape-box">
                        <div className="tara-tape-top">
                          <span>final_tape_04nov.wav {muted ? "(Muted — Captions)" : ""}</span>
                          <button
                            type="button"
                            className="win95-btn"
                            onClick={() => {
                              audioEngine.playClick();
                              setTapePlayed(true);
                            }}
                          >
                            {tapePlayed ? "TAPE READ ✓" : "PLAY / READ TAPE"}
                          </button>
                        </div>
                        {tapePlayed && (
                          <div className="tara-tape-lines">
                            {FINAL_VOICE_TRANSCRIPT.map((line, i) => (
                              <div key={i}>
                                <strong>{line.speaker}:</strong> {line.text}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="tara-reveal-footer">
                        <button
                          type="button"
                          className="win95-btn win95-btn-primary"
                          onClick={() => {
                            audioEngine.playShutdown();
                            onTriggerEnding();
                          }}
                          data-testid="step-outside-btn"
                        >
                          STEP AWAY FROM COMPUTER &amp; LOOK UP
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </section>
            );
          })}

          {/* Functional Error Dialog */}
          {errorDialog && (
            <div className="win95-dialog-backdrop" role="dialog" aria-modal="true" aria-label={errorDialog.title}>
              <div className="win95-dialog">
                <div className="win95-titlebar">
                  <span>{errorDialog.title}</span>
                  <button
                    type="button"
                    className="win95-ctrl-btn"
                    onClick={() => setErrorDialog(null)}
                    aria-label="Close dialog"
                  >
                    ×
                  </button>
                </div>
                <div className="win95-dialog-body">
                  <p>{errorDialog.message}</p>
                  <button
                    type="button"
                    className="win95-btn"
                    onClick={() => setErrorDialog(null)}
                  >
                    OK
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Subtle System Notification */}
          {toastText && (
            <div className="win95-toast" role="status">
              {toastText}
            </div>
          )}

          {/* Start Menu */}
          {startOpen && (
            <nav className="win95-start-menu" aria-label="Start menu" data-testid="start-menu">
              <div className="start-menu-rail">AFTERBOOT 98</div>
              <div className="start-menu-items">
                <button type="button" onClick={() => openApp("browser")}>
                  NetBrowse 4.0
                </button>
                <button type="button" onClick={() => openApp("explorer")}>
                  My Computer
                </button>
                <button type="button" onClick={() => openApp("recycle_bin")}>
                  Recycle Bin
                </button>
                <button type="button" onClick={() => openDocumentInNotepad("dhruv_notes")}>
                  Notepad (dhruv_notes.txt)
                </button>
                <button type="button" onClick={() => openApp("chat")}>
                  Keepsake Chat
                </button>
                <button type="button" onClick={() => openApp("photos")}>
                  Photo Album
                </button>
                <button type="button" onClick={() => openApp("music")}>
                  Tape Deck
                </button>
                {discoveries.routeRecovered && (
                  <button type="button" onClick={() => openApp("tara_reveal")}>
                    TARA (Recovered)
                  </button>
                )}
              </div>
            </nav>
          )}

          {/* Taskbar */}
          <footer className="win95-taskbar">
            <button
              type="button"
              className={`win95-start-btn ${startOpen ? "is-active" : ""}`}
              onClick={() => {
                audioEngine.playClick();
                setStartOpen((o) => !o);
              }}
              aria-expanded={startOpen}
              data-testid="start-button"
            >
              Start
            </button>

            <div className="win95-taskbar-tabs">
              {openWindowsList.map((win) => (
                <button
                  key={win.id}
                  type="button"
                  className={`win95-task-btn ${!win.isMinimized ? "is-active" : ""}`}
                  onClick={() => {
                    audioEngine.playClick();
                    if (win.isMinimized) {
                      focusWindow(win.id);
                    } else {
                      toggleMinimize(win.id);
                    }
                  }}
                >
                  {win.title.split(" — ")[0]}
                </button>
              ))}
            </div>

            <div className="win95-tray-clock" aria-label="System clock">
              {clockText}
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
};
