// ============================================================================
// Puzzle Definitions, Clues, and Validation Logic
// ============================================================================

export const PUZZLES = {
  tara_password: {
    id: 'tara_password',
    title: 'Unlock TARA Folder',
    hint: 'Check the folder named NOTHING and dhruv_notes.txt. Four digits (DDMM) for the rainy August day with the yellow umbrella.',
    answer: '1408'
  },

  song_id: {
    id: 'song_id',
    title: 'Identify Corrupted Track',
    hint: 'Read ticket_stub_back.txt inside TARA/letters_and_notes, or ask Chat about your 2:14 AM song.',
    acceptedAnswers: ['paper lanterns', 'paperlanterns', 'lanterns', 'paper lantern'],
    options: [
      'Midnight Chai',
      'Paper Lanterns',
      'Broken Yellow Umbrella',
      'Bus Stop Static'
    ]
  },

  audio_order: {
    id: 'audio_order',
    title: 'Recover Forgotten Memory',
    hint: 'Arrange the 4 voice fragments in natural conversational order from start ("little light is on") to farewell ("Look up... Astronomer").'
  }
};
