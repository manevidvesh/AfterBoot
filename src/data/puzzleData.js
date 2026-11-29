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

  photo_reconstruct: {
    id: 'photo_reconstruct',
    title: 'Reconstruct Missing Photograph',
    hint: 'Swap tiles to line up the crescent moon (top-left), Vega star (top-center), streetlamp (right), and the wooden park bench below.',
    gridSize: 3
  },

  final_phrase: {
    id: 'final_phrase',
    title: 'Unlock Encrypted Autumn Key',
    hint: 'What nickname did Tara give Dhruv for staring up at the sky? (Check rules_for_dhruv.txt or chat about stars.)',
    acceptedAnswers: ['astronomer', 'the astronomer']
  }
};
