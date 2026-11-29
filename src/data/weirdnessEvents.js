// ============================================================================
// Controlled Weirdness Events Catalog (20+ Stage-Aware Surreal Events)
// ============================================================================

export const WEIRDNESS_EVENTS = [
  {
    id: 'ghost_whisper_flash',
    minStage: 4,
    maxStage: 5,
    cooldownMs: 45000,
    weight: 16,
    once: true,
    type: 'ghost_whisper',
    line: 'I NEVER LOGGED OUT.'
  },
  {
    id: 'feeling_notification',
    minStage: 1,
    maxStage: 6,
    cooldownMs: 35000,
    weight: 10,
    once: true,
    type: 'toast',
    title: 'System Emotion Monitor',
    message: 'Your computer is having feelings.'
  },
  {
    id: 'nostalgia_warning',
    minStage: 1,
    maxStage: 6,
    cooldownMs: 40000,
    weight: 10,
    once: true,
    type: 'toast',
    title: 'Memory Warning',
    message: 'Too much nostalgia detected (94% of conventional memory occupied).'
  },
  {
    id: 'future_clock',
    minStage: 1,
    maxStage: 6,
    cooldownMs: 25000,
    weight: 12,
    once: false,
    type: 'clock_glitch',
    glitchTexts: ['2026-11-29 20:00', 'OCT 14, 2031', '25:61 ??', '02:14 AM (AGAIN)']
  },
  {
    id: 'wallpaper_blink',
    minStage: 1,
    maxStage: 6,
    cooldownMs: 30000,
    weight: 11,
    once: false,
    type: 'wallpaper_blink'
  },
  {
    id: 'cursor_nudge',
    minStage: 1,
    maxStage: 6,
    cooldownMs: 28000,
    weight: 10,
    once: false,
    type: 'ghost_cursor'
  },
  {
    id: 'someone_remembering',
    minStage: 2,
    maxStage: 6,
    cooldownMs: 42000,
    weight: 10,
    once: true,
    type: 'toast',
    title: 'Network Presence',
    message: 'Someone is remembering you.'
  },
  {
    id: 'phantom_folder',
    minStage: 2,
    maxStage: 6,
    cooldownMs: 45000,
    weight: 9,
    once: false,
    type: 'phantom_folder'
  },
  {
    id: 'brief_last_recording',
    minStage: 3,
    maxStage: 5,
    cooldownMs: 45000,
    weight: 11,
    once: true,
    type: 'brief_last_recording'
  },
  {
    id: 'chat_already_happened',
    minStage: 2,
    maxStage: 6,
    cooldownMs: 36000,
    weight: 10,
    once: false,
    type: 'chat_banner_flash',
    message: 'THIS CONVERSATION HAS ALREADY HAPPENED.'
  },
  {
    id: 'file_rename_away',
    minStage: 3,
    maxStage: 6,
    cooldownMs: 50000,
    weight: 10,
    once: true,
    type: 'rename_grocery'
  },
  {
    id: 'backwards_music_bar',
    minStage: 3,
    maxStage: 5,
    cooldownMs: 30000,
    weight: 12,
    once: false,
    type: 'backwards_progress'
  },
  {
    id: 'photo_blink_swap',
    minStage: 3,
    maxStage: 6,
    cooldownMs: 26000,
    weight: 12,
    once: false,
    type: 'photo_blink'
  },
  {
    id: 'self_opening_window',
    minStage: 4,
    maxStage: 5,
    cooldownMs: 55000,
    weight: 9,
    once: true,
    type: 'self_open_photo'
  },
  {
    id: 'desktop_shuffle',
    minStage: 4,
    maxStage: 5,
    cooldownMs: 60000,
    weight: 9,
    once: true,
    type: 'shuffle_icons'
  },
  {
    id: 'repeat_did_you_eat',
    minStage: 4,
    maxStage: 5,
    cooldownMs: 55000,
    weight: 9,
    once: true,
    type: 'repeat_toast',
    title: 'AfterBooth Reminder',
    message: 'Did you eat today, Dhruv?'
  },
  {
    id: 'crt_tear_flicker',
    minStage: 3,
    maxStage: 6,
    cooldownMs: 22000,
    weight: 11,
    once: false,
    type: 'crt_tear'
  },
  {
    id: 'lying_integrity',
    minStage: 4,
    maxStage: 6,
    cooldownMs: 45000,
    weight: 8,
    once: true,
    type: 'toast',
    title: 'Disk Utility',
    message: 'Archive integrity: 100% (the computer may be lying to protect you).'
  }
];
