// ============================================================================
// Local Intelligent Chat Archive Engine (Arbitrary Input -> Historical Archive)
// ============================================================================

import { CHAT_ARCHIVES } from '../data/memoryDatabase.js';

const SYNONYM_MAP = {
  hungry: 'eat',
  starving: 'eat',
  food: 'eat',
  supper: 'dinner',
  tea: 'chai',
  maggi: 'noodles',
  sad: 'terrible',
  depressed: 'terrible',
  upset: 'terrible',
  bad: 'terrible',
  awful: 'terrible',
  exhausted: 'tired',
  lonely: 'miss',
  alone: 'miss',
  missing: 'miss',
  sky: 'stars',
  night: 'stars',
  constellation: 'stars',
  moon: 'stars',
  hello: 'hi',
  hey: 'hi',
  hii: 'hi',
  heyy: 'hi',
  yo: 'hi',
  song: 'music',
  sing: 'music',
  melody: 'music',
  track: 'music',
  pic: 'photo',
  picture: 'photo',
  image: 'photo',
  photo: 'photo',
  laugh: 'joke',
  funny: 'joke',
  haha: 'joke',
  lol: 'joke',
  lmao: 'joke',
  passed: 'gone',
  dead: 'gone',
  died: 'gone',
  death: 'gone',
  alive: 'there',
  listening: 'there',
  here: 'there',
  pin: 'password',
  passcode: 'password',
  code: 'password',
  unlock: 'password',
  creepy: 'weird',
  strange: 'weird',
  glitch: 'weird',
  haunted: 'weird',
  love: 'love',
  luv: 'love',
  adore: 'love',
  forgive: 'sorry',
  apology: 'sorry'
};

export class ChatEngine {
  constructor() {
    this.recentIds = [];
  }

  tokenize(rawInput) {
    const cleaned = String(rawInput || '')
      .toLowerCase()
      .replace(/[^\w\s?]/g, ' ')
      .trim();
    if (!cleaned) return [];
    const tokens = cleaned.split(/\s+/).filter(Boolean);
    const expanded = new Set();
    for (const t of tokens) {
      expanded.add(t);
      if (SYNONYM_MAP[t]) expanded.add(SYNONYM_MAP[t]);
      // Simple stem strip for -ing / -ed / plural s
      if (t.length > 4 && t.endsWith('ing')) expanded.add(t.slice(0, -3));
      if (t.length > 3 && t.endsWith('ed')) expanded.add(t.slice(0, -2));
      if (t.length > 3 && t.endsWith('s')) expanded.add(t.slice(0, -1));
    }
    return Array.from(expanded);
  }

  queryArchive(rawInput, stage, taraUnlocked) {
    const tokens = this.tokenize(rawInput);

    // Filter archives eligible for current stage (or stage 1 teasers if locked)
    const maxStage = taraUnlocked ? Math.max(stage, 2) : 1;
    const pool = CHAT_ARCHIVES.filter((entry) => entry.stageMin <= maxStage);

    // Score each entry
    let bestScore = 0;
    const scored = pool.map((entry) => {
      let score = 0;
      for (const kw of entry.keywords) {
        if (tokens.includes(kw)) score += 3;
        else if (tokens.some((tok) => tok.includes(kw) || kw.includes(tok))) score += 1.5;
      }
      // Small penalty if shown very recently so replies rotate naturally
      if (this.recentIds.includes(entry.id)) score -= 2.2;
      if (score > bestScore) bestScore = score;
      return { entry, score };
    });

    let chosen;
    if (bestScore >= 1.5) {
      const topMatches = scored.filter((s) => s.score >= bestScore - 0.5);
      chosen = topMatches[Math.floor(Math.random() * topMatches.length)].entry;
    } else {
      const fallbacks = pool.filter((e) => e.intent === 'fallback' || !this.recentIds.includes(e.id));
      const candidates = fallbacks.length ? fallbacks : pool;
      chosen = candidates[Math.floor(Math.random() * candidates.length)];
    }

    this.recentIds = [chosen.id, ...this.recentIds].slice(0, 6);

    // Clone lines & apply stage-aware archive distortion in Stage 3-6
    let dateLabel = chosen.date;
    let distorted = Boolean(chosen.distorted);
    let lines = chosen.lines.map((l) => ({ ...l }));

    if (stage >= 3 && stage <= 5 && Math.random() < 0.38) {
      distorted = true;
      dateLabel = stage >= 4 ? 'DATE MISSING // ARCHIVE FRAGMENT' : `${chosen.date} (desynced)`;
      if (lines.length >= 3 && stage >= 4) {
        lines.splice(2, 0, {
          who: 'SYSTEM',
          text: '[THIS CONVERSATION HAS ALREADY HAPPENED.]',
          missing: true
        });
      }
    }

    if (stage >= 6) {
      dateLabel = `MEMORY ARCHIVE • ${chosen.date}`;
    }

    return {
      archiveId: chosen.id,
      dateLabel,
      distorted,
      matched: bestScore >= 1.5,
      lines
    };
  }
}
