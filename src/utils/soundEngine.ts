type AudioContextFactory = () => AudioContext | null;

function defaultAudioContextFactory(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctor) return null;
  try {
    return new Ctor();
  } catch {
    return null;
  }
}

export class CosmicSoundEngine {
  private enabled = false;
  private ctx: AudioContext | null = null;
  private readonly createCtx: AudioContextFactory;

  constructor(factory: AudioContextFactory = defaultAudioContextFactory) {
    this.createCtx = factory;
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (enabled && !this.ctx) {
      this.ctx = this.createCtx();
    }
    if (enabled && this.ctx && this.ctx.state === 'suspended') {
      try {
        const resumed = this.ctx.resume();
        if (resumed && typeof resumed.catch === 'function') {
          void resumed.catch(() => {});
        }
      } catch {
        // Ignore autoplay restrictions before gesture
      }
    }
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  private ensureActiveContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (!this.ctx) {
      this.ctx = this.createCtx();
    }
    return this.ctx;
  }

  playSelectChime(pitchFactor = 1): void {
    const ctx = this.ensureActiveContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const clampedPitch = Math.max(0.5, Math.min(2.2, pitchFactor));
      const freqs = [440 * clampedPitch, 659.25 * clampedPitch];

      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.02, now + 0.28);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(idx === 0 ? 0.08 : 0.04, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.36);
      });
    } catch {
      // Safe fallback
    }
  }

  playSolarStorm(): void {
    const ctx = this.ensureActiveContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const sampleCount = Math.floor(ctx.sampleRate * 1.1);
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i += 1) {
        data[i] = (Math.random() * 2 - 1) * 0.5;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(180, now);
      filter.frequency.exponentialRampToValueAtTime(920, now + 0.45);
      filter.frequency.exponentialRampToValueAtTime(240, now + 1.05);
      filter.Q.value = 2.4;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.18);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.08);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + 1.1);
    } catch {
      // Safe fallback
    }
  }

  playSupernova(): void {
    const ctx = this.ensureActiveContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const subOsc = ctx.createOscillator();
      const subGain = ctx.createGain();
      subOsc.type = 'sine';
      subOsc.frequency.setValueAtTime(130, now);
      subOsc.frequency.exponentialRampToValueAtTime(32, now + 1.2);

      subGain.gain.setValueAtTime(0.001, now);
      subGain.gain.linearRampToValueAtTime(0.18, now + 0.04);
      subGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.25);

      subOsc.connect(subGain);
      subGain.connect(ctx.destination);
      subOsc.start(now);
      subOsc.stop(now + 1.28);
    } catch {
      // Safe fallback
    }
  }

  playPulsarPulse(): void {
    const ctx = this.ensureActiveContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.08);

      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.1);
    } catch {
      // Safe fallback
    }
  }
}

export const cosmicSound = new CosmicSoundEngine();
