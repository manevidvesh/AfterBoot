// ============================================================================
// Controlled Weirdness Director (Stage-Scaled, Non-Blocking, Cooldown-Safe)
// ============================================================================

import { WEIRDNESS_EVENTS } from '../data/weirdnessEvents.js';

export class WeirdnessEngine {
  constructor(state, handlers) {
    this.state = state;
    this.handlers = handlers;
    this.lastEventAt = 0;
    this.eventCooldowns = new Map();
    this.timerId = null;
  }

  start() {
    if (this.timerId) return;
    // Trigger an early subtle weirdness ~7s after boot so weirdness is felt from the start
    window.setTimeout(() => {
      if (this.state.booted && this.state.stage <= 6) {
        this.triggerSpecific('feeling_notification');
      }
    }, 6500);

    this.timerId = window.setInterval(() => {
      this.tick();
    }, 9500);
  }

  stop() {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  getProbabilityForStage(stage) {
    if (stage >= 7) return 0; // Stage 7 & 8 are pure stillness, zero glitches
    if (stage === 1) return 0.35;
    if (stage === 2) return 0.45;
    if (stage === 3) return 0.62;
    if (stage === 4 || stage === 5) return 0.82;
    if (stage === 6) return 0.25;
    return 0;
  }

  tick() {
    const stage = this.state.stage;
    if (!this.state.booted || stage >= 7) return;
    const now = Date.now();
    if (now - this.lastEventAt < 11000) return;

    if (Math.random() > this.getProbabilityForStage(stage)) return;

    const eligible = WEIRDNESS_EVENTS.filter((ev) => {
      if (stage < ev.minStage || stage > ev.maxStage) return false;
      if (ev.once && this.state.weirdEventsSeen.includes(ev.id)) return false;
      const last = this.eventCooldowns.get(ev.id) || 0;
      if (now - last < ev.cooldownMs) return false;
      return true;
    });

    if (!eligible.length) return;

    // Weighted random selection
    const totalWeight = eligible.reduce((sum, ev) => sum + ev.weight, 0);
    let r = Math.random() * totalWeight;
    let picked = eligible[0];
    for (const ev of eligible) {
      r -= ev.weight;
      if (r <= 0) {
        picked = ev;
        break;
      }
    }

    this.executeEvent(picked);
  }

  triggerSpecific(eventId) {
    if (this.state.stage >= 7) return;
    const ev = WEIRDNESS_EVENTS.find((e) => e.id === eventId);
    if (!ev) return;
    if (ev.once && this.state.weirdEventsSeen.includes(ev.id)) return;
    this.executeEvent(ev);
  }

  executeEvent(ev) {
    const now = Date.now();
    this.lastEventAt = now;
    this.eventCooldowns.set(ev.id, now);
    if (ev.once && !this.state.weirdEventsSeen.includes(ev.id)) {
      this.state.weirdEventsSeen.push(ev.id);
    }
    this.handlers.onExecute(ev);
  }
}
