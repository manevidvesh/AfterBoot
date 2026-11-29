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

  isAudioOrderSolved(orderIds) {
    const expected = ['frag_1', 'frag_2', 'frag_3', 'frag_4'];
    return Array.isArray(orderIds) && expected.every((id, idx) => orderIds[idx] === id);
  }
};
