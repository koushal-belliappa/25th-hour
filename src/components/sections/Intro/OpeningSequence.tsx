import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Pause,
  Play,
  RotateCcw,
  ArrowRight,
  Captions,
  Sparkles,
} from 'lucide-react';
import { INTRO_DIALOGUE, LOKI_VARIANT_NOTE } from '../../../data/dialogue';
import { useExperience } from '../../../context/ExperienceContext';
import { soundEngine } from '../../audio/soundEngine';
import { IntroClockScene, IntroStagePhase } from '../../../scenes/Clock/IntroClockScene';
import { MissMinutesFallback } from '../../character/MissMinutesFallback';
import { WebGLErrorBoundary } from '../../ui/WebGLErrorBoundary';

interface OpeningSequenceProps {
  isOpen: boolean;
  webglSupported: boolean;
  replayToken: number;
  startVoiced: boolean;
  onHearMissMinutes: () => void;
  onComplete: (viaSkip: boolean, scrollTargetId?: string) => void;
}

/** Minimalist glowing SVG icon of Loki's horned silhouette inside the Temporal Breach Rift Badge */
function LokiHornsRiftIcon() {
  return (
    <svg
      viewBox="0 0 64 48"
      className="loki-horns-svg"
      aria-hidden="true"
    >
      <path
        d="M19 36 C12 24 8 11 16 4 C15 14 19 22 25 27 L32 25 L39 27 C45 22 49 14 48 4 C56 11 52 24 45 36 L41 42 L32 39 L23 42 Z"
        fill="rgba(16, 185, 129, 0.24)"
        stroke="#10b981"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="33" r="3.2" fill="#34d399" />
    </svg>
  );
}

export function OpeningSequence({
  isOpen,
  webglSupported,
  replayToken,
  startVoiced,
  onHearMissMinutes,
  onComplete,
}: OpeningSequenceProps) {
  const { state, effectiveReducedMotion, updateState } = useExperience();

  const [phase, setPhase] = useState<IntroStagePhase>('counting');
  const [seconds, setSeconds] = useState<number>(55);
  const [captionIndex, setCaptionIndex] = useState<number>(-1);
  const [speaking, setSpeaking] = useState<boolean>(false);
  const [paused, setPaused] = useState<boolean>(false);
  const [hologramMode, setHologramMode] = useState<boolean>(true);
  const [perspective, setPerspective] = useState<'tva' | 'loki'>('tva');
  const [sequenceStartMs, setSequenceStartMs] = useState<number>(() => performance.now());

  const runIdRef = useRef<number>(0);
  const sectionRef = useRef<HTMLElement>(null);
  const hearBtnRef = useRef<HTMLButtonElement>(null);
  const pausedRef = useRef<boolean>(paused);
  pausedRef.current = paused;
  const voicedRef = useRef<boolean>(startVoiced && state.soundEnabled && state.voiceEnabled);
  voicedRef.current = startVoiced && state.soundEnabled && state.voiceEnabled;
  const soundEnabledRef = useRef<boolean>(state.soundEnabled);
  soundEnabledRef.current = state.soundEnabled;

  const waitWhileUnpaused = useCallback(async (ms: number, runId: number): Promise<boolean> => {
    let remaining = ms;
    const step = 100;
    while (remaining > 0) {
      if (runIdRef.current !== runId) return false;
      if (!pausedRef.current) {
        const chunk = Math.min(step, remaining);
        await new Promise<void>((r) => window.setTimeout(r, chunk));
        if (runIdRef.current !== runId) return false;
        remaining -= chunk;
      } else {
        await new Promise<void>((r) => window.setTimeout(r, 100));
      }
    }
    return runIdRef.current === runId;
  }, []);

  useEffect(() => {
    if (!isOpen) {
      runIdRef.current += 1;
      soundEngine.stopSpeech();
      setSpeaking(false);
      return;
    }

    const myRun = runIdRef.current + 1;
    runIdRef.current = myRun;
    setPaused(false);
    setCaptionIndex(-1);
    setSpeaking(false);
    setPhase('counting');
    setSeconds(55);
    setSequenceStartMs(performance.now());

    const run = async () => {
      // Sacred Timeline ticks 23:59:55..58 -> 23:59:59
      for (let s = 55; s <= 59; s += 1) {
        if (runIdRef.current !== myRun) return;
        setSeconds(s);
        if (soundEnabledRef.current) soundEngine.playSfx('tick');
        if (!(await waitWhileUnpaused(effectiveReducedMotion ? 110 : 220, myRun))) return;
      }

      // At 24:00:00: Emerald-green energy slash (#10B981) splits the Sacred Timeline
      setPhase('anomaly');
      if (soundEnabledRef.current) soundEngine.playSfx('glitch');
      if (!(await waitWhileUnpaused(effectiveReducedMotion ? 320 : 620, myRun))) return;

      // Opens into the glowing 60-minute pocket (24:00:01) with Loki horned rift badge
      setPhase('reveal25');
      if (soundEnabledRef.current) soundEngine.playSfx('portal');
      if (!(await waitWhileUnpaused(effectiveReducedMotion ? 320 : 580, myRun))) return;

      // Miss Minutes pops in with expressive clock-hand eyebrows & white gloves
      setPhase('falling');
      if (soundEnabledRef.current) soundEngine.playSfx('bounce');
      if (!(await waitWhileUnpaused(effectiveReducedMotion ? 260 : 750, myRun))) return;

      // Interactive Hero state ("Loki Broke the 24-Hour Clock. Claim Your 25th.")
      setPhase('dialogue');
      for (let i = 0; i < INTRO_DIALOGUE.lines.length; i += 1) {
        if (runIdRef.current !== myRun) return;
        setCaptionIndex(i);
        while (pausedRef.current && runIdRef.current === myRun) {
          await new Promise((r) => window.setTimeout(r, 100));
        }
        if (runIdRef.current !== myRun) return;

        const outcome = await soundEngine.speakLine(INTRO_DIALOGUE.lines[i], {
          voiced: voicedRef.current,
          silentDurationMs: effectiveReducedMotion ? 1400 : i === 0 ? 4400 : 2600,
          onSpeakingChange: (val) => {
            if (runIdRef.current === myRun) setSpeaking(val);
          },
        });
        if (runIdRef.current !== myRun) return;
        if (outcome === 'cancelled' && runIdRef.current === myRun) {
          await waitWhileUnpaused(900, myRun);
        }
      }
    };

    void run();

    return () => {
      runIdRef.current += 1;
      soundEngine.stopSpeech();
    };
  }, [isOpen, replayToken, effectiveReducedMotion, waitWhileUnpaused]);

  if (!isOpen) return null;

  const currentCaption =
    captionIndex >= 0 ? INTRO_DIALOGUE.lines[captionIndex] : '';

  const handleTogglePause = () => {
    const next = !paused;
    setPaused(next);
    soundEngine.setPaused(next);
  };

  const handleStepIntoHour = () => {
    runIdRef.current += 1;
    soundEngine.stopSpeech();
    soundEngine.playSfx('portal', state.soundEnabled);
    setSpeaking(false);
    onComplete(false, 'rules-possibilities-chapter');
  };

  const handleSkip = () => {
    runIdRef.current += 1;
    soundEngine.stopSpeech();
    setSpeaking(false);
    onComplete(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (effectiveReducedMotion || !sectionRef.current || e.pointerType === 'touch') return;
    const rect = sectionRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    sectionRef.current.style.setProperty('--intro-px', nx.toFixed(3));
    sectionRef.current.style.setProperty('--intro-py', ny.toFixed(3));
  };

  const resetPointerTilt = () => {
    sectionRef.current?.style.setProperty('--intro-px', '0');
    sectionRef.current?.style.setProperty('--intro-py', '0');
  };

  const isBreachOrLater =
    phase === 'anomaly' ||
    phase === 'reveal25' ||
    phase === 'falling' ||
    phase === 'landing' ||
    phase === 'confused' ||
    phase === 'dialogue' ||
    phase === 'portal';

  const isPocketOpen =
    phase === 'reveal25' ||
    phase === 'falling' ||
    phase === 'landing' ||
    phase === 'confused' ||
    phase === 'dialogue' ||
    phase === 'portal';

  const showMissMinutes =
    phase === 'falling' ||
    phase === 'landing' ||
    phase === 'confused' ||
    phase === 'dialogue' ||
    phase === 'portal';

  const digitalReadout = isPocketOpen
    ? '24:00:01'
    : phase === 'anomaly'
      ? '24:00:00'
      : `23:59:${String(seconds).padStart(2, '0')}`;

  const fallbackStage = (
    <div className={`opening-svg-fallback ${isPocketOpen ? 'is-revealed-25' : ''}`}>
      <div className="fallback-3d-floor" aria-hidden="true" />
      <div className="fallback-gyro-stage" aria-hidden="true">
        <div className="gyro-ring gyro-ring-1" />
        <div className="gyro-ring gyro-ring-2" />
        <div className="gyro-ring gyro-ring-3" />
      </div>
      {showMissMinutes && (
        <MissMinutesFallback
          animationState={phase === 'confused' ? 'Thinking' : speaking ? 'Speaking' : 'Waving'}
          speaking={speaking}
          crtMonitor
          animated={!effectiveReducedMotion}
          className="opening-fallback-char"
          label="Miss Minutes waving beside the emerald temporal breach"
        />
      )}
    </div>
  );

  return (
    <section
      ref={sectionRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointerTilt}
      className={`opening-sequence ${phase === 'anomaly' ? 'is-anomaly' : ''} ${
        phase === 'portal' ? 'is-exiting' : ''
      } ${isPocketOpen ? 'is-portal-open' : ''}`}
      aria-label="Opening sequence: TVA TemPad OS, Loki's Emerald Breach, and Miss Minutes"
      role="region"
    >
      <div className="opening-tva-grid" aria-hidden="true" />
      <div className="opening-film-grain" aria-hidden="true" />
      <div className="opening-3d-vignette" aria-hidden="true" />

      {/* Top TVA Brutalist TemPad Status Bar */}
      <div className="opening-hud-top">
        <div className="opening-tempad-bar" role="status">
          <span className="tempad-dot" aria-hidden="true" />
          <span>TIME VARIANCE AUTHORITY // TEMPAD OS v25.0 // FOR ALL TIME. ALWAYS.</span>
        </div>

        <div className="opening-utility-controls">
          <button
            type="button"
            className="btn-engraved-sm"
            onClick={handleTogglePause}
            aria-pressed={paused}
          >
            {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
            <span>{paused ? 'Resume' : 'Pause'}</span>
          </button>

          <button
            type="button"
            className="btn-engraved-sm"
            onClick={() => {
              soundEngine.unlock();
              updateState((prev) => ({
                ...prev,
                soundEnabled: !prev.soundEnabled,
              }));
            }}
            aria-pressed={state.soundEnabled}
          >
            {state.soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
            <span>{state.soundEnabled ? 'Sound: On' : 'Mute'}</span>
          </button>

          <button
            type="button"
            className="btn-engraved-sm"
            onClick={() =>
              updateState((prev) => ({ ...prev, captionsEnabled: !prev.captionsEnabled }))
            }
            aria-pressed={state.captionsEnabled}
          >
            <Captions size={14} aria-hidden="true" />
            <span>{state.captionsEnabled ? 'Captions: On' : 'Captions: Off'}</span>
          </button>

          {webglSupported && (
            <button
              type="button"
              className="btn-engraved-sm"
              onClick={() => setHologramMode((h) => !h)}
              aria-pressed={hologramMode}
            >
              <span>{hologramMode ? 'Hologram: On' : 'Hologram: Off'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Horizontal Golden Sacred Timeline Filament + Live Digital Readout + Emerald Breach Slash */}
      <div className="sacred-timeline-hud">
        <div className="sacred-timeline-readout-row">
          <span className="sacred-filament-label">SACRED TIMELINE FILAMENT</span>
          <strong
            className={`sacred-digital-readout ${
              phase === 'anomaly' ? 'is-breach' : isPocketOpen ? 'is-pocket' : ''
            }`}
            aria-live="polite"
          >
            {digitalReadout}
          </strong>
        </div>

        <div
          className={`sacred-filament-track ${isBreachOrLater ? 'is-split' : ''}`}
          aria-hidden="true"
        >
          <span className="filament-beam filament-left" />
          <span className="filament-pocket-gap">
            {isPocketOpen && <span className="pocket-60m-label">+60:00 POCKET OPEN</span>}
          </span>
          <span className="filament-beam filament-right" />
          {isBreachOrLater && <span className="loki-emerald-slash" />}
        </div>
      </div>

      {/* 3D Canvas Stage */}
      <div className="opening-3d-viewport">
        {webglSupported ? (
          <WebGLErrorBoundary fallback={fallbackStage}>
            <IntroClockScene
              phase={phase}
              seconds={seconds}
              speaking={speaking}
              reducedMotion={effectiveReducedMotion}
              hologramMode={hologramMode}
              sequenceStartMs={sequenceStartMs}
            />
          </WebGLErrorBoundary>
        ) : (
          fallbackStage
        )}

        {/* 24:00:00 -> 24:00:01 Emerald Rift Diagnostic & Loki Horned Silhouette Badge */}
        {(phase === 'anomaly' || phase === 'reveal25') && (
          <div className="anomaly-banner-overlay" role="status" aria-live="polite">
            <div className="loki-rift-badge">
              <LokiHornsRiftIcon />
              <div className="loki-rift-meta">
                <p className="anomaly-line-1">TEMPORAL ANOMALY DETECTED</p>
                <p className="anomaly-line-2">UNREGISTERED TIME DISCOVERED</p>
                <p className="anomaly-line-3">+60 MINUTES · EMERALD RIFT {digitalReadout}</p>
              </div>
            </div>
            {phase === 'reveal25' && <div className="anomaly-reveal-25">24:00:01</div>}
          </div>
        )}

        {/* Interactive Perspective Glassmorphic Intro Card (TVA Orientation vs Loki's Variant Note) */}
        {showMissMinutes && (
          <div
            className={`glassmorphic-intro-hero ${perspective === 'loki' ? 'is-loki-mode' : ''}`}
          >
            <div className="intro-perspective-top">
              <span className="loki-mini-rift-pill">
                <LokiHornsRiftIcon />
                <span>BREACH 24:00:01</span>
              </span>

              <div
                className="intro-perspective-switch"
                role="tablist"
                aria-label="Intro story perspective toggle"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={perspective === 'tva'}
                  className={`perspective-pill-btn ${perspective === 'tva' ? 'is-active' : ''}`}
                  onClick={() => {
                    soundEngine.playSfx('tick', state.soundEnabled);
                    setPerspective('tva');
                  }}
                >
                  TVA Orientation
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={perspective === 'loki'}
                  className={`perspective-pill-btn is-loki ${
                    perspective === 'loki' ? 'is-active' : ''
                  }`}
                  onClick={() => {
                    soundEngine.playSfx('portal', state.soundEnabled);
                    setPerspective('loki');
                  }}
                >
                  Loki&apos;s Variant Note
                </button>
              </div>
            </div>

            <span className="glass-badge">
              {perspective === 'loki'
                ? LOKI_VARIANT_NOTE.badge
                : 'TVA ORIENTATION // MISS MINUTES GUIDE'}
            </span>
            <h2 className="glass-intro-headline">
              Loki Broke the 24-Hour Clock. Claim Your 25th.
            </h2>

            {perspective === 'tva' ? (
              <p className="glass-intro-sub">
                <strong>Miss Minutes:</strong> “Well, sugar, Loki just tore clean past 24:00:00—and I&apos;m here to guide you through your brand-new extra 60 minutes without melting the timeline!”
              </p>
            ) : (
              <div className="loki-variant-note-body">
                <p className="glass-intro-sub">“{LOKI_VARIANT_NOTE.note}”</p>
                <span className="loki-variant-signature">{LOKI_VARIANT_NOTE.signature}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Glassmorphic Speech Card & Interactive Hero Controls */}
      <div className="opening-hud-bottom">
        {state.captionsEnabled && (
          <div className="vintage-speech-bubble" role="status" aria-live="polite">
            {currentCaption ? (
              <p>
                <strong className="bubble-speaker">Miss Minutes:</strong> “{currentCaption}”
              </p>
            ) : (
              <p className="bubble-hint">
                {phase === 'counting'
                  ? `Sacred Timeline steady at 23:59:${String(seconds).padStart(2, '0')} — approaching midnight threshold…`
                  : phase === 'anomaly'
                    ? '24:00:00 — Emerald energy slash tears open the Sacred Timeline!'
                    : phase === 'reveal25'
                      ? '24:00:01 — A 60-minute emerald pocket opens inside the rift!'
                      : 'Miss Minutes pops in beside the breach to start your orientation!'}
              </p>
            )}
          </div>
        )}

        <div className="opening-cta-group" role="group" aria-label="Introduction actions">
          <button
            type="button"
            className="btn-emerald-amber-cta"
            onClick={handleStepIntoHour}
          >
            <Sparkles size={16} aria-hidden="true" />
            <span>STEP INTO THE 25TH HOUR</span>
          </button>

          <button
            ref={hearBtnRef}
            type="button"
            className="btn-clockwork"
            onClick={() => {
              soundEngine.unlock();
              onHearMissMinutes();
            }}
          >
            <Volume2 size={17} aria-hidden="true" />
            <span>Hear Miss Minutes</span>
          </button>

          <button
            type="button"
            className="btn-brass-engraved"
            onClick={() => onHearMissMinutes()}
          >
            <RotateCcw size={15} aria-hidden="true" />
            <span>Replay</span>
          </button>

          <button
            type="button"
            className="btn-brass-engraved"
            onClick={handleSkip}
          >
            <span>Skip Introduction</span>
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
