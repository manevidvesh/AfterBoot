export type ChapterId =
  | "intro"
  | "boot"
  | "memories"
  | "unease"
  | "horror"
  | "truth"
  | "ending";

export type SceneMode =
  | "bedroom"
  | "cutscene_boot"
  | "crt_404"
  | "crt_recovering"
  | "desktop"
  | "cutscene_horror"
  | "cutscene_revelation"
  | "cutscene_ending"
  | "end_card";

export type AppWindowId =
  | "tara_folder"
  | "chat_history"
  | "photographs"
  | "voice_notes"
  | "our_songs"
  | "favourite_things"
  | "mailbox"
  | "readme"
  | "last_day_lock"
  | "final_memories"
  | "recovery_log";

export interface ChatMessage {
  id: string;
  sender: "TARA" | "DHRUV" | "SYSTEM";
  time: string;
  text: string;
}

export interface ConversationExchange {
  id: string;
  title: string;
  dateLabel: string;
  timestampHeader: string;
  mood: "warm" | "playful" | "tender" | "clue" | "final";
  unlockChapterMin?: "memories" | "truth";
  phrases: string[];
  keywords: string[];
  synonyms: string[];
  dhruvNote: string;
  messages: ChatMessage[];
}

export interface ChatRetrievalResult {
  matched: boolean;
  emptyQuery?: boolean;
  locked?: boolean;
  normalizedQuery: string;
  displayQuery: string;
  exchange?: ConversationExchange;
  score: number;
  fallbackLines?: string[];
}

export interface PhotoMemory {
  id: string;
  filename: string;
  title: string;
  dateLabel: string;
  caption: string;
  glitchCaption: string;
  sceneKey: "terrace_rain" | "fairground" | "canteen" | "dawn_window";
  requiresTruth?: boolean;
}

export interface VoiceNoteLine {
  atSec: number;
  speaker: "TARA" | "DHRUV" | "TAPE";
  text: string;
}

export interface VoiceNote {
  id: string;
  filename: string;
  title: string;
  dateLabel: string;
  durationSec: number;
  ambientTone: "warm_hum" | "rain_hiss" | "final_musicbox";
  summary: string;
  lines: VoiceNoteLine[];
  requiresTruth?: boolean;
}

export interface SongTrack {
  id: string;
  trackNumber: string;
  title: string;
  artist: string;
  duration: string;
  note: string;
  isFavourite: boolean;
  tempoMs: number;
  notesHz: number[];
}

export interface ToastNotice {
  id: string;
  title: string;
  body: string;
  variant: "info" | "weird" | "alert";
}

export interface RoomActionFeedback {
  id: string;
  title: string;
  body: string;
}

export interface GameState {
  chapter: ChapterId;
  sceneMode: SceneMode;
  muted: boolean;
  reducedMotion: boolean;
  userInteracted: boolean;

  // Room state
  roomFeedback: RoomActionFeedback | null;
  inspectedRoomObjects: string[];

  // Boot & CRT state
  retryCount: number;
  desktopUnlocked: boolean;
  taraOpened: boolean;

  // Windows & Navigation
  openWindow: AppWindowId | null;
  windowHistory: AppWindowId[];

  // Explored memories (stored as arrays for serializability/React cleanliness)
  visitedApps: AppWindowId[];
  viewedPhotoIds: string[];
  playedVoiceIds: string[];
  playedSongIds: string[];
  searchedQueriesCount: number;
  viewedTruthIds: string[];

  // Puzzles & Story gates
  discoveredSongClue: boolean;
  songPuzzleSolved: boolean;
  lastDayAccessAttempted: boolean;
  horrorTriggered: boolean;
  truthUnlocked: boolean;
  finalTapeCompleted: boolean;
  revelationCompleted: boolean;
  endingCompleted: boolean;

  // Weirdness events already fired
  weirdnessEventsFired: string[];
  activeToast: ToastNotice | null;
  ghostCursorActive: boolean;
  glitchPulseNonce: number;
  clockOverride: string | null;
  taraFolderLabelOverride: string | null;
}
