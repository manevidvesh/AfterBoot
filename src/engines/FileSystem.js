// ============================================================================
// Virtual File System (Folders, Documents, Apps, Dynamic Weird Mutations)
// ============================================================================

export function buildFileSystemTree(state, weirdFlags = {}) {
  const taraUnlocked = state.unlockedFolders.includes('tara') || state.stage >= 2;
  const forgottenVisible = state.stage >= 4 || state.unlockedFolders.includes('forgotten');
  const lastMemoryVisible = state.stage >= 6 || state.unlockedFolders.includes('last_memory');
  const trashEchoVisible =
    state.completedPuzzles.includes('song_id') &&
    state.stage >= 4 &&
    state.stage < 6 &&
    !state.trashEchoViewed;

  const nodes = {
    desktop: {
      id: 'desktop',
      name: 'Desktop',
      parent: null,
      children: [
        'tara',
        'our_songs',
        'nothing',
        'do_not_open',
        'notes_outer',
        'trash',
        'games',
        'doc_dhruv_notes',
        'app_chat',
        'app_music',
        'app_photos',
        'app_timeline',
        ...(forgottenVisible ? ['forgotten'] : []),
        ...(lastMemoryVisible ? ['last_memory'] : []),
        ...(weirdFlags.phantomFolderVisible ? ['phantom_remember'] : [])
      ]
    },

    // Desktop Apps & Files
    doc_dhruv_notes: {
      id: 'doc_dhruv_notes',
      name: 'dhruv_notes.txt',
      kind: 'doc',
      docId: 'dhruv_notes',
      icon: 'note'
    },
    app_chat: {
      id: 'app_chat',
      name: 'AfterBoot Chat',
      kind: 'app',
      appId: 'chat',
      icon: 'chat'
    },
    app_music: {
      id: 'app_music',
      name: 'Tape Player',
      kind: 'app',
      appId: 'music',
      icon: 'music'
    },
    app_photos: {
      id: 'app_photos',
      name: 'Photo Album',
      kind: 'app',
      appId: 'photos',
      icon: 'photo'
    },
    app_timeline: {
      id: 'app_timeline',
      name: 'Memory Log',
      kind: 'app',
      appId: 'timeline',
      icon: 'hint'
    },

    // TARA Folder
    tara: {
      id: 'tara',
      name: 'TARA',
      kind: 'folder',
      parent: 'desktop',
      locked: !taraUnlocked,
      lockPuzzle: 'tara_password',
      icon: taraUnlocked ? 'folder_heart' : 'folder_lock',
      children: ['tara_notes', 'tara_photos', 'our_songs']
    },

    tara_notes: {
      id: 'tara_notes',
      name: 'letters_and_notes',
      kind: 'folder',
      parent: 'tara',
      icon: 'folder',
      children: [
        'doc_chai_recipe',
        'doc_rules_for_dhruv',
        'doc_ticket_stub',
        'doc_grocery_weird'
      ]
    },
    doc_chai_recipe: { id: 'doc_chai_recipe', name: 'tara_chai_rules.txt', kind: 'doc', docId: 'chai_recipe', icon: 'note' },
    doc_rules_for_dhruv: { id: 'doc_rules_for_dhruv', name: 'rules_for_dhruv.txt', kind: 'doc', docId: 'rules_for_dhruv', icon: 'note' },
    doc_ticket_stub: { id: 'doc_ticket_stub', name: 'ticket_stub_back.txt', kind: 'doc', docId: 'concert_ticket_stub', icon: 'note' },
    doc_grocery_weird: {
      id: 'doc_grocery_weird',
      name: state.renamedGroceryFile ? 'you_promised_to_eat.txt' : 'grocery_list.txt',
      kind: 'doc',
      docId: 'grocery_weird',
      icon: 'note'
    },

    tara_photos: {
      id: 'tara_photos',
      name: 'photos',
      kind: 'folder',
      parent: 'tara',
      icon: 'folder',
      children: ['pic_umbrella', 'pic_rooftop', 'pic_noodles', 'pic_laugh']
    },
    pic_umbrella: { id: 'pic_umbrella', name: 'yellow_umbrella.pic', kind: 'photo', photoId: 'yellow_umbrella', icon: 'photo' },
    pic_rooftop: { id: 'pic_rooftop', name: 'rooftop_tea.pic', kind: 'photo', photoId: 'rooftop_tea', icon: 'photo' },
    pic_noodles: { id: 'pic_noodles', name: '2am_noodles.pic', kind: 'photo', photoId: 'noodles_2am', icon: 'photo' },
    pic_laugh: { id: 'pic_laugh', name: 'blurry_laugh.pic', kind: 'photo', photoId: 'blurry_laugh', icon: 'photo' },

    // OUR_SONGS Folder
    our_songs: {
      id: 'our_songs',
      name: 'OUR_SONGS',
      kind: 'folder',
      parent: 'desktop',
      icon: 'folder_music',
      children: [
        'trk_paper',
        'trk_rain',
        'trk_voice',
        'trk_corrupted',
        ...(state.completedPuzzles.includes('song_id') ? ['trk_hilltop'] : []),
        'pic_bench_in_music',
        ...(weirdFlags.briefLastRecording ? ['trk_ghost_last'] : [])
      ]
    },
    trk_paper: { id: 'trk_paper', name: '01_paper_lanterns_demo.wav', kind: 'audio', trackId: 'paper_lanterns', icon: 'audio' },
    trk_rain: { id: 'trk_rain', name: '02_rain_on_tin_roof.wav', kind: 'audio', trackId: 'rain_on_tin_roof', icon: 'audio' },
    trk_voice: { id: 'trk_voice', name: '03_tara_voice_note_tea.wav', kind: 'audio', trackId: 'voice_note_tea', icon: 'audio' },
    trk_corrupted: {
      id: 'trk_corrupted',
      name: state.completedPuzzles.includes('song_id') ? '04_paper_lanterns_hum.wav' : '04_CORRUPTED_FILE_04.wav',
      kind: 'audio',
      trackId: 'corrupted_track',
      icon: 'audio'
    },
    trk_hilltop: { id: 'trk_hilltop', name: '05_observatory_hill_wind.wav', kind: 'audio', trackId: 'hilltop_wind', icon: 'audio' },
    pic_bench_in_music: { id: 'pic_bench_in_music', name: 'bench_at_dusk.pic', kind: 'photo', photoId: 'bench_at_dusk', icon: 'photo' },
    trk_ghost_last: { id: 'trk_ghost_last', name: 'TARA_LAST_RECORDING.wav', kind: 'ghost_audio', icon: 'audio_weird' },

    // Weird Core Folders (Stage 1+)
    nothing: {
      id: 'nothing',
      name: 'NOTHING',
      kind: 'folder',
      parent: 'desktop',
      icon: 'folder',
      children: ['doc_sticky_tara']
    },
    doc_sticky_tara: { id: 'doc_sticky_tara', name: 'small_clue.txt', kind: 'doc', docId: 'sticky_from_tara', icon: 'note' },

    do_not_open: {
      id: 'do_not_open',
      name: 'DO_NOT_OPEN',
      kind: 'folder',
      parent: 'desktop',
      icon: 'folder_warn',
      emptyMessage: 'This folder is completely empty. (Status bar says: "I told you not to open it.")',
      children: []
    },

    // Folder inside a folder with the EXACT same name
    notes_outer: {
      id: 'notes_outer',
      name: 'Notes',
      kind: 'folder',
      parent: 'desktop',
      icon: 'folder',
      children: ['notes_inner']
    },
    notes_inner: {
      id: 'notes_inner',
      name: 'Notes',
      kind: 'folder',
      parent: 'notes_outer',
      icon: 'folder',
      children: ['doc_recursive']
    },
    doc_recursive: { id: 'doc_recursive', name: 'stop_digging.txt', kind: 'doc', docId: 'recursive_note', icon: 'note' },

    trash: {
      id: 'trash',
      name: 'Recycle Bin',
      kind: 'folder',
      parent: 'desktop',
      icon: 'trash',
      children: ['doc_unsent', ...(trashEchoVisible ? ['doc_recycle_echo'] : [])]
    },
    doc_unsent: { id: 'doc_unsent', name: 'unsent_apology.txt', kind: 'doc', docId: 'unsent_draft', icon: 'note' },
    doc_recycle_echo: { id: 'doc_recycle_echo', name: 'unsent_echo.tmp', kind: 'doc', docId: 'recycle_echo_doc', icon: 'note' },

    // Internet Classic Games Folder
    games: {
      id: 'games',
      name: 'Games',
      kind: 'folder',
      parent: 'desktop',
      icon: 'folder_games',
      children: ['game_minesweeper', 'game_snake', 'game_breakout']
    },
    game_minesweeper: { id: 'game_minesweeper', name: 'minesweeper.exe', kind: 'game', gameId: 'minesweeper', icon: 'game_mine' },
    game_snake: { id: 'game_snake', name: 'snake.exe', kind: 'game', gameId: 'snake', icon: 'game_snake' },
    game_breakout: { id: 'game_breakout', name: 'brick_breaker.exe', kind: 'game', gameId: 'breakout', icon: 'game_breakout' },

    // Phantom Folder
    phantom_remember: {
      id: 'phantom_remember',
      name: 'REMEMBER_ME',
      kind: 'folder',
      parent: 'desktop',
      icon: 'folder_warn',
      phantom: true,
      emptyMessage: 'It vanished right as you blinked.',
      children: []
    },

    // Stage 4/5 Hidden Folder: FORGOTTEN
    forgotten: {
      id: 'forgotten',
      name: 'FORGOTTEN',
      kind: 'folder',
      parent: 'desktop',
      icon: 'folder_warn',
      children: ['puz_photo_tile', 'puz_final_phrase']
    },
    puz_photo_tile: {
      id: 'puz_photo_tile',
      name: state.completedPuzzles.includes('photo_reconstruct') ? 'observatory_night.pic' : 'corrupted_photo.puzzle',
      kind: state.completedPuzzles.includes('photo_reconstruct') ? 'photo' : 'puzzle_photo',
      photoId: 'observatory_night',
      icon: 'photo'
    },
    puz_final_phrase: {
      id: 'puz_final_phrase',
      name: 'unlock_last_memory.key',
      kind: 'puzzle_phrase',
      icon: 'key'
    },

    // Stage 6 Reveal Folder: THE_LAST_MEMORY
    last_memory: {
      id: 'last_memory',
      name: 'THE_LAST_MEMORY',
      kind: 'folder',
      parent: 'desktop',
      icon: 'folder_star',
      children: ['doc_calendar', 'doc_after_october', 'pic_empty_bench', 'trk_last_recording']
    },
    doc_calendar: { id: 'doc_calendar', name: 'calendar_entries.txt', kind: 'doc', docId: 'calendar_entries', icon: 'note' },
    doc_after_october: { id: 'doc_after_october', name: 'after_october_log.txt', kind: 'doc', docId: 'unfinished_chat_export', icon: 'note' },
    pic_empty_bench: { id: 'pic_empty_bench', name: 'bench_final.pic', kind: 'photo', photoId: 'empty_bench', icon: 'photo' },
    trk_last_recording: { id: 'trk_last_recording', name: 'TARA_LAST_RECORDING.wav', kind: 'final_recording', icon: 'audio_star' }
  };

  return nodes;
}
