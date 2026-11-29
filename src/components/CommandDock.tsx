"use client";

import React from "react";
import { GameState } from "@/types/game";
import { GameAction } from "@/engine/gameReducer";
import { ROOM_INSPECTIONS } from "@/data/memories";
import { audioEngine } from "@/engine/audioEngine";

interface CommandOption {
  id: string;
  label: string;
  primary?: boolean;
  onSelect: () => void;
}

interface CommandDockProps {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
}

export const CommandDock: React.FC<CommandDockProps> = ({ state, dispatch }) => {
  // Hide command dock during non-interactive cutscenes & final end card
  if (
    state.sceneMode === "cutscene_boot" ||
    state.sceneMode === "cutscene_horror" ||
    state.sceneMode === "cutscene_revelation" ||
    state.sceneMode === "cutscene_ending" ||
    state.sceneMode === "end_card"
  ) {
    return null;
  }

  let promptLabel = "WHAT WOULD YOU LIKE TO DO?";
  let options: CommandOption[] = [];

  if (state.sceneMode === "bedroom") {
    options = [
      {
        id: "cmd-computer",
        label: "GO TO THE COMPUTER",
        primary: true,
        onSelect: () => {
          audioEngine.playCrtBoot();
          dispatch({ type: "GO_TO_COMPUTER" });
        },
      },
      {
        id: "cmd-look",
        label: "LOOK AROUND",
        onSelect: () => {
          audioEngine.playClick();
          dispatch({
            type: "ROOM_INSPECT",
            objectKey: "look_around",
            feedback: { id: "look_around", ...ROOM_INSPECTIONS.look_around },
          });
        },
      },
      {
        id: "cmd-desk",
        label: "INSPECT THE DESK",
        onSelect: () => {
          audioEngine.playClick();
          dispatch({
            type: "ROOM_INSPECT",
            objectKey: "desk",
            feedback: { id: "desk", ...ROOM_INSPECTIONS.inspect_desk },
          });
        },
      },
      {
        id: "cmd-radio",
        label: "CHECK THE RADIO",
        onSelect: () => {
          audioEngine.playNotify(true);
          dispatch({
            type: "ROOM_INSPECT",
            objectKey: "radio",
            feedback: { id: "radio", ...ROOM_INSPECTIONS.inspect_radio },
          });
        },
      },
    ];
  } else if (state.sceneMode === "crt_404") {
    promptLabel = "MEMORY RECOVERY PROMPT:";
    options = [
      {
        id: "cmd-recover",
        label: "RECOVER",
        primary: true,
        onSelect: () => {
          audioEngine.playClick();
          dispatch({ type: "START_RECOVERY" });
        },
      },
      {
        id: "cmd-retry",
        label: "RETRY",
        onSelect: () => {
          audioEngine.playClick();
          dispatch({ type: "RETRY_CRT_404" });
        },
      },
    ];
  } else if (state.sceneMode === "desktop") {
    if (state.truthUnlocked) {
      promptLabel = "FINAL RECOVERY:";
      const evidenceCount = ["recovery_log", "last_photo", "last_chat"].filter(
        (id) => state.viewedTruthIds.includes(id)
      ).length;
      options = [
        {
          id: "cmd-final-mem",
          label: "OPEN FINAL_MEMORIES",
          primary: state.openWindow !== "final_memories",
          onSelect: () => {
            audioEngine.playClick();
            dispatch({ type: "OPEN_WINDOW", windowId: "final_memories" });
          },
        },
        ...(state.finalTapeCompleted && evidenceCount >= 2
          ? [
              {
                id: "cmd-look-outside",
                label: "LOOK OUTSIDE",
                primary: true,
                onSelect: () => {
                  audioEngine.playShutdown();
                  dispatch({ type: "TRIGGER_REVELATION_CUTSCENE" });
                },
              },
            ]
          : []),
        {
          id: "cmd-chat",
          label: "OPEN CHAT HISTORY",
          onSelect: () => {
            audioEngine.playClick();
            dispatch({ type: "OPEN_WINDOW", windowId: "chat_history" });
          },
        },
      ];
    } else if (state.songPuzzleSolved) {
      promptLabel = "ANOMALY DETECTED:";
      options = [
        {
          id: "cmd-last-day",
          label: "INSPECT LAST_DAY.DAT",
          primary: true,
          onSelect: () => {
            audioEngine.playClick();
            dispatch({ type: "ATTEMPT_LAST_DAY" });
          },
        },
        {
          id: "cmd-photos",
          label: "VIEW PHOTOGRAPHS",
          onSelect: () => {
            audioEngine.playClick();
            dispatch({ type: "OPEN_WINDOW", windowId: "photographs" });
          },
        },
        {
          id: "cmd-voice",
          label: "PLAY RECORDING",
          onSelect: () => {
            audioEngine.playClick();
            dispatch({ type: "OPEN_WINDOW", windowId: "voice_notes" });
          },
        },
      ];
    } else if (!state.taraOpened) {
      promptLabel = "DESKTOP ACTIONS:";
      options = [
        {
          id: "cmd-open-tara",
          label: "OPEN TARA",
          primary: true,
          onSelect: () => {
            audioEngine.playClick();
            dispatch({ type: "OPEN_WINDOW", windowId: "tara_folder" });
          },
        },
        {
          id: "cmd-check-email",
          label: "CHECK EMAIL",
          onSelect: () => {
            audioEngine.playClick();
            dispatch({ type: "OPEN_WINDOW", windowId: "mailbox" });
          },
        },
        {
          id: "cmd-readme",
          label: "READ README.TXT",
          onSelect: () => {
            audioEngine.playClick();
            dispatch({ type: "OPEN_WINDOW", windowId: "readme" });
          },
        },
      ];
    } else {
      promptLabel = "TARA FOLDER:";
      options = [
        {
          id: "cmd-chat",
          label: "OPEN CHAT HISTORY",
          primary: state.openWindow === "tara_folder",
          onSelect: () => {
            audioEngine.playClick();
            dispatch({ type: "OPEN_WINDOW", windowId: "chat_history" });
          },
        },
        {
          id: "cmd-photos",
          label: "VIEW PHOTOGRAPHS",
          onSelect: () => {
            audioEngine.playClick();
            dispatch({ type: "OPEN_WINDOW", windowId: "photographs" });
          },
        },
        {
          id: "cmd-voice",
          label: "PLAY RECORDING",
          onSelect: () => {
            audioEngine.playClick();
            dispatch({ type: "OPEN_WINDOW", windowId: "voice_notes" });
          },
        },
        {
          id: "cmd-playlist",
          label: "OPEN PLAYLIST",
          onSelect: () => {
            audioEngine.playClick();
            dispatch({ type: "OPEN_WINDOW", windowId: "our_songs" });
          },
        },
      ];
    }
  }

  if (options.length === 0) return null;

  return (
    <nav className="command-dock" aria-label="Contextual actions">
      <div className="command-prompt">{promptLabel}</div>
      <div className="command-buttons">
        {options.map((opt) => (
          <button
            key={opt.id}
            type="button"
            className={`cmd-btn ${opt.primary ? "is-primary" : ""}`}
            onClick={opt.onSelect}
          >
            <span className="cmd-arrow" aria-hidden="true">
              &gt;
            </span>
            <span>{opt.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
};
