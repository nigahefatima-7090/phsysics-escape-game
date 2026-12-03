import { GameSettings } from '../types/game';

class KidAudioManager {
  private ctx: AudioContext | null = null;
  private settings: GameSettings = {
    soundEnabled: true,
    musicEnabled: true,
    sfxVolume: 0.75,
    musicVolume: 0.35,
  };
  private musicTimer: number | null = null;
  private musicRunning = false;
  private step = 0;

  public applySettings(next: GameSettings) {
    this.settings = { ...next };
    if (!next.soundEnabled || !next.musicEnabled || next.musicVolume <= 0.01) {
      this.stopMusic();
    }
  }

  private getCtx(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private get sfxVol(): number {
    if (!this.settings.soundEnabled) return 0;
    return Math.max(0, Math.min(1, this.settings.sfxVolume));
  }

  private get musicVol(): number {
    if (!this.settings.soundEnabled || !this.settings.musicEnabled) return 0;
    return Math.max(0, Math.min(1, this.settings.musicVolume));
  }

  public startMusic() {
    if (this.musicRunning || this.musicVol <= 0.01) return;
    const ctx = this.getCtx();
    if (!ctx) return;
    this.musicRunning = true;
    // Cheerful major pentatonic melody (C major)
    const notes = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0];

    const tick = () => {
      if (!this.musicRunning) return;
      const vol = this.musicVol * 0.045;
      if (vol > 0.001 && this.ctx && this.ctx.state === 'running') {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(notes[this.step % notes.length], now);
        this.step++;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(vol, now + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.48);
      }
      this.musicTimer = window.setTimeout(tick, 460);
    };
    tick();
  }

  public stopMusic() {
    this.musicRunning = false;
    if (this.musicTimer !== null) {
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private tone(freqA: number, freqB: number, dur: number, type: OscillatorType = 'sine', scale = 0.16) {
    const vol = this.sfxVol * scale;
    if (vol <= 0.001) return;
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqA, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqB), now + dur);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  public playClick() {
    this.tone(540, 720, 0.07, 'sine', 0.14);
  }

  public playMove() {
    this.tone(320, 400, 0.06, 'triangle', 0.1);
  }

  public playRotate() {
    this.tone(420, 560, 0.08, 'triangle', 0.12);
  }

  public playRemove() {
    this.tone(480, 240, 0.11, 'sine', 0.14);
  }

  public playBounce(intensity = 1) {
    const s = Math.min(1.4, Math.max(0.3, intensity));
    this.tone(180 * s, 95, 0.08, 'triangle', 0.1 * s);
  }

  public playStar() {
    const vol = this.sfxVol * 0.16;
    if (vol <= 0.001) return;
    const ctx = this.getCtx();
    if (!ctx) return;
    [523.25, 659.25, 783.99].forEach((f, i) => {
      const now = ctx.currentTime + i * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.24);
    });
  }

  public playWin() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      setTimeout(() => this.tone(f, f * 1.03, 0.26, 'triangle', 0.18), i * 95);
    });
  }

  public playFail() {
    this.tone(240, 120, 0.25, 'sine', 0.14);
  }
}

export const audioManager = new KidAudioManager();
