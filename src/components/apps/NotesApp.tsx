"use client";

import React from "react";
import {
  FAVOURITE_THINGS_LIST,
  MAILBOX_ITEMS,
  README_CONTENT,
  RECOVERY_RECORD_TEXT,
} from "@/data/memories";
import { audioEngine } from "@/engine/audioEngine";
import { AppWindowId } from "@/types/game";

interface NotesAppProps {
  mode: "favourite_things" | "readme" | "mailbox" | "last_day_lock" | "recovery_log";
  hasSecondaryMemory: boolean;
  onOpenApp: (appId: AppWindowId) => void;
  onTriggerDecrypt: () => void;
}

export const NotesApp: React.FC<NotesAppProps> = ({
  mode,
  hasSecondaryMemory,
  onOpenApp,
  onTriggerDecrypt,
}) => {
  if (mode === "favourite_things") {
    return (
      <div className="app-panel notes-app">
        <div className="app-subtitle-bar">
          <span>C:\TARA\FAVOURITE_THINGS\tara_notes.txt</span>
          <span className="badge-tag">NOTEPAD</span>
        </div>
        <div className="notes-scroll">
          <h3 className="notes-heading">THINGS TARA REFUSED TO LET ME FORGET</h3>
          <ul className="fav-list">
            {FAVOURITE_THINGS_LIST.map((item) => (
              <li key={item.title} className="fav-item">
                <strong>{item.title}</strong>
                <p>{item.detail}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }

  if (mode === "readme") {
    return (
      <div className="app-panel notes-app">
        <div className="app-subtitle-bar">
          <span>C:\README.TXT</span>
          <span className="badge-tag">TEXT VIEWER</span>
        </div>
        <pre className="retro-pre">{README_CONTENT.join("\n")}</pre>
      </div>
    );
  }

  if (mode === "mailbox") {
    return (
      <div className="app-panel notes-app">
        <div className="app-subtitle-bar">
          <span>LOCALMAIL v2.0 — STAR_GAZER99</span>
          <span className="badge-tag">1 DRAFT UNSENT</span>
        </div>
        <div className="mail-list">
          {MAILBOX_ITEMS.map((mail) => (
            <article key={mail.id} className="mail-card">
              <div className="mail-meta">
                <span className="mail-folder">{mail.folder}</span>
                <span>{mail.date}</span>
              </div>
              <div className="mail-from">FROM: {mail.from}</div>
              <div className="mail-subject">SUBJECT: {mail.subject}</div>
              <p className="mail-body">{mail.body}</p>
            </article>
          ))}
        </div>
      </div>
    );
  }

  if (mode === "recovery_log") {
    return (
      <div className="app-panel notes-app">
        <div className="app-subtitle-bar">
          <span>C:\TARA\FINAL_MEMORIES\RECOVERY_LOG.SYS</span>
          <span className="badge-tag alert">SYSTEM LOG</span>
        </div>
        <pre className="retro-pre recovery-pre">{RECOVERY_RECORD_TEXT}</pre>
      </div>
    );
  }

  // last_day_lock
  return (
    <div className="app-panel lock-app">
      <div className="app-subtitle-bar">
        <span>C:\TARA\LAST_DAY.DAT</span>
        <span className="badge-tag alert">ACCESS DENIED</span>
      </div>

      <div className="lock-terminal">
        <p className="lock-headline">NEW FILE DETECTED</p>
        <p className="lock-path">C:\TARA\LAST_DAY.DAT</p>
        <p className="lock-denied">ACCESS DENIED.</p>

        {!hasSecondaryMemory ? (
          <>
            <p className="lock-hint">
              System requires one more memory fragment from <strong>PHOTOGRAPHS</strong> or{" "}
              <strong>VOICE_NOTES</strong> before decrypting <code>04/11/1999</code>.
            </p>
            <div className="lock-actions">
              <button
                type="button"
                className="retro-btn retro-btn-primary"
                onClick={() => {
                  audioEngine.playClick();
                  onOpenApp("photographs");
                }}
              >
                OPEN PHOTOGRAPHS
              </button>
              <button
                type="button"
                className="retro-btn"
                onClick={() => {
                  audioEngine.playClick();
                  onOpenApp("voice_notes");
                }}
              >
                OPEN VOICE_NOTES
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="lock-hint">
              Memory checksum matched. File header is unstable. Force archive recovery?
            </p>
            <div className="lock-actions">
              <button
                type="button"
                className="retro-btn retro-btn-danger"
                onClick={() => {
                  audioEngine.playGlitch();
                  onTriggerDecrypt();
                }}
              >
                FORCE OPEN LAST_DAY.DAT
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
