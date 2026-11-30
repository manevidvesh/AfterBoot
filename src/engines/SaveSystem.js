// ============================================================================
// Persistent Local Save System (Safe Validation & Settings Preservation)
// ============================================================================

import { PLAYER_START } from '../data/roomData.js';

const SAVE_KEY = 'afterboot_os_tara_dhruv_v1';

const DEFAULT_UNLOCKED = ['desktop', 'nothing', 'do_not_open', 'trash', 'notes_outer', 'notes_inner', 'games'];

export function createInitialState(preserveAudio = null) {
  return {
    stage: 1,
    introCompleted: false,
    booted: false,
    openingSeen: false,
    inRoom: true,
    roomExplored: false,
    roomTableReached: false,
    roomComputerInspected: false,
    playerPos: { x: PLAYER_START.x, y: PLAYER_START.y, facing: PLAYER_START.facing },
    chairDisplaced: false,
    musicPlayedOnce: false,
    forgottenOpened: false,
    lastMemoryOpened: false,
    commandStep: 0,
    completedCommands: [],
    endingReached: false,
    unlockedFolders: [...DEFAULT_UNLOCKED],
    completedPuzzles: [],
    viewedMemories: [],
    discoveredFiles: [],
    weirdEventsSeen: [],
    anomaliesTriggered: [],
    systemLog: [],
    fileScrollPositions: {},
    trashEchoViewed: false,
    renamedGroceryFile: false,
    iconsShuffled: false,
    chatHistory: [
      {
        kind: 'system',
        text: 'AfterBoot Chat Archive v1.9 loaded. Type anything below to search old messages with Tara.'
      }
    ],
    volume: preserveAudio && typeof preserveAudio.volume === 'number' ? preserveAudio.volume : 0.55,
    muted: preserveAudio && typeof preserveAudio.muted === 'boolean' ? preserveAudio.muted : true,
    savedAt: Date.now()
  };
}

function sanitizeArray(val, fallback) {
  return Array.isArray(val) ? val : [...fallback];
}

function sanitizePlayerPos(pos) {
  if (!pos || typeof pos !== 'object') {
    return { x: PLAYER_START.x, y: PLAYER_START.y, facing: PLAYER_START.facing };
  }
  const x = Number.isFinite(pos.x) ? Math.max(132, Math.min(828, pos.x)) : PLAYER_START.x;
  const y = Number.isFinite(pos.y) ? Math.max(262, Math.min(530, pos.y)) : PLAYER_START.y;
  const facing = ['up', 'down', 'left', 'right'].includes(pos.facing) ? pos.facing : PLAYER_START.facing;
  return { x, y, facing };
}

function sanitizeLoadedState(raw) {
  const base = createInitialState();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base;

  const stageNum = Number.isInteger(raw.stage) && raw.stage >= 1 && raw.stage <= 8 ? raw.stage : 1;
  const volNum = typeof raw.volume === 'number' && Number.isFinite(raw.volume)
    ? Math.max(0, Math.min(1, raw.volume))
    : base.volume;

  const chatList = Array.isArray(raw.chatHistory) && raw.chatHistory.length > 0
    ? raw.chatHistory.filter((item) => item && typeof item === 'object' && typeof item.kind === 'string')
    : base.chatHistory;

  return {
    ...base,
    stage: stageNum,
    introCompleted: Boolean(raw.introCompleted),
    booted: Boolean(raw.booted),
    openingSeen: Boolean(raw.openingSeen),
    inRoom: typeof raw.inRoom === 'boolean' ? raw.inRoom : !raw.booted,
    roomExplored: Boolean(raw.roomExplored),
    roomTableReached: Boolean(raw.roomTableReached),
    roomComputerInspected: Boolean(raw.roomComputerInspected),
    playerPos: sanitizePlayerPos(raw.playerPos),
    chairDisplaced: Boolean(raw.chairDisplaced),
    musicPlayedOnce: Boolean(raw.musicPlayedOnce),
    forgottenOpened: Boolean(raw.forgottenOpened),
    lastMemoryOpened: Boolean(raw.lastMemoryOpened),
    commandStep: Number.isInteger(raw.commandStep) && raw.commandStep >= 0 ? raw.commandStep : 0,
    completedCommands: sanitizeArray(raw.completedCommands, []),
    endingReached: Boolean(raw.endingReached),
    unlockedFolders: Array.from(new Set([...DEFAULT_UNLOCKED, ...sanitizeArray(raw.unlockedFolders, [])])),
    completedPuzzles: sanitizeArray(raw.completedPuzzles, []),
    viewedMemories: sanitizeArray(raw.viewedMemories, []),
    discoveredFiles: sanitizeArray(raw.discoveredFiles, []),
    weirdEventsSeen: sanitizeArray(raw.weirdEventsSeen, []),
    anomaliesTriggered: sanitizeArray(raw.anomaliesTriggered, []),
    systemLog: sanitizeArray(raw.systemLog, []),
    fileScrollPositions:
      raw.fileScrollPositions && typeof raw.fileScrollPositions === 'object' && !Array.isArray(raw.fileScrollPositions)
        ? raw.fileScrollPositions
        : {},
    trashEchoViewed: Boolean(raw.trashEchoViewed),
    renamedGroceryFile: Boolean(raw.renamedGroceryFile),
    iconsShuffled: Boolean(raw.iconsShuffled),
    chatHistory: chatList.length ? chatList : base.chatHistory,
    volume: volNum,
    muted: Boolean(raw.muted),
    savedAt: Number.isFinite(raw.savedAt) ? raw.savedAt : Date.now()
  };
}

export const SaveSystem = {
  load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return createInitialState();
      const parsed = JSON.parse(raw);
      return sanitizeLoadedState(parsed);
    } catch {
      return createInitialState();
    }
  },

  hasSavedGame() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      const parsed = sanitizeLoadedState(JSON.parse(raw));
      return Boolean(
        parsed.introCompleted ||
        parsed.booted ||
        parsed.stage > 1 ||
        parsed.roomExplored ||
        parsed.completedCommands.length > 0
      );
    } catch {
      return false;
    }
  },

  save(state) {
    try {
      const payload = { ...state, savedAt: Date.now() };
      localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota/private-mode storage errors gracefully
    }
  },

  resetForNewGame(currentState = null) {
    const audioPrefs = currentState
      ? { volume: currentState.volume, muted: currentState.muted }
      : null;
    const fresh = createInitialState(audioPrefs);
    this.save(fresh);
    return fresh;
  },

  reset() {
    return this.resetForNewGame(null);
  }
};
