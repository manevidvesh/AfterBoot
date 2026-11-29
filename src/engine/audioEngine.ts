import { SongTrack, VoiceNote } from "@/types/game";

class AfterbootAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = true;
  private rainNodes: { source: AudioBufferSourceNode; gain: GainNode } | null = null;
  private songTimer: number | null = null;
  private voiceTimers: number[] = [];
  private voiceNoiseNode: { source: AudioBufferSourceNode; gain: GainNode } | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (this.muted) return null;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }

    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(nextMuted: boolean): void {
    this.muted = nextMuted;
    if (nextMuted) {
      this.stopRainAmbient();
      this.stopSong();
      this.stopVoiceTape();
      if (this.ctx && this.ctx.state === "running") {
        this.ctx.suspend().catch(() => {});
      }
    } else {
      this.ensureContext();
    }
  }

  public playClick(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.035);

    gain.gain.setValueAtTime(0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.045);
  }

  public playKeyTick(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(980, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.018);

    gain.gain.setValueAtTime(0.018, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.02);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.025);
  }

  public playCrtBoot(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Relay switch thump + gentle phosphor rise
    const thump = ctx.createOscillator();
    const thumpGain = ctx.createGain();
    thump.type = "sine";
    thump.frequency.setValueAtTime(110, now);
    thump.frequency.exponentialRampToValueAtTime(42, now + 0.14);
    thumpGain.gain.setValueAtTime(0.11, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    thump.connect(thumpGain);
    thumpGain.connect(ctx.destination);
    thump.start(now);
    thump.stop(now + 0.17);

    // Classic gentle POST beep
    const beep = ctx.createOscillator();
    const beepGain = ctx.createGain();
    beep.type = "square";
    beep.frequency.setValueAtTime(880, now + 0.35);
    beepGain.gain.setValueAtTime(0.0001, now);
    beepGain.gain.setValueAtTime(0.035, now + 0.35);
    beepGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.52);
    beep.connect(beepGain);
    beepGain.connect(ctx.destination);
    beep.start(now + 0.35);
    beep.stop(now + 0.54);
  }

  public playNotify(weird = false): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const freqs = weird ? [523.25, 493.88, 311.13] : [523.25, 659.25];
    freqs.forEach((hz, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = weird ? "sawtooth" : "triangle";
      const t = now + idx * 0.09;
      osc.frequency.setValueAtTime(hz, t);
      gain.gain.setValueAtTime(weird ? 0.035 : 0.04, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.18);
    });
  }

  public playGlitch(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.linearRampToValueAtTime(67, now + 0.12);
    osc.frequency.linearRampToValueAtTime(215, now + 0.22);

    gain.gain.setValueAtTime(0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  public playShutdown(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.65);

    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.7);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.72);
  }

  public playStarChime(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((hz, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = now + i * 0.28;
      osc.type = "sine";
      osc.frequency.setValueAtTime(hz, t);
      gain.gain.setValueAtTime(0.032, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 1.45);
    });
  }

  private createNoiseBuffer(ctx: AudioContext, seconds = 2): AudioBuffer {
    const bufferSize = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i += 1) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.04 * white) / 1.04;
      lastOut = data[i];
    }
    return buffer;
  }

  public startRainAmbient(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.rainNodes) return;

    const source = ctx.createBufferSource();
    source.buffer = this.createNoiseBuffer(ctx, 2);
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 950;
    filter.Q.value = 0.6;

    const gain = ctx.createGain();
    gain.gain.value = 0.045;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();

    this.rainNodes = { source, gain };
  }

  public stopRainAmbient(): void {
    if (!this.rainNodes) return;
    try {
      this.rainNodes.source.stop();
      this.rainNodes.source.disconnect();
      this.rainNodes.gain.disconnect();
    } catch {
      // Ignore already stopped audio nodes
    }
    this.rainNodes = null;
  }

  public playSong(track: SongTrack): void {
    this.stopSong();
    const ctx = this.ensureContext();
    if (!ctx) return;

    let step = 0;
    const playNextNote = () => {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const hz = track.notesHz[step % track.notesHz.length];
      step += 1;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = track.isFavourite ? "triangle" : "sine";
      osc.frequency.setValueAtTime(hz, now);

      gain.gain.setValueAtTime(0.042, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + track.tempoMs / 1000);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + track.tempoMs / 1000 + 0.02);
    };

    playNextNote();
    this.songTimer = window.setInterval(playNextNote, track.tempoMs);
  }

  public stopSong(): void {
    if (this.songTimer !== null) {
      window.clearInterval(this.songTimer);
      this.songTimer = null;
    }
  }

  public playVoiceTape(note: VoiceNote): void {
    this.stopVoiceTape();
    const ctx = this.ensureContext();
    if (!ctx) return;

    // Cassette transport click
    this.playClick();

    // Gentle tape hiss / rain background
    const source = ctx.createBufferSource();
    source.buffer = this.createNoiseBuffer(ctx, 2);
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = note.ambientTone === "rain_hiss" ? 1300 : 850;

    const gain = ctx.createGain();
    gain.gain.value = note.ambientTone === "rain_hiss" ? 0.05 : 0.032;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();
    this.voiceNoiseNode = { source, gain };

    // On final tape, gently weave soft music-box tones from their song
    if (note.ambientTone === "final_musicbox") {
      const melody = [329.63, 392.0, 440.0, 392.0, 349.23, 329.63, 293.66];
      melody.forEach((hz, idx) => {
        const timer = window.setTimeout(() => {
          const c = this.ensureContext();
          if (!c) return;
          const now = c.currentTime;
          const osc = c.createOscillator();
          const g = c.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(hz, now);
          g.gain.setValueAtTime(0.026, now);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 1.3);
          osc.connect(g);
          g.connect(c.destination);
          osc.start(now);
          osc.stop(now + 1.35);
        }, 1600 + idx * 1700);
        this.voiceTimers.push(timer);
      });
    }
  }

  public stopVoiceTape(): void {
    for (const timer of this.voiceTimers) {
      window.clearTimeout(timer);
    }
    this.voiceTimers = [];
    if (this.voiceNoiseNode) {
      try {
        this.voiceNoiseNode.source.stop();
        this.voiceNoiseNode.source.disconnect();
        this.voiceNoiseNode.gain.disconnect();
      } catch {
        // Ignore already stopped noise node
      }
      this.voiceNoiseNode = null;
    }
  }

  public stopAll(): void {
    this.stopRainAmbient();
    this.stopSong();
    this.stopVoiceTape();
  }
}

export const audioEngine = new AfterbootAudioEngine();
