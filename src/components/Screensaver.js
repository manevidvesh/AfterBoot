// ============================================================================
// Idle Photo Screensaver (Discovered Memories -> Empty Observatory Bench)
// ============================================================================

import { PHOTOS, renderPhotoToCanvas } from '../data/photoGenerator.js';

export class Screensaver {
  constructor({ getState, canActivate }) {
    this.getState = getState;
    this.canActivate = canActivate;
    this.idleMs = 50000; // 50s (within 45-60s target)
    this.idleTimer = null;
    this.cycleTimer = null;
    this.overlayEl = null;
    this.lastPointer = null;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this._onActivity = this._handleActivity.bind(this);
    this._onPointerMove = this._handlePointerMove.bind(this);
  }

  start() {
    this.stop();
    window.addEventListener('keydown', this._onActivity, true);
    window.addEventListener('mousedown', this._onActivity, true);
    window.addEventListener('touchstart', this._onActivity, true);
    window.addEventListener('wheel', this._onActivity, { passive: true });
    window.addEventListener('mousemove', this._onPointerMove, { passive: true });
    this._scheduleIdle();
  }

  stop() {
    this.dismiss();
    if (this.idleTimer) {
      clearTimeout(this.idleTimer);
      this.idleTimer = null;
    }
    window.removeEventListener('keydown', this._onActivity, true);
    window.removeEventListener('mousedown', this._onActivity, true);
    window.removeEventListener('touchstart', this._onActivity, true);
    window.removeEventListener('wheel', this._onActivity);
    window.removeEventListener('mousemove', this._onPointerMove);
  }

  _handlePointerMove(e) {
    if (this.lastPointer) {
      const dist = Math.hypot(e.clientX - this.lastPointer.x, e.clientY - this.lastPointer.y);
      if (dist < 8) return;
    }
    this.lastPointer = { x: e.clientX, y: e.clientY };
    this._handleActivity();
  }

  _handleActivity() {
    if (this.overlayEl) {
      this.dismiss();
    }
    this._scheduleIdle();
  }

  _scheduleIdle() {
    if (this.idleTimer) clearTimeout(this.idleTimer);
    this.idleTimer = window.setTimeout(() => {
      if (this.canActivate()) {
        this.show();
      } else {
        this._scheduleIdle();
      }
    }, this.idleMs);
  }

  _getSlideList() {
    const state = this.getState();
    const discovered = (state.viewedMemories || [])
      .filter((m) => m.startsWith('photo_'))
      .map((m) => m.slice(6))
      .filter((id) => Boolean(PHOTOS[id]) && id !== 'empty_bench');

    const unique = Array.from(new Set(discovered));
    if (!unique.length) return [];
    // Always finish on the empty Observatory Hill bench
    unique.push('empty_bench');
    return unique;
  }

  show() {
    if (this.overlayEl) return;
    const slides = this._getSlideList();
    if (!slides.length) {
      this._scheduleIdle();
      return;
    }

    const overlay = document.createElement('div');
    overlay.className = 'screensaver-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-label', 'Memory Screensaver');
    overlay.innerHTML = `
      <div class="screensaver-frame">
        <canvas class="screensaver-canvas" width="420" height="290"></canvas>
        <div class="screensaver-caption" id="ss-caption"></div>
        <div class="screensaver-hint">Move mouse or press any key to return</div>
      </div>
    `;
    document.body.appendChild(overlay);
    this.overlayEl = overlay;

    const canvas = overlay.querySelector('.screensaver-canvas');
    const capEl = overlay.querySelector('#ss-caption');

    let idx = this.reducedMotion ? slides.length - 1 : 0;

    const drawSlide = () => {
      if (!this.overlayEl) return;
      const photoId = slides[idx];
      const meta = PHOTOS[photoId];
      renderPhotoToCanvas(canvas, photoId, false);
      if (capEl && meta) {
        capEl.textContent = `${meta.filename} — ${meta.title}`;
      }
    };

    drawSlide();

    if (!this.reducedMotion && slides.length > 1) {
      this.cycleTimer = window.setInterval(() => {
        if (!this.overlayEl) return;
        if (idx < slides.length - 1) {
          idx += 1;
          drawSlide();
        } else {
          // Rest quietly on the empty Observatory Hill bench
          clearInterval(this.cycleTimer);
          this.cycleTimer = null;
        }
      }, 4200);
    }
  }

  dismiss() {
    if (this.cycleTimer) {
      clearInterval(this.cycleTimer);
      this.cycleTimer = null;
    }
    if (this.overlayEl) {
      this.overlayEl.remove();
      this.overlayEl = null;
    }
  }
}
