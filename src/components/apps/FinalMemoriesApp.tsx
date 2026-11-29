"use client";

import React, { useState } from "react";
import { CONVERSATION_EXCHANGES } from "@/data/conversations";
import { PHOTOGRAPHS, RECOVERY_RECORD_TEXT, VOICE_NOTES } from "@/data/memories";
import { PixelPhotoCanvas } from "@/components/PixelPhotoCanvas";
import { VoiceNotesApp } from "@/components/apps/VoiceNotesApp";
import { audioEngine } from "@/engine/audioEngine";

interface FinalMemoriesAppProps {
  viewedTruthIds: string[];
  finalTapeCompleted: boolean;
  muted: boolean;
  reducedMotion: boolean;
  onViewTruthItem: (itemId: string) => void;
  onPlayVoice: (voiceId: string) => void;
  onCompleteFinalTape: () => void;
  onProceedToShutdown: () => void;
}

type TruthTab = "recovery_log" | "last_photo" | "last_chat" | "final_tape";

export const FinalMemoriesApp: React.FC<FinalMemoriesAppProps> = ({
  viewedTruthIds,
  finalTapeCompleted,
  muted,
  reducedMotion,
  onViewTruthItem,
  onPlayVoice,
  onCompleteFinalTape,
  onProceedToShutdown,
}) => {
  const [activeTab, setActiveTab] = useState<TruthTab>("recovery_log");

  const lastPhoto = PHOTOGRAPHS.find((p) => p.id === "photo_last_window")!;
  const lastChat = CONVERSATION_EXCHANGES.find((e) => e.id === "last_day_exchange")!;
  const finalVoice = VOICE_NOTES.find((v) => v.id === "voice_final_04nov")!;

  const selectTab = (tab: TruthTab) => {
    audioEngine.playClick();
    setActiveTab(tab);
    if (tab !== "final_tape") {
      onViewTruthItem(tab);
    }
  };

  // Ensure initial recovery_log view is counted once user interacts or mounts
  React.useEffect(() => {
    onViewTruthItem("recovery_log");
  }, [onViewTruthItem]);

  const evidenceReviewedCount = ["recovery_log", "last_photo", "last_chat"].filter((id) =>
    viewedTruthIds.includes(id)
  ).length;

  const readyToEnd = finalTapeCompleted && evidenceReviewedCount >= 2;

  return (
    <div className="app-panel truth-app">
      <div className="app-subtitle-bar">
        <span>C:\TARA\FINAL_MEMORIES [RECOVERED]</span>
        <span className="badge-tag alert">04 NOV 1999</span>
      </div>

      <div className="truth-tabs" role="tablist" aria-label="Final recovered files">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "recovery_log"}
          className={`retro-tab ${activeTab === "recovery_log" ? "is-active" : ""}`}
          onClick={() => selectTab("recovery_log")}
        >
          RECOVERY_LOG.SYS {viewedTruthIds.includes("recovery_log") ? "✓" : ""}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "last_photo"}
          className={`retro-tab ${activeTab === "last_photo" ? "is-active" : ""}`}
          onClick={() => selectTab("last_photo")}
        >
          last_photograph.bmp {viewedTruthIds.includes("last_photo") ? "✓" : ""}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "last_chat"}
          className={`retro-tab ${activeTab === "last_chat" ? "is-active" : ""}`}
          onClick={() => selectTab("last_chat")}
        >
          last_conversation.log {viewedTruthIds.includes("last_chat") ? "✓" : ""}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "final_tape"}
          className={`retro-tab ${activeTab === "final_tape" ? "is-active" : ""}`}
          onClick={() => selectTab("final_tape")}
        >
          final_tape_04nov.wav {finalTapeCompleted ? "✓" : ""}
        </button>
      </div>

      <div className="truth-stage">
        {activeTab === "recovery_log" && (
          <div className="truth-card">
            <pre className="retro-pre recovery-pre">{RECOVERY_RECORD_TEXT}</pre>
            <p className="truth-reflection">
              Dhruv&apos;s unsent draft at 07:30 AM never left the outbox. The ward nurse called
              before visiting hours began.
            </p>
          </div>
        )}

        {activeTab === "last_photo" && (
          <div className="truth-card">
            <div className="photo-meta-row">
              <strong>{lastPhoto.title}</strong>
              <span className="photo-date">{lastPhoto.dateLabel}</span>
            </div>
            <PixelPhotoCanvas
              sceneKey={lastPhoto.sceneKey}
              desaturated
              reducedMotion={reducedMotion}
              alt={`${lastPhoto.title}: ${lastPhoto.caption}`}
            />
            <p className="photo-caption">{lastPhoto.glitchCaption}</p>
          </div>
        )}

        {activeTab === "last_chat" && (
          <div className="truth-card">
            <div className="exchange-header">
              <span>{lastChat.timestampHeader}</span>
              <span className="exchange-title">{lastChat.title}</span>
            </div>
            <div className="exchange-messages">
              {lastChat.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`chat-line chat-line-${msg.sender.toLowerCase()}`}
                >
                  <span className="chat-sender">{msg.sender}:</span>{" "}
                  <span className="chat-text">{msg.text}</span>
                </div>
              ))}
            </div>
            <div className="exchange-dhruv-note">
              <strong>DHRUV&apos;S NOTE:</strong> {lastChat.dhruvNote}
            </div>
          </div>
        )}

        {activeTab === "final_tape" && (
          <div className="truth-card truth-tape-wrap">
            <VoiceNotesApp
              truthUnlocked
              muted={muted}
              reducedMotion={reducedMotion}
              initialVoiceId={finalVoice.id}
              onPlayVoice={onPlayVoice}
              onCompleteFinalTape={onCompleteFinalTape}
            />
          </div>
        )}
      </div>

      <div className="truth-footer-bar">
        {!finalTapeCompleted ? (
          <span className="truth-status-msg">
            Inspect the recovered records and listen to <strong>final_tape_04nov.wav</strong>.
          </span>
        ) : !readyToEnd ? (
          <span className="truth-status-msg">
            Final tape heard. Inspect at least one more log or photograph above before shutting down.
          </span>
        ) : (
          <button
            type="button"
            className="retro-btn retro-btn-primary"
            onClick={() => {
              audioEngine.playShutdown();
              onProceedToShutdown();
            }}
          >
            COMPLETE RECOVERY &amp; STEP AWAY FROM DESK
          </button>
        )}
      </div>
    </div>
  );
};
