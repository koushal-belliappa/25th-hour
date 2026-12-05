import { VOICE_TUNING } from '../../data/dialogue';

export type SoundEffectKind =
  | 'tick'
  | 'gear'
  | 'drawer'
  | 'portal'
  | 'typewriter'
  | 'paper'
  | 'printer'
  | 'stamp'
  | 'glitch'
  | 'bounce'
  | 'fragment'
  | 'secret';

class SoundEngine {
  private audioCtx: AudioContext | null = null;
  private ambientMaster: GainNode | null = null;
  private ambientOscs: OscillatorNode[] = [];
  private ambientWarmFilter: BiquadFilterNode | null = null;
  private sessionId = 0;
  private activeTimers = new Set<number>();
  private pendingResolvers = new Set<(res: 'done' | 'cancelled') => void>();
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private paused = false;
  private cachedVoices: SpeechSynthesisVoice[] = [];
  private isTabHidden = false;
  private currentVolume = 0.85;
  private soundOn = false;

  constructor() {
    if (typeof window !== 'undefined') {
      if ('speechSynthesis' in window) {
        const updateVoices = () => {
          try {
            this.cachedVoices = window.speechSynthesis.getVoices();
          } catch {
            this.cachedVoices = [];
          }
        };
        updateVoices();
        window.speechSynthesis.addEventListener?.('voiceschanged', updateVoices);
      }

      // Unlock WebAudio cleanly on first Android / iOS touch gesture when audio is enabled
      const unlockOnGesture = () => {
        if (this.soundOn && this.audioCtx?.state === 'suspended') {
          void this.audioCtx.resume().catch(() => {});
        }
      };
      window.addEventListener('touchstart', unlockOnGesture, { passive: true });
      window.addEventListener('pointerdown', unlockOnGesture, { passive: true });

      document.addEventListener('visibilitychange', () => {
        this.isTabHidden = document.hidden;
        if (document.hidden) {
          this.pauseAmbientForVisibility(true);
          try {
            window.speechSynthesis?.pause();
          } catch {
            // ignore
          }
        } else {
          if (this.soundOn && this.audioCtx?.state === 'suspended') {
            void this.audioCtx.resume().catch(() => {});
          }
          this.pauseAmbientForVisibility(false);
          if (!this.paused) {
            try {
              window.speechSynthesis?.resume();
            } catch {
              // ignore
            }
          }
        }
      });
    }
  }

  private pauseAmbientForVisibility(hidden: boolean) {
    if (!this.ambientMaster || !this.audioCtx) return;
    try {
      const target = hidden || !this.soundOn ? 0.0001 : 0.025 * this.currentVolume;
      this.ambientMaster.gain.setTargetAtTime(target, this.audioCtx.currentTime, 0.25);
    } catch {
      // ignore
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    try {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      if (!this.audioCtx) this.audioCtx = new Ctx();
      if (this.audioCtx.state === 'suspended') {
        void this.audioCtx.resume();
      }
      return this.audioCtx;
    } catch {
      return null;
    }
  }

  public unlock(): void {
    this.ensureContext();
  }

  public syncSettings(soundEnabled: boolean, volume: number): void {
    const wasSoundOn = this.soundOn;
    this.soundOn = soundEnabled;
    this.currentVolume = Math.max(0, Math.min(1, volume));

    if (!soundEnabled) {
      if (wasSoundOn) {
        this.stopSpeech();
      }
      this.stopAmbient();
      return;
    }

    this.startAmbient();
  }

  public setMirrorWarmth(warmth01: number): void {
    if (!this.ambientWarmFilter || !this.audioCtx) return;
    try {
      const freq = 320 + Math.max(0, Math.min(1, warmth01)) * 680;
      this.ambientWarmFilter.frequency.setTargetAtTime(freq, this.audioCtx.currentTime, 0.15);
    } catch {
      // ignore
    }
  }

  private startAmbient(): void {
    if (this.ambientMaster || this.isTabHidden) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    try {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(540, ctx.currentTime);

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.gain.linearRampToValueAtTime(0.024 * this.currentVolume, ctx.currentTime + 1.2);

      filter.connect(master);
      master.connect(ctx.destination);

      [130.81, 196.0, 261.63].forEach((freq) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        osc.connect(filter);
        osc.start();
        this.ambientOscs.push(osc);
      });

      this.ambientWarmFilter = filter;
      this.ambientMaster = master;
    } catch {
      // ignore
    }
  }

  private stopAmbient(): void {
    this.ambientOscs.forEach((o) => {
      try {
        o.stop();
        o.disconnect();
      } catch {
        // ignore
      }
    });
    this.ambientOscs = [];
    if (this.ambientMaster) {
      try {
        this.ambientMaster.disconnect();
      } catch {
        // ignore
      }
      this.ambientMaster = null;
      this.ambientWarmFilter = null;
    }
  }

  public playSfx(kind: SoundEffectKind, overrideEnabled?: boolean): void {
    const enabled = overrideEnabled ?? this.soundOn;
    if (!enabled || this.isTabHidden || typeof window === 'undefined') return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const vol = Math.max(0.05, this.currentVolume);
    try {
      const now = ctx.currentTime;
      const makeOsc = (
        type: OscillatorType,
        fStart: number,
        fEnd: number,
        dur: number,
        gainPeak: number,
        offset = 0
      ) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(fStart, now + offset);
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, fEnd), now + offset + dur);
        gain.gain.setValueAtTime(gainPeak * vol, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.0005, now + offset + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + dur + 0.01);
      };

      switch (kind) {
        case 'tick':
          makeOsc('triangle', 1020, 260, 0.032, 0.05);
          break;
        case 'gear':
          makeOsc('triangle', 320, 140, 0.06, 0.045);
          makeOsc('sine', 640, 480, 0.04, 0.025, 0.03);
          break;
        case 'drawer':
          makeOsc('triangle', 175, 82, 0.19, 0.09);
          makeOsc('sine', 420, 280, 0.08, 0.04, 0.14);
          break;
        case 'portal':
          makeOsc('sine', 293.66, 587.33, 0.65, 0.07);
          makeOsc('sine', 440, 880, 0.72, 0.045, 0.08);
          break;
        case 'typewriter':
          makeOsc('square', 920, 180, 0.026, 0.035);
          break;
        case 'paper':
          makeOsc('triangle', 480, 240, 0.12, 0.045);
          break;
        case 'printer':
          [0, 0.08, 0.16, 0.24].forEach((off) => makeOsc('square', 460, 170, 0.05, 0.04, off));
          break;
        case 'stamp':
          makeOsc('sine', 190, 56, 0.14, 0.16);
          makeOsc('triangle', 540, 190, 0.05, 0.06, 0.02);
          break;
        case 'glitch':
          [0, 0.055, 0.11].forEach((off, idx) =>
            makeOsc('sawtooth', idx % 2 === 0 ? 780 : 210, 320, 0.045, 0.06, off)
          );
          break;
        case 'bounce':
          makeOsc('sine', 175, 58, 0.16, 0.13);
          break;
        case 'fragment':
          [784, 1046.5, 1318.5].forEach((f, idx) => makeOsc('sine', f, f, 0.42, 0.07, idx * 0.065));
          break;
        case 'secret':
          [523.25, 659.25, 783.99, 1046.5, 1567.98].forEach((f, idx) =>
            makeOsc('sine', f, f, 0.68, 0.075, idx * 0.08)
          );
          break;
      }
    } catch {
      // ignore audio context errors
    }
  }

  public isSpeechSupported(): boolean {
    return (
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      typeof SpeechSynthesisUtterance !== 'undefined'
    );
  }

  private pickVoice(): SpeechSynthesisVoice | null {
    if (!this.isSpeechSupported()) return null;
    try {
      const v = window.speechSynthesis.getVoices();
      if (v.length > 0) this.cachedVoices = v;
    } catch {
      // ignore
    }
    const english = this.cachedVoices.filter((v) => v.lang.toLowerCase().startsWith('en'));
    const pool = english.length > 0 ? english : this.cachedVoices;
    for (const hint of VOICE_TUNING.preferredHints) {
      const match = pool.find((v) => v.name.toLowerCase().includes(hint.toLowerCase()));
      if (match) return match;
    }
    return pool[0] ?? null;
  }

  public wait(ms: number): Promise<'done' | 'cancelled'> {
    const sid = this.sessionId;
    return new Promise((resolve) => {
      let settled = false;
      const done = (res: 'done' | 'cancelled') => {
        if (settled) return;
        settled = true;
        this.pendingResolvers.delete(done);
        resolve(res);
      };
      this.pendingResolvers.add(done);
      const id = window.setTimeout(() => {
        this.activeTimers.delete(id);
        done(sid === this.sessionId ? 'done' : 'cancelled');
      }, ms);
      this.activeTimers.add(id);
    });
  }

  public stopSpeech(): void {
    this.sessionId += 1;
    for (const id of this.activeTimers) {
      window.clearTimeout(id);
    }
    this.activeTimers.clear();
    if (this.currentUtterance) {
      this.currentUtterance.onend = null;
      this.currentUtterance.onerror = null;
      this.currentUtterance = null;
    }
    if (this.isSpeechSupported()) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    const resolvers = Array.from(this.pendingResolvers);
    this.pendingResolvers.clear();
    resolvers.forEach((r) => r('cancelled'));
  }

  public setPaused(pause: boolean): void {
    this.paused = pause;
    if (!this.isSpeechSupported()) return;
    try {
      if (pause) window.speechSynthesis.pause();
      else window.speechSynthesis.resume();
    } catch {
      // ignore
    }
  }

  public speakLine(
    text: string,
    options: {
      voiced: boolean;
      silentDurationMs?: number;
      onSpeakingChange?: (speaking: boolean) => void;
    }
  ): Promise<'done' | 'cancelled'> {
    this.stopSpeech();
    const sid = this.sessionId;
    const silentMs = options.silentDurationMs ?? Math.max(2200, Math.min(4800, text.length * 52));

    if (!options.voiced || !this.isSpeechSupported()) {
      options.onSpeakingChange?.(false);
      return this.wait(silentMs);
    }

    return new Promise((resolve) => {
      let settled = false;
      const startedAt = performance.now();

      const finish = (res: 'done' | 'cancelled') => {
        if (settled) return;
        settled = true;
        this.pendingResolvers.delete(cancelCb);
        options.onSpeakingChange?.(false);
        resolve(res);
      };
      const cancelCb = () => finish('cancelled');
      this.pendingResolvers.add(cancelCb);

      try {
        const utt = new SpeechSynthesisUtterance(text);
        const voice = this.pickVoice();
        if (voice) utt.voice = voice;
        utt.lang = voice?.lang || 'en-US';
        utt.pitch = VOICE_TUNING.pitch;
        utt.rate = VOICE_TUNING.rate;
        utt.volume = this.currentVolume;
        this.currentUtterance = utt;

        // Subtle phosphor CRT chirp before Miss Minutes begins speaking
        this.playSfx('portal', this.soundOn);

        options.onSpeakingChange?.(true);

        const watchdog = window.setTimeout(() => {
          this.activeTimers.delete(watchdog);
          finish(sid === this.sessionId ? 'done' : 'cancelled');
        }, silentMs + 4200);
        this.activeTimers.add(watchdog);

        const handleEnd = (hadError: boolean) => {
          if (settled || sid !== this.sessionId) return;
          window.clearTimeout(watchdog);
          this.activeTimers.delete(watchdog);
          options.onSpeakingChange?.(false);
          const elapsed = performance.now() - startedAt;
          if (hadError || elapsed < 350) {
            const rem = Math.max(0, silentMs - elapsed);
            const tId = window.setTimeout(() => {
              this.activeTimers.delete(tId);
              finish(sid === this.sessionId ? 'done' : 'cancelled');
            }, rem);
            this.activeTimers.add(tId);
          } else {
            const tId = window.setTimeout(() => {
              this.activeTimers.delete(tId);
              finish(sid === this.sessionId ? 'done' : 'cancelled');
            }, 220);
            this.activeTimers.add(tId);
          }
        };

        utt.onend = () => handleEnd(false);
        utt.onerror = () => handleEnd(true);
        window.speechSynthesis.speak(utt);

        const stallCheck = window.setTimeout(() => {
          this.activeTimers.delete(stallCheck);
          if (
            !settled &&
            sid === this.sessionId &&
            !window.speechSynthesis.speaking &&
            !window.speechSynthesis.pending &&
            !this.paused
          ) {
            handleEnd(true);
          }
        }, 900);
        this.activeTimers.add(stallCheck);
      } catch {
        options.onSpeakingChange?.(false);
        const tId = window.setTimeout(() => {
          this.activeTimers.delete(tId);
          finish(sid === this.sessionId ? 'done' : 'cancelled');
        }, silentMs);
        this.activeTimers.add(tId);
      }
    });
  }
}

export const soundEngine = new SoundEngine();
