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
    hint: 'Swap the 3x3 scrambled photo tiles back into order: starry sky at top, Observatory Hill treeline in middle, two figures looking up at bottom.',
    gridSize: 3
  },

  audio_order: {
    id: 'audio_order',
    title: 'Repair Fragmented Voice Note',
    hint: 'Listen to the 4 voice fragments and arrange them in natural conversational order from start ("red light blinking") to farewell ("Look up... Astronomer").'
  },

  final_phrase: {
    id: 'final_phrase',
    title: 'Unlock Encrypted Autumn Journal',
    hint: 'What nickname did Tara give Dhruv for staring up at the sky? (Check rules_for_dhruv.txt or chat about stars.)',
    acceptedAnswers: ['astronomer', 'the astronomer']
  }
};
