import {
  AppWindowId,
  GameState,
  RoomActionFeedback,
  ToastNotice,
} from "@/types/game";

export type GameAction =
  | { type: "TOGGLE_MUTE" }
  | { type: "SET_REDUCED_MOTION"; value: boolean }
  | { type: "TOGGLE_REDUCED_MOTION" }
  | { type: "ROOM_INSPECT"; objectKey: string; feedback: RoomActionFeedback }
  | { type: "CLEAR_ROOM_FEEDBACK" }
  | { type: "GO_TO_COMPUTER" }
  | { type: "FINISH_BOOT_CUTSCENE" }
  | { type: "RETRY_CRT_404" }
  | { type: "START_RECOVERY" }
  | { type: "FINISH_RECOVERY" }
  | { type: "OPEN_WINDOW"; windowId: AppWindowId }
  | { type: "CLOSE_WINDOW" }
  | { type: "VIEW_PHOTO"; photoId: string }
  | { type: "PLAY_VOICE"; voiceId: string }
  | { type: "PLAY_SONG"; songId: string }
  | { type: "RECORD_CHAT_SEARCH"; foundSongClue: boolean }
  | { type: "SOLVE_SONG_PUZZLE" }
  | { type: "ATTEMPT_LAST_DAY" }
  | { type: "TRIGGER_HORROR_CUTSCENE" }
  | { type: "FINISH_HORROR_CUTSCENE" }
  | { type: "VIEW_TRUTH_ITEM"; itemId: string }
  | { type: "COMPLETE_FINAL_TAPE" }
  | { type: "TRIGGER_REVELATION_CUTSCENE" }
  | { type: "FINISH_REVELATION_CUTSCENE" }
  | { type: "FINISH_ENDING_CUTSCENE" }
  | { type: "DISMISS_TOAST" }
  | { type: "CLEAR_GHOST_CURSOR" }
  | { type: "REPLAY_FROM_START" }
  | { type: "REEXPLORE_ARCHIVE" };

export function createInitialGameState(reducedMotion = false): GameState {
  return {
    chapter: "intro",
    sceneMode: "bedroom",
    muted: true,
    reducedMotion,
    userInteracted: false,

    roomFeedback: null,
    inspectedRoomObjects: [],

    retryCount: 0,
    desktopUnlocked: false,
    taraOpened: false,

    openWindow: null,
    windowHistory: [],

    visitedApps: [],
    viewedPhotoIds: [],
    playedVoiceIds: [],
    playedSongIds: [],
    searchedQueriesCount: 0,
    viewedTruthIds: [],

    discoveredSongClue: false,
    songPuzzleSolved: false,
    lastDayAccessAttempted: false,
    horrorTriggered: false,
    truthUnlocked: false,
    finalTapeCompleted: false,
    revelationCompleted: false,
    endingCompleted: false,

    weirdnessEventsFired: [],
    activeToast: null,
    ghostCursorActive: false,
    glitchPulseNonce: 0,
    clockOverride: null,
    taraFolderLabelOverride: null,
  };
}

function addUnique<T>(arr: T[], item: T): T[] {
  return arr.includes(item) ? arr : [...arr, item];
}

function maybeTriggerSubtleWeirdness(state: GameState): Partial<GameState> {
  if (state.horrorTriggered || state.truthUnlocked) {
    return {};
  }

  const exploredCount =
    state.viewedPhotoIds.length +
    state.playedVoiceIds.length +
    state.searchedQueriesCount +
    state.visitedApps.length;

  // Event 1: subtle typing notification toast after exploring a couple memories
  if (exploredCount >= 3 && !state.weirdnessEventsFired.includes("toast_typing")) {
    const toast: ToastNotice = {
      id: "toast_typing",
      title: "MEMORY MESSENGER",
      body: "TARA is typing... [CONNECTION TIMED OUT]",
      variant: "weird",
    };
    return {
      chapter: state.chapter === "memories" ? "unease" : state.chapter,
      weirdnessEventsFired: addUnique(state.weirdnessEventsFired, "toast_typing"),
      activeToast: toast,
      clockOverride: "04:11 AM",
      glitchPulseNonce: state.glitchPulseNonce + 1,
    };
  }

  // Event 2: ghost cursor drift + folder rename flicker
  if (exploredCount >= 6 && !state.weirdnessEventsFired.includes("ghost_cursor_1")) {
    return {
      chapter: "unease",
      weirdnessEventsFired: addUnique(state.weirdnessEventsFired, "ghost_cursor_1"),
      ghostCursorActive: true,
      taraFolderLabelOverride: "DONT_FORGET",
      glitchPulseNonce: state.glitchPulseNonce + 1,
      activeToast: {
        id: "toast_sector",
        title: "ARCHIVE MONITOR",
        body: "Recovered file moved: C:\\TARA\\LAST_DAY.DAT [PENDING]",
        variant: "weird",
      },
    };
  }

  return {};
}

function shouldUnlockHorrorCutscene(state: GameState): boolean {
  if (!state.songPuzzleSolved || state.horrorTriggered) return false;
  // Require inspecting at least one visual/audio memory beyond songs (e.g. a photo or voice note) OR attempting LAST_DAY.DAT after solving puzzle
  const hasSecondaryMemory =
    state.viewedPhotoIds.length >= 1 || state.playedVoiceIds.length >= 1;
  return hasSecondaryMemory;
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "TOGGLE_MUTE":
      return {
        ...state,
        muted: !state.muted,
        userInteracted: true,
      };

    case "SET_REDUCED_MOTION":
      return {
        ...state,
        reducedMotion: action.value,
      };

    case "TOGGLE_REDUCED_MOTION":
      return {
        ...state,
        reducedMotion: !state.reducedMotion,
        userInteracted: true,
      };

    case "ROOM_INSPECT":
      return {
        ...state,
        userInteracted: true,
        roomFeedback: action.feedback,
        inspectedRoomObjects: addUnique(state.inspectedRoomObjects, action.objectKey),
      };

    case "CLEAR_ROOM_FEEDBACK":
      return {
        ...state,
        roomFeedback: null,
      };

    case "GO_TO_COMPUTER":
      return {
        ...state,
        userInteracted: true,
        roomFeedback: null,
        chapter: "boot",
        sceneMode: "cutscene_boot",
      };

    case "FINISH_BOOT_CUTSCENE":
      return {
        ...state,
        chapter: "boot",
        sceneMode: "crt_404",
      };

    case "RETRY_CRT_404":
      return {
        ...state,
        retryCount: state.retryCount + 1,
      };

    case "START_RECOVERY":
      return {
        ...state,
        sceneMode: "crt_recovering",
      };

    case "FINISH_RECOVERY":
      return {
        ...state,
        chapter: "memories",
        sceneMode: "desktop",
        desktopUnlocked: true,
      };

    case "OPEN_WINDOW": {
      const isTaraRoot = action.windowId === "tara_folder";
      const nextVisited = addUnique(state.visitedApps, action.windowId);
      const nextHistory =
        state.openWindow && state.openWindow !== action.windowId
          ? [...state.windowHistory.slice(-4), state.openWindow]
          : state.windowHistory;

      const updated: GameState = {
        ...state,
        taraOpened: state.taraOpened || isTaraRoot,
        openWindow: action.windowId,
        windowHistory: nextHistory,
        visitedApps: nextVisited,
      };

      // If player opens LAST_DAY_LOCK after solving puzzle + meeting memory requirement, escalate!
      if (action.windowId === "last_day_lock" && shouldUnlockHorrorCutscene(updated)) {
        return {
          ...updated,
          lastDayAccessAttempted: true,
          horrorTriggered: true,
          chapter: "horror",
          sceneMode: "cutscene_horror",
        };
      }

      const weirdness = maybeTriggerSubtleWeirdness(updated);
      return {
        ...updated,
        ...weirdness,
      };
    }

    case "CLOSE_WINDOW":
      return {
        ...state,
        openWindow: null,
      };

    case "VIEW_PHOTO": {
      const updated: GameState = {
        ...state,
        viewedPhotoIds: addUnique(state.viewedPhotoIds, action.photoId),
      };
      const weirdness = maybeTriggerSubtleWeirdness(updated);
      return {
        ...updated,
        ...weirdness,
      };
    }

    case "PLAY_VOICE": {
      const updated: GameState = {
        ...state,
        playedVoiceIds: addUnique(state.playedVoiceIds, action.voiceId),
      };
      const weirdness = maybeTriggerSubtleWeirdness(updated);
      return {
        ...updated,
        ...weirdness,
      };
    }

    case "PLAY_SONG": {
      return {
        ...state,
        playedSongIds: addUnique(state.playedSongIds, action.songId),
      };
    }

    case "RECORD_CHAT_SEARCH": {
      const updated: GameState = {
        ...state,
        searchedQueriesCount: state.searchedQueriesCount + 1,
        discoveredSongClue: state.discoveredSongClue || action.foundSongClue,
      };
      const weirdness = maybeTriggerSubtleWeirdness(updated);
      return {
        ...updated,
        ...weirdness,
      };
    }

    case "SOLVE_SONG_PUZZLE": {
      const updated: GameState = {
        ...state,
        discoveredSongClue: true,
        songPuzzleSolved: true,
        chapter: state.horrorTriggered ? state.chapter : "unease",
        openWindow: "last_day_lock",
        activeToast: {
          id: "toast_last_day",
          title: "NEW FILE DETECTED",
          body: "C:\\TARA\\LAST_DAY.DAT — ACCESS DENIED.",
          variant: "alert",
        },
      };
      return updated;
    }

    case "ATTEMPT_LAST_DAY": {
      if (shouldUnlockHorrorCutscene(state)) {
        return {
          ...state,
          lastDayAccessAttempted: true,
          horrorTriggered: true,
          chapter: "horror",
          sceneMode: "cutscene_horror",
        };
      }
      return {
        ...state,
        lastDayAccessAttempted: true,
        openWindow: "last_day_lock",
      };
    }

    case "TRIGGER_HORROR_CUTSCENE":
      return {
        ...state,
        horrorTriggered: true,
        chapter: "horror",
        sceneMode: "cutscene_horror",
      };

    case "FINISH_HORROR_CUTSCENE":
      return {
        ...state,
        horrorTriggered: true,
        truthUnlocked: true,
        chapter: "truth",
        sceneMode: "desktop",
        ghostCursorActive: false,
        clockOverride: "04:11 AM",
        taraFolderLabelOverride: "TARA [1999]",
        openWindow: "final_memories",
        activeToast: {
          id: "toast_final_dir",
          title: "DIRECTORY RESTORED",
          body: "C:\\TARA\\FINAL_MEMORIES is now readable.",
          variant: "alert",
        },
      };

    case "VIEW_TRUTH_ITEM":
      return {
        ...state,
        viewedTruthIds: addUnique(state.viewedTruthIds, action.itemId),
      };

    case "COMPLETE_FINAL_TAPE":
      return {
        ...state,
        finalTapeCompleted: true,
        viewedTruthIds: addUnique(state.viewedTruthIds, "final_tape"),
      };

    case "TRIGGER_REVELATION_CUTSCENE":
      return {
        ...state,
        chapter: "truth",
        sceneMode: "cutscene_revelation",
      };

    case "FINISH_REVELATION_CUTSCENE":
      return {
        ...state,
        revelationCompleted: true,
        chapter: "ending",
        sceneMode: "cutscene_ending",
        openWindow: null,
        activeToast: null,
      };

    case "FINISH_ENDING_CUTSCENE":
      return {
        ...state,
        endingCompleted: true,
        chapter: "ending",
        sceneMode: "end_card",
      };

    case "DISMISS_TOAST":
      return {
        ...state,
        activeToast: null,
      };

    case "CLEAR_GHOST_CURSOR":
      return {
        ...state,
        ghostCursorActive: false,
      };

    case "REPLAY_FROM_START":
      return {
        ...createInitialGameState(state.reducedMotion),
        muted: state.muted,
        userInteracted: true,
      };

    case "REEXPLORE_ARCHIVE":
      return {
        ...state,
        sceneMode: "desktop",
        chapter: "truth",
        openWindow: "tara_folder",
      };

    default:
      return state;
  }
}
