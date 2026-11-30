// ============================================================================
// Retro OS & Atmospheric Web Audio Synthesizer (with Optional Real Audio Hooks)
// ============================================================================

// Drop real .wav/.mp3 files into assets/audio/ and map them here to override synth
export const AUDIO_ASSET_PATHS = {
  paper_lanterns: '/assets/audio/paper_lanterns.ogg',
  rain_on_tin_roof: '/assets/audio/rain_on_tin_roof.mp3',
  voice_note_tea: null,
  corrupted_track: '/assets/audio/paper_lanterns_alt.ogg',
  observatory_bside: '/assets/audio/observatory_bside.mp3',
  tara_last_recording: null,
  ending_star: '/assets/audio/ending_star.m4a'
};

class SoundEngineClass {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.volume = 0.55;
    this.muted = false;
    this.musicTimer = null;
    this.ambientOsc = null;
    this.ambientGain = null;
    this.rainSource = null;
    this.rainGain = null;
    this.htmlAudio = null;
    this.currentTrackId = null;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : this.volume;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.03);
    }
    if (this.htmlAudio) {
      this.htmlAudio.volume = this.muted ? 0 : this.volume;
    }
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    this.setVolume(this.volume);
    if (this.muted) {
      this.stopRainAmbience();
    }
  }

  _tone(freq, duration = 0.12, type = 'sine', gainVal = 0.15, delay = 0) {
    this.init();
    if (!this.ctx || !this.master || this.muted) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(Math.max(0.001, gainVal), now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this._tone(680, 0.035, 'triangle', 0.08);
  }

  playKey() {
    this._tone(420 + Math.random() * 90, 0.025, 'square', 0.025);
  }

  playFolderOpen() {
    this._tone(340, 0.06, 'sine', 0.09, 0);
    this._tone(510, 0.08, 'sine', 0.09, 0.05);
  }

  playStartup() {
    const notes = [261.63, 329.63, 392.0, 523.25];
    notes.forEach((n, idx) => this._tone(n, 0.45, 'triangle', 0.12, idx * 0.14));
  }

  playIntroBoot() {
    this._tone(110, 0.75, 'sine', 0.05, 0);
    this._tone(440, 0.08, 'triangle', 0.06, 0.45);
  }

  playHoverGlitch() {
    this._tone(540 + Math.random() * 140, 0.035, 'square', 0.035, 0);
  }

  playShutdown() {
    const notes = [523.25, 392.0, 329.63, 220.0];
    notes.forEach((n, idx) => this._tone(n, 0.42, 'sine', 0.12, idx * 0.16));
  }

  playNotify(weird = false) {
    if (weird) {
      this._tone(587.33, 0.16, 'triangle', 0.1, 0);
      this._tone(415.3, 0.28, 'sine', 0.1, 0.13);
    } else {
      this._tone(523.25, 0.12, 'sine', 0.11, 0);
      this._tone(659.25, 0.18, 'sine', 0.11, 0.1);
    }
  }

  playPuzzleSolved() {
    [392, 493.88, 587.33, 783.99].forEach((n, i) => {
      this._tone(n, 0.25, 'triangle', 0.12, i * 0.09);
    });
  }

  playError() {
    this._tone(210, 0.12, 'sawtooth', 0.07, 0);
    this._tone(165, 0.16, 'sawtooth', 0.07, 0.1);
  }

  playFragmentTone(hz) {
    this._tone(hz, 0.28, 'sine', 0.14, 0);
    this._tone(hz * 1.25, 0.22, 'triangle', 0.09, 0.16);
  }

  updateAmbient(stage) {
    this.init();
    if (!this.ctx || !this.master) return;

    // Stage 7 goes completely still and quiet except the final recording
    if (stage === 7) {
      this.stopAmbient();
      return;
    }

    if (!this.ambientOsc) {
      this.ambientOsc = this.ctx.createOscillator();
      this.ambientGain = this.ctx.createGain();
      this.ambientOsc.type = 'sine';
      this.ambientOsc.frequency.value = 110;
      this.ambientGain.gain.value = 0.0001;
      this.ambientOsc.connect(this.ambientGain);
      this.ambientGain.connect(this.master);
      this.ambientOsc.start();
    }

    const now = this.ctx.currentTime;
    const freqMap = {
      1: 110,
      2: 110,
      3: 98,
      4: 87.3,
      5: 82.4,
      6: 73.4,
      8: 130.8
    };
    const volMap = {
      1: 0.015,
      2: 0.014,
      3: 0.02,
      4: 0.028,
      5: 0.03,
      6: 0.018,
      8: 0.022
    };
    this.ambientOsc.frequency.setTargetAtTime(freqMap[stage] || 110, now, 0.8);
    this.ambientGain.gain.setTargetAtTime(volMap[stage] || 0.015, now, 0.8);
  }

  stopAmbient() {
    if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.25);
    }
    this.stopRainAmbience();
  }

  startRainAmbience() {
    this.init();
    if (!this.ctx || !this.master || this.muted || this.rainSource) return;
    try {
      const len = this.ctx.sampleRate * 2;
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.03 * white) / 1.03;
        data[i] = lastOut * 1.8;
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 950;

      const gain = this.ctx.createGain();
      gain.gain.value = 0.0001;
      gain.gain.setTargetAtTime(0.05, this.ctx.currentTime, 0.45);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);
      src.start();

      this.rainSource = src;
      this.rainGain = gain;
    } catch {
      // Ignore Web Audio errors cleanly
    }
  }

  stopRainAmbience() {
    if (this.rainSource) {
      try {
        if (this.rainGain && this.ctx) {
          this.rainGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.15);
        }
        const s = this.rainSource;
        window.setTimeout(() => {
          try {
            s.stop();
          } catch {
            // Already stopped
          }
        }, 200);
      } catch {
        // Ignore cleanup errors
      }
      this.rainSource = null;
      this.rainGain = null;
    }
  }

  startTrackLoop(trackId, getBackwardsFlag) {
    // Keep ending audio seamless across the final cutscene -> recording -> sky transition
    if (trackId === 'ending_star' && this.currentTrackId === 'ending_star' && this.htmlAudio) {
      this.htmlAudio.loop = true;
      this.htmlAudio.volume = this.muted ? 0 : this.volume;
      if (this.htmlAudio.paused) {
        this.htmlAudio.play().catch(() => {});
      }
      return;
    }

    this.stopTrackLoop();
    this.init();
    this.currentTrackId = trackId;

    const assetPath = AUDIO_ASSET_PATHS[trackId];
    if (assetPath) {
      try {
        this.htmlAudio = new Audio(assetPath);
        this.htmlAudio.loop = trackId === 'ending_star';
        this.htmlAudio.volume = this.muted ? 0 : this.volume;
        this.htmlAudio.play().catch(() => {});
        return;
      } catch {
        // Fallback to procedural synth
      }
    }

    const patterns = {
      paper_lanterns: [329.63, 392.0, 440.0, 523.25, 440.0, 392.0],
      rain_on_tin_roof: [261.63, 311.13, 392.0, 349.23],
      voice_note_tea: [293.66, 329.63, 349.23, 329.63],
      corrupted_track: [329.63, 392.0, 311.13, 440.0],
      observatory_bside: [261.63, 392.0, 493.88, 523.25],
      tara_last_recording: [261.63, 329.63, 392.0, 493.88, 392.0, 329.63]
    };

    const seq = patterns[trackId] || patterns.paper_lanterns;
    let step = 0;

    const tick = () => {
      const backwards = getBackwardsFlag && getBackwardsFlag();
      const idx = backwards ? (seq.length - 1 - (step % seq.length)) : (step % seq.length);
      const baseHz = seq[idx];
      const hz = backwards ? baseHz * 0.94 : baseHz;
      const type = trackId === 'corrupted_track' && backwards ? 'sawtooth' : 'triangle';
      const gain = trackId === 'tara_last_recording' ? 0.08 : 0.095;
      this._tone(hz, 0.45, type, gain, 0);
      step += 1;
    };

    tick();
    const interval = trackId === 'tara_last_recording' ? 950 : 620;
    this.musicTimer = window.setInterval(tick, interval);
  }

  getTrackProgress() {
    if (!this.htmlAudio) return null;
    const dur = Number.isFinite(this.htmlAudio.duration) && this.htmlAudio.duration > 0 ? this.htmlAudio.duration : null;
    return {
      currentTime: this.htmlAudio.currentTime || 0,
      duration: dur,
      ended: Boolean(this.htmlAudio.ended)
    };
  }

  seekTrack(sec) {
    if (!this.htmlAudio || !Number.isFinite(sec)) return;
    try {
      this.htmlAudio.currentTime = Math.max(0, sec);
    } catch {
      // Ignore seek before metadata is ready
    }
  }

  setTrackWarp(warped) {
    if (!this.htmlAudio) return;
    try {
      this.htmlAudio.playbackRate = warped ? 0.86 : 1.0;
    } catch {
      // Ignore playbackRate errors
    }
  }

  stopTrackLoop() {
    this.currentTrackId = null;
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.htmlAudio) {
      this.htmlAudio.pause();
      this.htmlAudio = null;
    }
  }
}

export const SoundEngine = new SoundEngineClass();
