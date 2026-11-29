// ============================================================================
// Environment Events (Stage-Dependent Room & Command Weirdness)
// ============================================================================

const WEIRD_COMMAND_WHISPERS = [
  'You have already done this.',
  'Why are you opening this again?',
  "Dhruv, don't look away.",
  'Check the clock.',
  'Are you sure this is your room?'
];

export class EnvironmentEvents {
  constructor(state, commandManager, roomHooks) {
    this.state = state;
    this.commandManager = commandManager;
    this.roomHooks = roomHooks;
    this.timerId = null;
    this.photoBlinkActive = false;
  }

  start() {
    if (this.timerId) return;
    this.timerId = window.setInterval(() => this.tick(), 11500);
  }

  stop() {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  tick() {
    const stage = this.state.stage;
    if (stage >= 7) return;

    // Subtle command wording flicker from Stage 2 upward (stronger in Stage 4-5)
    const cmdChance = stage <= 2 ? 0.16 : stage <= 3 ? 0.28 : stage <= 5 ? 0.55 : 0.12;
    if (this.state.booted && Math.random() < cmdChance) {
      const whisper = WEIRD_COMMAND_WHISPERS[Math.floor(Math.random() * WEIRD_COMMAND_WHISPERS.length)];
      this.commandManager.flashWeirdText(whisper, 2000);
    }

    // Room-specific subtle anomalies when player is inside the 2.5D room
    if (this.state.inRoom && this.roomHooks) {
      if (Math.random() < 0.45) {
        this.photoBlinkActive = true;
        this.roomHooks.onPhotoBlink(true);
        window.setTimeout(() => {
          this.photoBlinkActive = false;
          this.roomHooks.onPhotoBlink(false);
        }, 700);
      }

      if (stage >= 4 && !this.state.chairDisplaced) {
        this.state.chairDisplaced = true;
        this.roomHooks.onChairDisplaced(true);
      }
    }
  }
}
