import type { AmbientSoundProfile } from '../types/chronos';

interface AmbientNodeBundle {
  gain: GainNode;
  stop: () => void;
}

export class ChronosSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private masterVolume = 0.55;
  private ambientEnabled = true;
  private sfxEnabled = true;
  private currentProfile: AmbientSoundProfile = 'facility';
  private activeAmbient: AmbientNodeBundle | null = null;
  private unlocked = false;

  public unlock(): boolean {
    if (typeof window === 'undefined') return false;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return false;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.masterVolume * 0.45;
        this.masterGain.connect(this.ctx.destination);

        this.ambientBus = this.ctx.createGain();
        this.ambientBus.gain.value = this.ambientEnabled ? 1.0 : 0.0;
        this.ambientBus.connect(this.masterGain);

        this.sfxBus = this.ctx.createGain();
        this.sfxBus.gain.value = this.sfxEnabled ? 1.0 : 0.0;
        this.sfxBus.connect(this.masterGain);

        this.noiseBuffer = this.createPinkNoiseBuffer(this.ctx);
      }

      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      this.unlocked = true;
      if (this.ambientEnabled && !this.activeAmbient) {
        this.startProfile(this.currentProfile);
      }
      return true;
    } catch {
      return false;
    }
  }

  public isUnlocked(): boolean {
    return this.unlocked;
  }

  public setSettings(volume: number, ambient: boolean, sfx: boolean): void {
    this.masterVolume = Math.max(0, Math.min(1, volume));
    this.ambientEnabled = ambient;
    this.sfxEnabled = sfx;

    if (!this.ctx || !this.masterGain || !this.ambientBus || !this.sfxBus) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(this.masterVolume * 0.45, now, 0.08);
    this.ambientBus.gain.setTargetAtTime(this.ambientEnabled ? 1.0 : 0.0, now, 0.15);
    this.sfxBus.gain.setTargetAtTime(this.sfxEnabled ? 1.0 : 0.0, now, 0.05);

    if (this.ambientEnabled && !this.activeAmbient && this.unlocked) {
      this.startProfile(this.currentProfile);
    } else if (!this.ambientEnabled && this.activeAmbient) {
      const old = this.activeAmbient;
      this.activeAmbient = null;
      setTimeout(() => old.stop(), 350);
    }
  }

  public setAmbientProfile(profile: AmbientSoundProfile): void {
    if (profile === this.currentProfile && this.activeAmbient) return;
    this.currentProfile = profile;
    if (!this.unlocked || !this.ambientEnabled) return;
    this.startProfile(profile);
  }

  private createPinkNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const output = buffer.getChannelData(0);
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
      output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.06;
      b6 = white * 0.115926;
    }
    return buffer;
  }

  private startProfile(profile: AmbientSoundProfile): void {
    if (!this.ctx || !this.ambientBus || !this.noiseBuffer) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    if (this.activeAmbient) {
      const prev = this.activeAmbient;
      prev.gain.gain.setTargetAtTime(0.0001, now, 0.35);
      setTimeout(() => prev.stop(), 1400);
    }

    const groupGain = ctx.createGain();
    groupGain.gain.setValueAtTime(0.0001, now);
    groupGain.gain.setTargetAtTime(0.32, now, 0.65);
    groupGain.connect(this.ambientBus);

    const stoppables: Array<{ stop: () => void }> = [];
    const intervals: number[] = [];

    const addNoiseLayer = (filterFreq: number, q: number, level: number, lfoRate = 0.12, lfoDepth = 80) => {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer!;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = filterFreq;
      filter.Q.value = q;

      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = lfoRate;
      lfoGain.gain.value = lfoDepth;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      const g = ctx.createGain();
      g.gain.value = level;

      src.connect(filter);
      filter.connect(g);
      g.connect(groupGain);

      src.start();
      lfo.start();
      stoppables.push(src, lfo);
    };

    const addDrone = (freq: number, type: OscillatorType, level: number) => {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.value = freq;
      const g = ctx.createGain();
      g.gain.value = level;
      osc.connect(g);
      g.connect(groupGain);
      osc.start();
      stoppables.push(osc);
    };

    switch (profile) {
      case 'facility':
        addDrone(55, 'sine', 0.16);
        addDrone(110, 'triangle', 0.05);
        addDrone(220, 'sine', 0.03);
        addNoiseLayer(340, 2.2, 0.12, 0.09, 60);
        break;
      case 'prehistoric':
        addNoiseLayer(280, 1.1, 0.35, 0.11, 110);
        addNoiseLayer(640, 2.5, 0.12, 0.25, 160);
        addDrone(73.4, 'sine', 0.05);
        break;
      case 'egypt':
        // Desert wind + subtle Nile water murmur
        addNoiseLayer(420, 1.4, 0.36, 0.08, 170);
        addNoiseLayer(1150, 3.0, 0.08, 0.35, 220);
        addDrone(98, 'sine', 0.05);
        break;
      case 'greece':
        addNoiseLayer(360, 1.2, 0.24, 0.14, 100);
        addDrone(146.8, 'sine', 0.04);
        addDrone(220, 'sine', 0.025);
        break;
      case 'rome':
        addNoiseLayer(310, 1.0, 0.28, 0.1, 90);
        addDrone(82.4, 'sine', 0.07);
        break;
      case 'medieval': {
        addNoiseLayer(300, 1.3, 0.3, 0.13, 120);
        addDrone(65.4, 'sine', 0.05);
        const bellTimer = window.setInterval(() => {
          if (this.ambientEnabled && this.unlocked) {
            this.triggerSoftBell(293.66, 0.045);
          }
        }, 9000);
        intervals.push(bellTimer);
        break;
      }
      case 'renaissance':
        addNoiseLayer(380, 1.6, 0.18, 0.1, 70);
        addDrone(130.81, 'sine', 0.05);
        addDrone(196, 'sine', 0.035);
        break;
      case 'industrial': {
        addNoiseLayer(220, 0.9, 0.32, 0.45, 90);
        addNoiseLayer(1600, 2.2, 0.08, 0.75, 320);
        addDrone(58, 'sawtooth', 0.028);
        const steamTimer = window.setInterval(() => {
          if (this.ambientEnabled && this.unlocked) {
            this.triggerSteamPulse();
          }
        }, 2800);
        intervals.push(steamTimer);
        break;
      }
      case 'worldwar':
        addNoiseLayer(240, 1.5, 0.28, 0.07, 65);
        addDrone(55, 'sine', 0.08);
        break;
      case 'modern':
        addNoiseLayer(180, 1.4, 0.22, 0.09, 45);
        addDrone(110, 'sine', 0.06);
        addDrone(164.8, 'sine', 0.03);
        break;
      case 'future':
        addDrone(65.4, 'sine', 0.12);
        addDrone(130.8, 'sine', 0.06);
        addDrone(196, 'triangle', 0.03);
        addDrone(293.6, 'sine', 0.025);
        addNoiseLayer(520, 3.2, 0.08, 0.15, 140);
        break;
    }

    this.activeAmbient = {
      gain: groupGain,
      stop: () => {
        intervals.forEach((id) => clearInterval(id));
        stoppables.forEach((s) => {
          try {
            s.stop();
          } catch {
            // ignore already stopped
          }
        });
        groupGain.disconnect();
      }
    };
  }

  private triggerSoftBell(freq: number, level: number): void {
    if (!this.ctx || !this.ambientBus) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(level, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);
    osc.connect(g);
    g.connect(this.ambientBus);
    osc.start(now);
    osc.stop(now + 3.5);
  }

  private triggerSteamPulse(): void {
    if (!this.ctx || !this.ambientBus || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 1200;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.055, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.7);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.ambientBus);
    src.start(now);
    src.stop(now + 0.75);
  }

  public playActivate(): void {
    if (!this.unlock() || !this.sfxEnabled || !this.ctx || !this.sfxBus) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const g = ctx.createGain();
    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(110, now);
    osc1.frequency.exponentialRampToValueAtTime(440, now + 1.15);
    osc2.frequency.setValueAtTime(165, now);
    osc2.frequency.exponentialRampToValueAtTime(660, now + 1.15);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.22, now + 0.2);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);

    osc1.connect(g);
    osc2.connect(g);
    g.connect(this.sfxBus);
    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 1.55);
    osc2.stop(now + 1.55);
  }

  public playTransition(): void {
    if (!this.unlock() || !this.sfxEnabled || !this.ctx || !this.sfxBus || !this.noiseBuffer) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Sweeping air/portal wash
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.8;
    filter.frequency.setValueAtTime(180, now);
    filter.frequency.exponentialRampToValueAtTime(1600, now + 0.65);
    filter.frequency.exponentialRampToValueAtTime(220, now + 1.5);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.26, now + 0.35);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.55);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.sfxBus);
    src.start(now);
    src.stop(now + 1.6);

    // Arrival harmonic chime
    const chime = ctx.createOscillator();
    const cg = ctx.createGain();
    chime.type = 'sine';
    chime.frequency.setValueAtTime(523.25, now + 0.85);
    cg.gain.setValueAtTime(0.0001, now + 0.85);
    cg.gain.exponentialRampToValueAtTime(0.11, now + 0.92);
    cg.gain.exponentialRampToValueAtTime(0.0001, now + 1.9);
    chime.connect(cg);
    cg.connect(this.sfxBus);
    chime.start(now + 0.85);
    chime.stop(now + 1.95);
  }

  public playSelectObject(): void {
    if (!this.unlock() || !this.sfxEnabled || !this.ctx || !this.sfxBus) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const notes = [587.33, 880];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      const t = now + idx * 0.06;
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.11, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
      osc.connect(g);
      g.connect(this.sfxBus!);
      osc.start(t);
      osc.stop(t + 0.48);
    });
  }

  public playHover(): void {
    if (!this.unlocked || !this.sfxEnabled || !this.ctx || !this.sfxBus) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(920, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.03, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
    osc.connect(g);
    g.connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  public playClick(): void {
    if (!this.unlock() || !this.sfxEnabled || !this.ctx || !this.sfxBus) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.05);
    g.gain.setValueAtTime(0.06, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
    osc.connect(g);
    g.connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  public dispose(): void {
    if (this.activeAmbient) {
      this.activeAmbient.stop();
      this.activeAmbient = null;
    }
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}

export const soundEngine = new ChronosSoundEngine();
