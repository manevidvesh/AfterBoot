// ============================================================================
// Reusable Configurable CRT Glitch Effect System
// ============================================================================

const CORRUPT_CHARS = ['░', '▒', '▓', '∆', '4', '0', '?'];

export class GlitchEngine {
  constructor() {
    this.intensity = 0.2;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.timerId = null;
    this.crtFrame = document.getElementById('crt-frame');
    this.layerEl = null;
    this.staticCanvas = null;
    this.bandA = null;
    this.bandB = null;
    this._mountLayer();
  }

  _mountLayer() {
    if (document.getElementById('global-glitch-layer')) {
      this.layerEl = document.getElementById('global-glitch-layer');
      this.staticCanvas = this.layerEl.querySelector('.glitch-static-canvas');
      this.bandA = this.layerEl.querySelector('.glitch-band-a');
      this.bandB = this.layerEl.querySelector('.glitch-band-b');
      return;
    }

    const layer = document.createElement('div');
    layer.id = 'global-glitch-layer';
    layer.className = 'glitch-layer';
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = `
      <canvas class="glitch-static-canvas" width="240" height="140"></canvas>
      <div class="glitch-band glitch-band-a"></div>
      <div class="glitch-band glitch-band-b"></div>
    `;
    document.body.appendChild(layer);

    this.layerEl = layer;
    this.staticCanvas = layer.querySelector('.glitch-static-canvas');
    this.bandA = layer.querySelector('.glitch-band-a');
    this.bandB = layer.querySelector('.glitch-band-b');
  }

  setIntensity(val) {
    this.intensity = Math.max(0, Math.min(1, Number(val) || 0));
    if (this.intensity === 0) {
      this.clearAll();
    }
  }

  setIntensityForStage(stage) {
    if (stage >= 7) {
      this.setIntensity(0);
      return;
    }
    const map = { 1: 0.2, 2: 0.25, 3: 0.42, 4: 0.72, 5: 0.82, 6: 0.22 };
    this.setIntensity(map[stage] ?? 0.2);
  }

  startAmbient() {
    if (this.timerId) return;
    this.timerId = window.setInterval(() => {
      if (this.intensity <= 0 || this.reducedMotion) return;
      if (Math.random() < this.intensity * 0.62) {
        this.triggerMicroGlitch();
      }
    }, 3400);
  }

  stopAmbient() {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    this.clearAll();
  }

  clearAll() {
    if (this.layerEl) {
      this.layerEl.classList.remove('active', 'burst-static');
    }
    if (this.bandA) this.bandA.classList.remove('show');
    if (this.bandB) this.bandB.classList.remove('show');
    if (this.crtFrame) {
      this.crtFrame.classList.remove('glitch-rgb', 'glitch-tear-frame', 'glitch-flicker-frame');
    }
  }

  _drawStaticBurst() {
    if (!this.staticCanvas || this.reducedMotion) return;
    const ctx = this.staticCanvas.getContext('2d');
    const w = this.staticCanvas.width;
    const h = this.staticCanvas.height;
    ctx.clearRect(0, 0, w, h);
    const count = Math.floor(140 + this.intensity * 420);
    for (let i = 0; i < count; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const bright = Math.random() > 0.5 ? 255 : 140;
      ctx.fillStyle = `rgba(${bright},${bright},${bright},${0.16 + Math.random() * 0.25})`;
      ctx.fillRect(x, y, 2 + Math.random() * 4, 1);
    }
  }

  triggerMicroGlitch({ rgb = true, bands = true, staticBurst = false, tear = false, duration = 220 } = {}) {
    if (this.intensity <= 0 || this.reducedMotion) return;

    this.layerEl.classList.add('active');
    if (rgb && this.crtFrame) this.crtFrame.classList.add('glitch-rgb');
    if (tear && this.crtFrame) this.crtFrame.classList.add('glitch-tear-frame');
    if (Math.random() < 0.5 && this.crtFrame) this.crtFrame.classList.add('glitch-flicker-frame');

    if (bands && this.bandA && this.bandB) {
      this.bandA.style.top = `${10 + Math.random() * 72}%`;
      this.bandA.classList.add('show');
      if (this.intensity >= 0.35 || staticBurst) {
        this.bandB.style.top = `${15 + Math.random() * 70}%`;
        this.bandB.classList.add('show');
      }
    }

    if (staticBurst || Math.random() < this.intensity * 0.55) {
      this._drawStaticBurst();
      this.layerEl.classList.add('burst-static');
    }

    window.setTimeout(() => {
      this.clearAll();
    }, duration);
  }

  corruptTextBriefly(el, duration = 240) {
    if (!el || this.reducedMotion || this.intensity <= 0) return;
    const orig = el.dataset.origText || el.textContent;
    el.dataset.origText = orig;
    if (!orig || orig.length < 4) return;

    const chars = orig.split('');
    const replaceCount = this.intensity > 0.6 ? 2 : 1;
    for (let i = 0; i < replaceCount; i++) {
      const idx = Math.floor(Math.random() * chars.length);
      if (chars[idx] !== ' ') {
        chars[idx] = CORRUPT_CHARS[Math.floor(Math.random() * CORRUPT_CHARS.length)];
      }
    }

    el.textContent = chars.join('');
    el.classList.add('glitch-text-shift');
    window.setTimeout(() => {
      el.textContent = orig;
      el.classList.remove('glitch-text-shift');
    }, duration);
  }
}
