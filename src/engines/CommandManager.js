// ============================================================================
// Command Manager & Objective Tracker (Room -> Desktop -> Horror -> Finale)
// ============================================================================

export const COMMAND_SEQUENCE = [
  // 2.5D Room Opening Sequence
  {
    id: 'cmd_turn_on_computer',
    number: 'COMMAND 01',
    text: "That thing hasn't been turned on in years. Try turning it on.",
    hint: 'Walk to the dusty computer on the study table (WASD / Arrow Keys / click) and press [E] to turn it on.',
    phase: 'room',
    weird: false
  },

  // Love Story & Nostalgic Desktop Exploration (Stages 1-3)
  {
    id: 'cmd_open_tara',
    number: 'COMMAND 02',
    text: 'Open the folder named TARA.',
    hint: 'Double-click the TARA folder on the desktop. If it asks for a PIN, check the NOTHING folder.',
    phase: 'desktop',
    weird: false
  },
  {
    id: 'cmd_read_notes',
    number: 'COMMAND 03',
    text: 'Look through the letters and notes.',
    hint: 'Open TARA → letters_and_notes and read a couple of old notes.',
    phase: 'desktop',
    weird: false
  },
  {
    id: 'cmd_open_chat',
    number: 'COMMAND 04',
    text: "Maybe there's something in the old chats.",
    hint: 'Open AfterBoot Chat and type anything to search saved conversations with Tara.',
    phase: 'desktop',
    weird: false
  },
  {
    id: 'cmd_check_music',
    number: 'COMMAND 05',
    text: 'Check the music folder.',
    hint: 'Open OUR_SONGS on the desktop (or inside TARA) and play a track.',
    phase: 'desktop',
    weird: false
  },
  {
    id: 'cmd_identify_song',
    number: 'COMMAND 06',
    text: 'Listen to the untitled recording.',
    hint: 'Play track 04 in Tape Player and identify its real title (clue: ticket_stub_back.txt).',
    phase: 'desktop',
    weird: false
  },

  // Evolving Unusual & Psychological Horror Commands (Stages 4-6)
  {
    id: 'cmd_open_forgotten',
    number: 'COMMAND 07',
    text: "Open the folder you just ignored. That file wasn't there before.",
    hint: 'A new folder named FORGOTTEN appeared on the desktop.',
    phase: 'desktop',
    weird: true
  },
  {
    id: 'cmd_look_photo_again',
    number: 'COMMAND 08',
    text: "Look at the photograph again. Dhruv, don't look away.",
    hint: 'Open corrupted_photo.puzzle inside FORGOTTEN (or check Photo Album) and piece the Observatory sky back together.',
    phase: 'desktop',
    weird: true
  },
  {
    id: 'cmd_unlock_final_key',
    number: 'COMMAND 09',
    text: "Don't close that window. Unlock the final memory key.",
    hint: "Open unlock_last_memory.key inside FORGOTTEN (check rules_for_dhruv.txt or AfterBoot Chat for Tara's nickname for you).",
    phase: 'desktop',
    weird: true
  },
  {
    id: 'cmd_open_last_memory',
    number: 'COMMAND 10',
    text: 'Open THE_LAST_MEMORY.',
    hint: 'Open THE_LAST_MEMORY on the desktop.',
    phase: 'desktop',
    weird: false
  },
  {
    id: 'cmd_read_reveal',
    number: 'COMMAND 11',
    text: 'Read what you left behind.',
    hint: 'Open calendar_entries.txt or after_october_log.txt inside THE_LAST_MEMORY.',
    phase: 'desktop',
    weird: false
  },
  {
    id: 'cmd_listen_final',
    number: 'COMMAND 12',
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
    if (this.state.stage >= 7 || this.state.endingReached) return null;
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
    if (this.state.booted) {
      completed.add('cmd_turn_on_computer');
    }
    if (this.state.completedPuzzles.includes('tara_password')) completed.add('cmd_open_tara');
    const taraNoteIds = ['doc_chai_recipe', 'doc_rules_for_dhruv', 'doc_concert_ticket_stub', 'doc_grocery_weird'];
    if (taraNoteIds.filter((id) => this.state.viewedMemories.includes(id)).length >= 2) {
      completed.add('cmd_read_notes');
    }
    if (this.state.chatHistory.some((c) => c.kind === 'query')) completed.add('cmd_open_chat');
    if (this.state.stage >= 3 || this.state.musicPlayedOnce) completed.add('cmd_check_music');
    if (this.state.completedPuzzles.includes('song_id')) completed.add('cmd_identify_song');
    if (this.state.stage >= 5 || this.state.forgottenOpened) completed.add('cmd_open_forgotten');
    if (this.state.completedPuzzles.includes('photo_reconstruct')) completed.add('cmd_look_photo_again');
    if (
      this.state.completedPuzzles.includes('final_phrase') &&
      this.state.completedPuzzles.includes('photo_reconstruct')
    ) {
      completed.add('cmd_unlock_final_key');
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
  }

  hide() {
    this.hudRoot.innerHTML = '';
  }

  render(glitchAnim = false) {
    if (this.state.stage >= 7 || this.state.endingReached) {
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

    const stepIndex = Math.min(this.state.commandStep || 0, COMMAND_SEQUENCE.length - 1);
    const stepNum = stepIndex + 1;
    const objNum = `OBJECTIVE ${String(stepNum).padStart(2, '0')}`;
    const displayText = this.glitchOverrideText || cmd.text;
    const isWeird = Boolean(cmd.weird || this.glitchOverrideText);

    this.hudRoot.innerHTML = `
      <aside class="command-hud ${isWeird ? 'weird' : ''} ${glitchAnim ? 'glitching' : ''}" aria-live="polite">
        <div class="command-hud-head">
          <span>${objNum}</span>
          <div style="display:flex; align-items:center; gap:8px;">
            <button type="button" class="command-hud-hint-btn" id="cmd-hint-toggle">${this.showHint ? 'Hide Hint' : '? Hint'}</button>
            <span>${stepNum} / ${COMMAND_SEQUENCE.length}</span>
          </div>
        </div>
        <div class="command-hud-text">${objNum}: ${displayText}</div>
        ${this.showHint ? `<div class="command-hud-hint">Hint: ${cmd.hint}</div>` : ''}
      </aside>
    `;

    const hintBtn = this.hudRoot.querySelector('#cmd-hint-toggle');
    if (hintBtn) {
      hintBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.showHint = !this.showHint;
        this.render();
      });
    }
  }
}
