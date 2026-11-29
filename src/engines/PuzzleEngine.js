// ============================================================================
// Puzzle Validation & State Helpers
// ============================================================================

import { PUZZLES } from '../data/puzzleData.js';

export const PuzzleEngine = {
  checkTaraPassword(input) {
    const clean = String(input || '').trim().replace(/\s+/g, '');
    return clean === PUZZLES.tara_password.answer;
  },

  checkSongId(input) {
    const clean = String(input || '').trim().toLowerCase();
    return PUZZLES.song_id.acceptedAnswers.includes(clean);
  },

  checkFinalPhrase(input) {
    const clean = String(input || '').trim().toLowerCase();
    return PUZZLES.final_phrase.acceptedAnswers.includes(clean);
  },

  isTileOrderSolved(tiles) {
    return Array.isArray(tiles) && tiles.length === 9 && tiles.every((v, idx) => v === idx);
  }
};
