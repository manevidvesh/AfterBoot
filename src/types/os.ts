export type OsWindowId =
  | "browser"
  | "explorer"
  | "recycle_bin"
  | "notepad"
  | "chat"
  | "photos"
  | "music"
  | "forgotten_key"
  | "tara_reveal";

export interface OsWindowState {
  id: OsWindowId;
  title: string;
  isOpen: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  zIndex: number;
  x: number;
  y: number;
}

export interface DiscoveryState {
  taraUnlocked: boolean;
  songIdSolved: boolean;
  photoTileSolved: boolean;
  audioOrderSolved: boolean;
  phraseSolved: boolean;
  browserHistoryChecked: boolean;
  recycleBinRestored: boolean;
  routeRecovered: boolean;
}

export interface ErrorDialogState {
  title: string;
  message: string;
}
