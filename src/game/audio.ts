class SoundEngine {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensure(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock(): void {
    this.ensure();
  }

  public play(name: string): void {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;

    const tone = (
      freq1: number,
      freq2: number,
      dur: number,
      type: OscillatorType = 'sine',
      vol = 0.08
    ) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq1, t);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq2), t + dur);
      gain.gain.setValueAtTime(vol, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur);
    };

    switch (name) {
      case 'pew':
        tone(560, 290, 0.06, 'triangle', 0.035);
        break;
      case 'meow':
        tone(620, 880, 0.14, 'sine', 0.07);
        setTimeout(() => tone(860, 520, 0.16, 'sine', 0.06), 110);
        break;
      case 'nap':
        tone(160, 120, 0.45, 'sawtooth', 0.025);
        setTimeout(() => tone(392, 523, 0.25, 'sine', 0.05), 140);
        break;
      case 'zap':
        tone(900, 220, 0.14, 'sawtooth', 0.05);
        break;
      case 'yarn':
        tone(420, 680, 0.16, 'sine', 0.06);
        break;
      case 'boom':
        tone(180, 55, 0.22, 'square', 0.05);
        break;
      case 'hiss':
        tone(1200, 650, 0.16, 'sawtooth', 0.035);
        break;
      case 'laser':
        tone(1100, 440, 0.22, 'sawtooth', 0.045);
        break;
      case 'slash':
        tone(760, 280, 0.08, 'triangle', 0.05);
        break;
      case 'catnip':
      case 'zoomies':
        tone(440, 880, 0.22, 'triangle', 0.06);
        break;
      case 'combo':
        tone(523, 784, 0.14, 'triangle', 0.075);
        setTimeout(() => tone(784, 1046, 0.22, 'triangle', 0.07), 90);
        break;
      case 'build':
        tone(340, 510, 0.09, 'triangle', 0.06);
        break;
      case 'upgrade':
        tone(480, 720, 0.12, 'sine', 0.07);
        break;
      case 'sell':
        tone(680, 440, 0.1, 'sine', 0.05);
        break;
      case 'boss':
        tone(160, 110, 0.5, 'sawtooth', 0.07);
        break;
      case 'boss_die':
      case 'victory':
        tone(523, 523, 0.12, 'triangle', 0.08);
        setTimeout(() => tone(659, 659, 0.12, 'triangle', 0.08), 110);
        setTimeout(() => tone(784, 1046, 0.3, 'triangle', 0.08), 220);
        break;
      case 'defeat':
        tone(330, 165, 0.5, 'sawtooth', 0.06);
        break;
      case 'night':
        tone(293, 220, 0.25, 'sine', 0.05);
        break;
      default:
        break;
    }
  }
}

export const soundEngine = new SoundEngine();
