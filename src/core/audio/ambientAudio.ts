/**
 * Synthèse audio 100 % Web Audio API :
 * - Ambiance douce de brise dans le feuillage (bruit rose filtré + LFO lent)
 * - Retours sonores doux (notes sinusoïdales très brèves, jamais criardes)
 * Aucun fichier audio externe ou sous licence requis.
 */

type AudioContextCtor = typeof AudioContext;

function getAudioContextConstructor(): AudioContextCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as Window & { webkitAudioContext?: AudioContextCtor };
  return window.AudioContext ?? win.webkitAudioContext ?? null;
}

class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private source: AudioBufferSourceNode | null = null;
  private lfo: OscillatorNode | null = null;
  private masterGain: GainNode | null = null;
  private running = false;

  private ensureContext(): AudioContext | null {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => undefined);
      }
      return this.ctx;
    }
    const Ctor = getAudioContextConstructor();
    if (!Ctor) return null;
    try {
      this.ctx = new Ctor();
      return this.ctx;
    } catch {
      return null;
    }
  }

  private createPinkNoiseBuffer(ctx: AudioContext, seconds = 4): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const channel = buffer.getChannelData(0);

    // Filtre de Paul Kellet pour approximer un bruit rose doux (-3 dB/octave)
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
      b6 = white * 0.115926;
      channel[i] = Math.max(-1, Math.min(1, pink));
    }
    return buffer;
  }

  isRunning(): boolean {
    return this.running;
  }

  startAmbient(): boolean {
    if (this.running) return true;
    const ctx = this.ensureContext();
    if (!ctx) return false;

    try {
      const source = ctx.createBufferSource();
      source.buffer = this.createPinkNoiseBuffer(ctx, 4);
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 420;
      filter.Q.value = 0.7;

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.11;

      const lfoDepth = ctx.createGain();
      lfoDepth.gain.value = 140;

      const masterGain = ctx.createGain();
      const now = ctx.currentTime;
      masterGain.gain.setValueAtTime(0.0001, now);
      masterGain.gain.linearRampToValueAtTime(0.06, now + 0.8);

      lfo.connect(lfoDepth);
      lfoDepth.connect(filter.frequency);

      source.connect(filter);
      filter.connect(masterGain);
      masterGain.connect(ctx.destination);

      source.start(now);
      lfo.start(now);

      this.source = source;
      this.lfo = lfo;
      this.masterGain = masterGain;
      this.running = true;
      return true;
    } catch {
      this.running = false;
      return false;
    }
  }

  stopAmbient(): void {
    if (!this.running) return;
    this.running = false;

    const ctx = this.ctx;
    const source = this.source;
    const lfo = this.lfo;
    const gain = this.masterGain;

    this.source = null;
    this.lfo = null;
    this.masterGain = null;

    if (!ctx || !gain) return;
    try {
      const now = ctx.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.linearRampToValueAtTime(0.0001, now + 0.3);
      source?.stop(now + 0.35);
      lfo?.stop(now + 0.35);
    } catch {
      // Ignoré
    }
  }

  playSoftTap(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(390, now + 0.06);
      gain.gain.setValueAtTime(0.035, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.08);
    } catch {
      // Ignoré
    }
  }

  playSoftChime(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const notes = [523.25, 659.25];
      notes.forEach((freq, idx) => {
        const start = ctx.currentTime + idx * 0.085;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(0.04, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.28);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.3);
      });
    } catch {
      // Ignoré
    }
  }
}

export const ambientAudio = new AmbientAudioEngine();
