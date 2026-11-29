export interface CutsceneBeat {
  atMs: number;
  text: string;
}

export const BOOT_CUTSCENE_LINES: string[] = [
  "BIOS v2.14 — PENTIUM II 350MHz",
  "CHECKING MEMORY SECTORS... 64MB OK",
  "MOUNTING DRIVE C:\\ [ARCHIVE_1999]...",
  "SYSTEM STARTING...",
  "RECOVERING OLD FILES...",
  "PLEASE WAIT...",
];

export const HORROR_CUTSCENE_BEATS: CutsceneBeat[] = [
  { atMs: 0, text: "SYSTEM INPUT LOCKED..." },
  { atMs: 1200, text: "UNAUTHORIZED CURSOR MOVEMENT DETECTED" },
  { atMs: 2500, text: "TIMESTAMP ROLLBACK: 04 NOV 1999 — 04:11 AM" },
  { atMs: 4200, text: "ARCHIVE INTEGRITY WARNING: 1 HIDDEN DIRECTORY RESTORED" },
];

export const REVELATION_CUTSCENE_LINES: string[] = [
  "RECOVERY COMPLETE.",
  "",
  "2 USERS FOUND.",
  "1 USER REMAINING.",
  "",
  "SESSION TERMINATED.",
];

export const FINAL_TARA_LINES: string[] = [
  "TARA:",
  "Hey, Dhruv.",
  "Look up. :)",
  "No worries.",
];
