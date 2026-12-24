import type { GameAssetConfig } from '../../types/runner';

export class RunnerSoundManager {
  private ctx: AudioContext | null = null;
  private bgmAudio: HTMLAudioElement | null = null;
  private bgmInterval: number | null = null;
  private volume = 0.75;
  private soundEnabled = true;
  private musicEnabled = true;
  private assets: GameAssetConfig[] = [];

  public configure(options: {
    volume: number;
    soundEnabled: boolean;
    musicEnabled: boolean;
    assets: GameAssetConfig[];
  }) {
    this.volume = options.volume;
    this.soundEnabled = options.soundEnabled;
    this.musicEnabled = options.musicEnabled;
    this.assets = options.assets;
    if (this.bgmAudio) {
      this.bgmAudio.volume = Math.min(1, Math.max(0, this.volume * 0.65));
    }
  }

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playCustomAudio(assetKey: string): boolean {
    const asset = this.assets.find((a) => a.assetKey === assetKey && a.isActive && a.fileUrl);
    if (!asset) return false;
    try {
      const el = new Audio(asset.fileUrl);
      el.volume = Math.min(1, Math.max(0, this.volume * asset.volume));
      void el.play();
      return true;
    } catch {
      return false;
    }
  }

  public startBgm(): void {
    this.stopBgm();
    if (!this.musicEnabled) return;

    const bgmAsset = this.assets.find(
      (a) => a.category === 'bgm' && a.isActive && Boolean(a.fileUrl)
    );
    if (bgmAsset) {
      try {
        const el = new Audio(bgmAsset.fileUrl);
        el.loop = bgmAsset.loop;
        el.volume = Math.min(1, Math.max(0, this.volume * bgmAsset.volume));
        this.bgmAudio = el;
        void el.play();
        return;
      } catch {
        // fall through to cheerful synth loop
      }
    }

    // Cheerful marching band chiptune bass/melody pulse fallback
    let step = 0;
    const notes = [261.63, 329.63, 392.0, 523.25, 392.0, 329.63, 293.66, 392.0];
    this.bgmInterval = window.setInterval(() => {
      if (!this.musicEnabled) return;
      const ctx = this.getContext();
      if (!ctx) return;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(notes[step % notes.length], ctx.currentTime);
      gain.gain.setValueAtTime(0.035 * this.volume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.17);
      step++;
    }, 240);
  }

  public stopBgm(): void {
    if (this.bgmAudio) {
      this.bgmAudio.pause();
      this.bgmAudio.currentTime = 0;
      this.bgmAudio = null;
    }
    if (this.bgmInterval !== null) {
      window.clearInterval(this.bgmInterval);
      this.bgmInterval = null;
    }
  }

  public playJump(): void {
    if (!this.soundEnabled) return;
    if (this.playCustomAudio('sfx_jump')) return;
    const ctx = this.getContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(320, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(680, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.14 * this.volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.16);
  }

  public playSlide(): void {
    if (!this.soundEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(280, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(120, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.08 * this.volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.13);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.13);
  }

  public playCoin(): void {
    if (!this.soundEnabled) return;
    if (this.playCustomAudio('sfx_coin')) return;
    const ctx = this.getContext();
    if (!ctx) return;
    [987.77, 1318.51].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = ctx.currentTime + i * 0.055;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.12 * this.volume, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.14);
    });
  }

  public playPowerUp(): void {
    if (!this.soundEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = ctx.currentTime + i * 0.06;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.14 * this.volume, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.22);
    });
  }

  public playHit(): void {
    if (!this.soundEnabled) return;
    if (this.playCustomAudio('sfx_hit')) return;
    const ctx = this.getContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(220, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(65, ctx.currentTime + 0.3);
    gain.gain.setValueAtTime(0.18 * this.volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.32);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.32);
  }
}

export const runnerSoundManager = new RunnerSoundManager();
