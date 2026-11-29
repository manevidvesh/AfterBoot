// ============================================================================
// Command Manager & Objective Tracker (Room -> Desktop -> Horror -> Finale)
// ============================================================================

export const COMMAND_SEQUENCE = [
  // 2.5D Room Opening Sequence
  {
    id: 'cmd_look_around',
    number: 'COMMAND 01',
    text: 'Look around.',
    hint: 'Use WASD / Arrow Keys (or click/tap) to walk around your room and inspect something nearby [E].',
    phase: 'room',
    weird: false
  },
  {
    id: 'cmd_walk_table',
    number: 'COMMAND 02',
    text: 'Walk towards the study table.',
    hint: 'Head toward the desk in the back center of the room.',
    phase: 'room',
    weird: false
  },
  {
    id: 'cmd_inspect_table',
    number: 'COMMAND 03',
    text: 'Something is on the table. Take a closer look.',
    hint: 'Press [E] or click the interaction prompt while standing by the study table.',
    phase: 'room',
    weird: false
  },
  {
    id: 'cmd_turn_on_computer',
    number: 'COMMAND 04',
    text: "That thing hasn't been turned on in years. Try turning it on.",
    hint: 'Interact with the dusty computer on the study table to press its power button.',
    phase: 'room',
    weird: false
  },
  {
    id: 'cmd_wait_boot',
    number: 'COMMAND 05',
    text: 'Wait for it to start.',
    hint: 'Hold still for a moment as the old monitor warms up...',
    phase: 'transition',
    weird: false
  },

  // Love Story & Nostalgic Desktop Exploration (Stages 1-3)
  {
    id: 'cmd_open_tara',
    number: 'COMMAND 06',
    text: 'Open the folder named TARA.',
    hint: 'Double-click the TARA folder on the desktop. If it asks for a PIN, check the NOTHING folder.',
    phase: 'desktop',
    weird: false
  },
  {
    id: 'cmd_view_photos',
    number: 'COMMAND 07',
    text: 'Look through the photographs.',
    hint: 'Open TARA → photos (or Photo Album) and look at a couple of old snapshots.',
    phase: 'desktop',
    weird: false
  },
  {
    id: 'cmd_open_chat',
    number: 'COMMAND 08',
    text: "Maybe there's something in the old chats.",
    hint: 'Open Keepsake Chat and type anything to search saved conversations with Tara.',
    phase: 'desktop',
    weird: false
  },
  {
    id: 'cmd_check_music',
    number: 'COMMAND 09',
    text: 'Check the music folder.',
    hint: 'Open OUR_SONGS on the desktop (or inside TARA) and play a track.',
    phase: 'desktop',
    weird: false
  },
  {
    id: 'cmd_identify_song',
    number: 'COMMAND 10',
    text: 'Listen to the untitled recording.',
    hint: 'Play track 04 in Tape Player and identify its real title (clue: ticket_stub_back.txt).',
    phase: 'desktop',
    weird: false
  },

  // Evolving Unusual & Psychological Horror Commands (Stages 4-6)
  {
    id: 'cmd_open_forgotten',
    number: 'COMMAND 11',
    text: 'Open the folder you just ignored. That file wasn\'t there before.',
    hint: 'A new folder named FORGOTTEN appeared on the desktop.',
    phase: 'desktop',
    weird: true
  },
  {
    id: 'cmd_look_photo_again',
    number: 'COMMAND 12',
    text: 'Look at the photograph again. Dhruv, don\'t look away.',
    hint: 'Open corrupted_photo.puzzle inside FORGOTTEN (or check Photo Album) and piece the Observatory sky back together.',
    phase: 'desktop',
    weird: true
  },
  {
    id: 'cmd_repair_fragments',
    number: 'COMMAND 13',
    text: "Don't close that window. Put everything back in order.",
    hint: 'Finish repairing broken_tape.puzzle and unlock_last_memory.key inside FORGOTTEN.',
    phase: 'desktop',
    weird: true
  },
  {
    id: 'cmd_open_last_memory',
    number: 'COMMAND 14',
    text: 'Open THE_LAST_MEMORY.',
    hint: 'Open THE_LAST_MEMORY on the desktop.',
    phase: 'desktop',
    weird: false
  },
  {
    id: 'cmd_read_reveal',
    number: 'COMMAND 15',
    text: 'Read what you left behind.',
    hint: 'Open calendar_entries.txt or after_october_log.txt inside THE_LAST_MEMORY.',
    phase: 'desktop',
    weird: false
  },
  {
    id: 'cmd_listen_final',
    number: 'COMMAND 16',
    text: 'Listen to TARA_LAST_RECORDING.wav.',
    hint: 'Open TARA_LAST_RECORDING.wav inside THE_LAST_MEMORY.',
    phase: 'desktop',
    weird: false
  }
];

export class CommandManager {
  constructor(hudRoot, state, onSave) {
    this.hudRoot = hudRoot;
    this.state = state;
    this.onSave = onSave;
    this.stuckTimer = null;
    this.showHint = false;
    this.glitchOverrideText = null;
    this.welcomeActive = false;
    this._resetStuckTimer();
  }

  showSystemWelcomeThenObjective() {
    this.welcomeActive = true;
    this.render();
    window.setTimeout(() => {
      this.welcomeActive = false;
      this.render();
    }, 2400);
  }

  getCurrentCommand() {
    if (this.state.stage >= 7) return null;
    const idx = Math.min(this.state.commandStep || 0, COMMAND_SEQUENCE.length - 1);
    return COMMAND_SEQUENCE[idx];
  }

  completeCommand(cmdId) {
    const current = this.getCurrentCommand();
    if (!current) return false;
    if (!this.state.completedCommands.includes(cmdId)) {
      this.state.completedCommands.push(cmdId);
    }

    // Advance sequentially past any already-completed commands
    let step = this.state.commandStep || 0;
    while (
      step < COMMAND_SEQUENCE.length - 1 &&
      this.state.completedCommands.includes(COMMAND_SEQUENCE[step].id)
    ) {
      step += 1;
    }

    const changed = step !== this.state.commandStep;
    this.state.commandStep = step;
    if (changed) {
      this.showHint = false;
      this._resetStuckTimer();
      this.onSave();
    }
    this.render();
    return changed;
  }

  syncWithStoryState() {
    // Keep command tracker faithful if player completes objectives out of order
    const completed = new Set(this.state.completedCommands);
    if (this.state.roomExplored) completed.add('cmd_look_around');
    if (this.state.roomTableReached) completed.add('cmd_walk_table');
    if (this.state.roomComputerInspected) completed.add('cmd_inspect_table');
    if (this.state.booted) {
      completed.add('cmd_turn_on_computer');
      completed.add('cmd_wait_boot');
    }
    if (this.state.completedPuzzles.includes('tara_password')) completed.add('cmd_open_tara');
    if (this.state.viewedMemories.filter((m) => m.startsWith('photo_')).length >= 2) {
      completed.add('cmd_view_photos');
    }
    if (this.state.chatHistory.some((c) => c.kind === 'query')) completed.add('cmd_open_chat');
    if (this.state.stage >= 3 || this.state.musicPlayedOnce) completed.add('cmd_check_music');
    if (this.state.completedPuzzles.includes('song_id')) completed.add('cmd_identify_song');
    if (this.state.stage >= 5 || this.state.forgottenOpened) completed.add('cmd_open_forgotten');
    if (this.state.completedPuzzles.includes('photo_reconstruct')) completed.add('cmd_look_photo_again');
    if (
      this.state.completedPuzzles.includes('audio_order') &&
      this.state.completedPuzzles.includes('final_phrase') &&
      this.state.completedPuzzles.includes('photo_reconstruct')
    ) {
      completed.add('cmd_repair_fragments');
    }
    if (this.state.lastMemoryOpened) completed.add('cmd_open_last_memory');
    if (
      this.state.viewedMemories.includes('doc_calendar_entries') ||
      this.state.viewedMemories.includes('doc_unfinished_chat_export')
    ) {
      completed.add('cmd_read_reveal');
    }

    this.state.completedCommands = Array.from(completed);
    let step = 0;
    while (
      step < COMMAND_SEQUENCE.length - 1 &&
      this.state.completedCommands.includes(COMMAND_SEQUENCE[step].id)
    ) {
      step += 1;
    }
    if (step !== this.state.commandStep) {
      this.state.commandStep = step;
      this.showHint = false;
      this._resetStuckTimer();
      this.onSave();
    }
    this.render();
  }

  flashWeirdText(tempText, duration = 2100) {
    if (this.state.stage >= 7) return;
    this.glitchOverrideText = tempText;
    this.render(true);
    window.setTimeout(() => {
      this.glitchOverrideText = null;
      this.render(false);
    }, duration);
  }

  _resetStuckTimer() {
    if (this.stuckTimer) clearTimeout(this.stuckTimer);
    this.stuckTimer = window.setTimeout(() => {
      this.showHint = true;
      this.render();
    }, 18000);
  }

  hide() {
    this.hudRoot.innerHTML = '';
  }

  render(glitchAnim = false) {
    if (this.state.stage >= 7) {
      this.hide();
      return;
    }
    const cmd = this.getCurrentCommand();
    if (!cmd) {
      this.hide();
      return;
    }

    if (this.welcomeActive) {
      this.hudRoot.innerHTML = `
        <aside class="command-hud" aria-live="polite">
          <div class="command-hud-head">
            <span>SYSTEM</span>
            <span>MEM_SECTOR 01</span>
          </div>
          <div class="command-hud-text">Welcome back, Dhruv.</div>
        </aside>
      `;
      return;
    }

    const objNum = cmd.number.replace('COMMAND', 'OBJECTIVE');
    const displayText = this.glitchOverrideText || cmd.text;
    const isWeird = Boolean(cmd.weird || this.glitchOverrideText);

    this.hudRoot.innerHTML = `
      <aside class="command-hud ${isWeird ? 'weird' : ''} ${glitchAnim ? 'glitching' : ''}" aria-live="polite">
        <div class="command-hud-head">
          <span>${objNum}</span>
          <span>${this.state.completedCommands.length} / ${COMMAND_SEQUENCE.length}</span>
        </div>
        <div class="command-hud-text">${objNum}: ${displayText}</div>
        ${this.showHint ? `<div class="command-hud-hint">Hint: ${cmd.hint}</div>` : ''}
      </aside>
    `;
  }
}
