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

    // Room-specific subtle environmental changes when inside the bedroom
    if (this.state.inRoom && this.roomHooks) {
      if (stage >= 4 && Math.random() < 0.35) {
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
