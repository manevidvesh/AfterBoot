// ============================================================================
// Deterministic Story-Driven Anomaly Director (Zero Randomness / Zero Loops)
// ============================================================================

export class WeirdnessEngine {
  constructor(state, handlers) {
    this.state = state;
    this.handlers = handlers;
  }

  start() {
    // Deterministic login reflection once per session when desktop first loads
    if (this.state.booted && this.state.stage === 1) {
      window.setTimeout(() => {
        if (this.state.booted && this.state.stage < 6) {
          this.triggerOnce('feeling_notification', {
            type: 'toast',
            title: 'System Emotion Monitor',
            message: 'Memory check: some files look warmer than the rest of the drive.'
          });
        }
      }, 6500);
    }
  }

  stop() {
    // No background timers to clear
  }

  triggerOnce(anomalyId, payload) {
    if (!anomalyId || this.state.stage >= 7) return false;
    if (!Array.isArray(this.state.weirdEventsSeen)) {
      this.state.weirdEventsSeen = [];
    }
    if (this.state.weirdEventsSeen.includes(anomalyId)) return false;
    this.state.weirdEventsSeen.push(anomalyId);
    if (payload && this.handlers?.onExecute) {
      this.handlers.onExecute({ id: anomalyId, ...payload });
    }
    return true;
  }

  onStageReached(stage) {
    if (stage === 3) {
      this.triggerOnce('clock_impossible_stage3', {
        type: 'clock_glitch',
        text: 'OCT 23 • 25:61'
      });
    } else if (stage === 4) {
      this.triggerOnce('clock_impossible_stage4', {
        type: 'clock_glitch',
        text: '02:14 AM (OCT 04)'
      });
      this.triggerOnce('recycle_echo_notify', {
        type: 'toast',
        title: 'Recycle Bin',
        message: 'A temporary buffer file resurfaced in Recycle Bin.'
      });
    }
  }
}
