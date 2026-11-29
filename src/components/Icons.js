// ============================================================================
// Retro Early-2000s SVG Icon Library
// ============================================================================

export function renderIconSvg(name, size = 36) {
  const s = size;
  const map = {
    folder: `<svg width="${s}" height="${s}" viewBox="0 0 32 32">
      <path d="M3 7h10l2 3h14v15H3z" fill="#f0c96d" stroke="#5e451e" stroke-width="1.5"/>
      <path d="M3 10h26v15H3z" fill="#f7da88" stroke="#5e451e" stroke-width="1.5"/>
    </svg>`,
    folder_heart: `<svg width="${s}" height="${s}" viewBox="0 0 32 32">
      <path d="M3 7h10l2 3h14v15H3z" fill="#e89ca6" stroke="#5e2a34" stroke-width="1.5"/>
      <path d="M3 10h26v15H3z" fill="#f5b8c0" stroke="#5e2a34" stroke-width="1.5"/>
      <path d="M16 21l-4.2-4a2.8 2.8 0 014-4l.2.2.2-.2a2.8 2.8 0 014 4L16 21z" fill="#b83248"/>
    </svg>`,
    folder_lock: `<svg width="${s}" height="${s}" viewBox="0 0 32 32">
      <path d="M3 7h10l2 3h14v15H3z" fill="#d99a9f" stroke="#4f262c" stroke-width="1.5"/>
      <path d="M3 10h26v15H3z" fill="#e8b5b9" stroke="#4f262c" stroke-width="1.5"/>
      <rect x="12" y="15" width="8" height="7" fill="#5e451e" stroke="#2a1f0e" stroke-width="1"/>
      <path d="M13.5 15v-2a2.5 2.5 0 015 0v2" fill="none" stroke="#2a1f0e" stroke-width="1.5"/>
    </svg>`,
    folder_music: `<svg width="${s}" height="${s}" viewBox="0 0 32 32">
      <path d="M3 7h10l2 3h14v15H3z" fill="#7ba2c9" stroke="#263d54" stroke-width="1.5"/>
      <path d="M3 10h26v15H3z" fill="#9bc0e3" stroke="#263d54" stroke-width="1.5"/>
      <circle cx="13" cy="20" r="2.2" fill="#23374d"/>
      <circle cx="20" cy="19" r="2.2" fill="#23374d"/>
      <path d="M15 20v-6l7-1.5V19" fill="none" stroke="#23374d" stroke-width="1.8"/>
    </svg>`,
    folder_warn: `<svg width="${s}" height="${s}" viewBox="0 0 32 32">
      <path d="M3 7h10l2 3h14v15H3z" fill="#9ea3b0" stroke="#2c303a" stroke-width="1.5"/>
      <path d="M3 10h26v15H3z" fill="#bcc2cf" stroke="#2c303a" stroke-width="1.5"/>
      <text x="16" y="21" text-anchor="middle" font-size="11" font-weight="bold" fill="#8f2434">!</text>
    </svg>`,
    folder_star: `<svg width="${s}" height="${s}" viewBox="0 0 32 32">
      <path d="M3 7h10l2 3h14v15H3z" fill="#32466e" stroke="#111a2e" stroke-width="1.5"/>
      <path d="M3 10h26v15H3z" fill="#466094" stroke="#111a2e" stroke-width="1.5"/>
      <polygon points="16,12 17.5,15.5 21,16 18.3,18.2 19,22 16,20 13,22 13.7,18.2 11,16 14.5,15.5" fill="#f6e292"/>
    </svg>`,
    trash: `<svg width="${s}" height="${s}" viewBox="0 0 32 32">
      <rect x="8" y="9" width="16" height="18" rx="1" fill="#c7ccd4" stroke="#3c424d" stroke-width="1.5"/>
      <path d="M6 9h20M12 6h8" stroke="#3c424d" stroke-width="2"/>
      <path d="M12 13v10M16 13v10M20 13v10" stroke="#6d7687" stroke-width="1.5"/>
    </svg>`,
    note: `<svg width="${s}" height="${s}" viewBox="0 0 32 32">
      <path d="M7 4h13l5 5v19H7z" fill="#fffaf0" stroke="#4c4138" stroke-width="1.5"/>
      <path d="M20 4v5h5" fill="#e6dcc8" stroke="#4c4138" stroke-width="1.2"/>
      <path d="M10 13h12M10 17h12M10 21h8" stroke="#7d7268" stroke-width="1.5"/>
    </svg>`,
    chat: `<svg width="${s}" height="${s}" viewBox="0 0 32 32">
      <rect x="4" y="6" width="24" height="17" rx="2" fill="#f7e6a8" stroke="#4c4138" stroke-width="1.5"/>
      <path d="M9 23l-2 5 6-5z" fill="#f7e6a8" stroke="#4c4138" stroke-width="1.5"/>
      <circle cx="11" cy="14.5" r="1.5" fill="#4c4138"/>
      <circle cx="16" cy="14.5" r="1.5" fill="#4c4138"/>
      <circle cx="21" cy="14.5" r="1.5" fill="#4c4138"/>
    </svg>`,
    music: `<svg width="${s}" height="${s}" viewBox="0 0 32 32">
      <rect x="5" y="5" width="22" height="22" rx="2" fill="#2c3e59" stroke="#131c29" stroke-width="1.5"/>
      <circle cx="12.5" cy="20" r="2.6" fill="#f2b8c0"/>
      <circle cx="20.5" cy="18.5" r="2.6" fill="#f2b8c0"/>
      <path d="M15 20V11l8-2v9.5" fill="none" stroke="#f2b8c0" stroke-width="2"/>
    </svg>`,
    photo: `<svg width="${s}" height="${s}" viewBox="0 0 32 32">
      <rect x="4" y="6" width="24" height="20" fill="#fffaf0" stroke="#4c4138" stroke-width="1.5"/>
      <rect x="7" y="9" width="18" height="12" fill="#8bb4d9"/>
      <path d="M7 18l5-4 4 3 4-4 5 5v3H7z" fill="#5e8767"/>
      <circle cx="11.5" cy="12" r="2" fill="#fce48d"/>
    </svg>`,
    audio: `<svg width="${s}" height="${s}" viewBox="0 0 32 32">
      <rect x="6" y="4" width="20" height="24" fill="#eef4fa" stroke="#364c63" stroke-width="1.5"/>
      <path d="M11 16v-3m3 5v-7m3 9v-11m3 7v-3" stroke="#52749c" stroke-width="2" stroke-linecap="round"/>
    </svg>`,
    audio_weird: `<svg width="${s}" height="${s}" viewBox="0 0 32 32">
      <rect x="6" y="4" width="20" height="24" fill="#f0dce0" stroke="#6e2230" stroke-width="1.5"/>
      <path d="M11 16v-5m3 7v-9m3 6v-4m3 9v-8" stroke="#9c3d49" stroke-width="2" stroke-linecap="round"/>
    </svg>`,
    audio_star: `<svg width="${s}" height="${s}" viewBox="0 0 32 32">
      <rect x="6" y="4" width="20" height="24" fill="#21304f" stroke="#9eb4db" stroke-width="1.5"/>
      <polygon points="16,9 17.5,13.5 22,14 18.6,16.8 19.6,21.5 16,19 12.4,21.5 13.4,16.8 10,14 14.5,13.5" fill="#f6e292"/>
    </svg>`,
    key: `<svg width="${s}" height="${s}" viewBox="0 0 32 32">
      <circle cx="11" cy="16" r="5" fill="#f3c882" stroke="#5c421a" stroke-width="1.5"/>
      <path d="M16 16h11v4m-4-4v3" fill="none" stroke="#5c421a" stroke-width="2"/>
    </svg>`,
    hint: `<svg width="${s}" height="${s}" viewBox="0 0 32 32">
      <rect x="5" y="5" width="22" height="22" rx="3" fill="#f6e2a5" stroke="#5e4c1e" stroke-width="1.5"/>
      <text x="16" y="21" text-anchor="middle" font-size="14" font-weight="bold" fill="#5e4c1e">?</text>
    </svg>`,
    folder_games: `<svg width="${s}" height="${s}" viewBox="0 0 32 32">
      <path d="M3 7h10l2 3h14v15H3z" fill="#89b896" stroke="#23472d" stroke-width="1.5"/>
      <path d="M3 10h26v15H3z" fill="#a7d4b3" stroke="#23472d" stroke-width="1.5"/>
      <rect x="10" y="14" width="12" height="7" rx="2" fill="#23472d"/>
      <circle cx="14" cy="17.5" r="1.1" fill="#f6e292"/>
      <circle cx="18.5" cy="17.5" r="1.1" fill="#f2b8c0"/>
    </svg>`,
    game_mine: `<svg width="${s}" height="${s}" viewBox="0 0 32 32">
      <rect x="5" y="5" width="22" height="22" rx="2" fill="#d0d5dd" stroke="#3c424d" stroke-width="1.5"/>
      <circle cx="16" cy="16" r="5" fill="#22252b"/>
      <path d="M16 8v16M8 16h16M11 11l10 10M21 11l-10 10" stroke="#22252b" stroke-width="1.8"/>
      <circle cx="14.3" cy="14.3" r="1.4" fill="#ffffff"/>
    </svg>`,
    game_snake: `<svg width="${s}" height="${s}" viewBox="0 0 32 32">
      <rect x="5" y="5" width="22" height="22" rx="2" fill="#102116" stroke="#2c593c" stroke-width="1.5"/>
      <path d="M9 20h7v-6h6v-4" fill="none" stroke="#6ee093" stroke-width="3.2" stroke-linecap="square"/>
      <rect x="20" y="19" width="3.5" height="3.5" fill="#f28b96"/>
    </svg>`,
    game_breakout: `<svg width="${s}" height="${s}" viewBox="0 0 32 32">
      <rect x="5" y="5" width="22" height="22" rx="2" fill="#121a2d" stroke="#2f4269" stroke-width="1.5"/>
      <rect x="8" y="8" width="5" height="3" fill="#eb7c86"/>
      <rect x="14" y="8" width="5" height="3" fill="#f2b86d"/>
      <rect x="20" y="8" width="5" height="3" fill="#8ab4e8"/>
      <circle cx="16" cy="17" r="2" fill="#f6e292"/>
      <rect x="11" y="23" width="10" height="2.6" fill="#f3ede0"/>
    </svg>`
  };
  return map[name] || map.note;
}
