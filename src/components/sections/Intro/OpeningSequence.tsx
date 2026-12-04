import { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, Pause, Play, RotateCcw, ArrowRight, Captions } from 'lucide-react';
import { INTRO_DIALOGUE } from '../../../data/dialogue';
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
  onComplete: (viaSkip: boolean) => void;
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
  const [bounceStartMs, setBounceStartMs] = useState<number>(() => performance.now());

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
    const step = 120;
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

    const run = async () => {
      // Count 23:59:55 -> 23:59:59
      for (let s = 55; s <= 59; s += 1) {
        if (runIdRef.current !== myRun) return;
        setSeconds(s);
        if (soundEnabledRef.current) soundEngine.playSfx('tick');
        if (!(await waitWhileUnpaused(effectiveReducedMotion ? 160 : 420, myRun))) return;
      }

      // 23:59:59 Anomaly
      setPhase('anomaly');
      if (soundEnabledRef.current) soundEngine.playSfx('glitch');
      if (!(await waitWhileUnpaused(effectiveReducedMotion ? 500 : 1250, myRun))) return;

      // 25 + Golden Portal Reveal
      setPhase('reveal25');
      if (soundEnabledRef.current) soundEngine.playSfx('portal');
      if (!(await waitWhileUnpaused(effectiveReducedMotion ? 450 : 1100, myRun))) return;

      // Miss Minutes Falling onto vintage green cabinet
      setPhase('falling');
      setBounceStartMs(performance.now());
      if (!(await waitWhileUnpaused(effectiveReducedMotion ? 260 : 720, myRun))) return;

      setPhase('landing');
      if (soundEnabledRef.current) soundEngine.playSfx('bounce');
      if (!(await waitWhileUnpaused(effectiveReducedMotion ? 260 : 620, myRun))) return;

      // Confused -> recovery -> cheerful wave
      setPhase('confused');
      if (!(await waitWhileUnpaused(effectiveReducedMotion ? 260 : 650, myRun))) return;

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
          silentDurationMs: effectiveReducedMotion ? 1300 : 2100,
          onSpeakingChange: (val) => {
            if (runIdRef.current === myRun) setSpeaking(val);
          },
        });
        if (runIdRef.current !== myRun) return;
        if (outcome === 'cancelled' && runIdRef.current === myRun) {
          await waitWhileUnpaused(1100, myRun);
        }
      }

      setPhase('portal');
      if (!(await waitWhileUnpaused(effectiveReducedMotion ? 300 : 750, myRun))) return;

      if (runIdRef.current === myRun) {
        onComplete(false);
      }
    };

    void run();

    return () => {
      runIdRef.current += 1;
      soundEngine.stopSpeech();
    };
  }, [isOpen, replayToken, effectiveReducedMotion, waitWhileUnpaused, onComplete]);

  if (!isOpen) return null;

  const currentCaption =
    captionIndex >= 0 ? INTRO_DIALOGUE.lines[captionIndex] : '';

  const handleTogglePause = () => {
    const next = !paused;
    setPaused(next);
    soundEngine.setPaused(next);
  };

  const handleSkip = () => {
    runIdRef.current += 1;
    soundEngine.stopSpeech();
    setSpeaking(false);
    onComplete(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (effectiveReducedMotion || !sectionRef.current) return;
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

  const isRevealed25 =
    phase === 'reveal25' ||
    phase === 'falling' ||
    phase === 'landing' ||
    phase === 'confused' ||
    phase === 'dialogue' ||
    phase === 'portal';

  const fallbackStage = (
    <div className={`opening-svg-fallback ${isRevealed25 ? 'is-revealed-25' : ''}`}>
      <div className="fallback-3d-floor" aria-hidden="true" />
      <div className="fallback-gyro-stage" aria-hidden="true">
        <div className="gyro-ring gyro-ring-1" />
        <div className="gyro-ring gyro-ring-2" />
        <div className="gyro-ring gyro-ring-3" />
      </div>
      <div className={`fallback-digital-clock ${phase === 'anomaly' ? 'is-splitting' : ''}`}>
        {isRevealed25 ? '24:00:25' : `23:59:${String(seconds).padStart(2, '0')}`}
      </div>
      {(phase === 'dialogue' || phase === 'landing' || phase === 'confused' || phase === 'falling') && (
        <MissMinutesFallback
          animationState={phase === 'confused' ? 'Thinking' : speaking ? 'Speaking' : 'Waving'}
          speaking={speaking}
          crtMonitor
          className="opening-fallback-char"
          label="Miss Minutes waving on vintage green filing cabinet"
        />
      )}
    </div>
  );

  return (
    <section
      ref={sectionRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointerTilt}
      className={`opening-sequence ${phase === 'anomaly' ? 'is-anomaly' : ''} ${phase === 'portal' ? 'is-exiting' : ''} ${isRevealed25 ? 'is-portal-open' : ''}`}
      aria-label="Opening sequence: The Midnight Anomaly and Miss Minutes' Grand Entrance"
      role="region"
    >
      <div className="opening-film-grain" aria-hidden="true" />
      <div className="opening-3d-vignette" aria-hidden="true" />

      <div className="opening-hud-top">
        <div className="opening-chapter-tag">
          <span className="brass-dot" aria-hidden="true" />
          <span>
            {phase === 'counting' || phase === 'anomaly' || phase === 'reveal25'
              ? 'CHAPTER 00 · THE MIDNIGHT ANOMALY'
              : 'CHAPTER 01 · MEET MISS MINUTES'}
          </span>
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

      {/* 3D Canvas Stage */}
      <div className="opening-3d-viewport">
        {webglSupported ? (
          <WebGLErrorBoundary fallback={fallbackStage}>
            <IntroClockScene
              phase={phase}
              seconds={seconds}
              speaking={speaking}
              reducedMotion={effectiveReducedMotion}
              bounceStartMs={bounceStartMs}
              hologramMode={hologramMode}
            />
          </WebGLErrorBoundary>
        ) : (
          fallbackStage
        )}

        {/* Anomaly Diagnostic Overlay */}
        {(phase === 'anomaly' || phase === 'reveal25') && (
          <div className="anomaly-banner-overlay" role="status" aria-live="polite">
            <p className="anomaly-line-1">TEMPORAL ANOMALY DETECTED</p>
            <p className="anomaly-line-2">UNREGISTERED TIME DISCOVERED</p>
            <p className="anomaly-line-3">+60 MINUTES</p>
            {phase === 'reveal25' && <div className="anomaly-reveal-25">25</div>}
          </div>
        )}
      </div>

      {/* Bottom Vintage Speech Bubble & Primary Controls */}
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
                  ? `Clock approaching midnight: 23:59:${String(seconds).padStart(2, '0')}`
                  : phase === 'anomaly'
                    ? 'A hidden digit breaks through 23:59:59…'
                    : phase === 'reveal25'
                      ? 'Golden portal opens — Hour 25 revealed.'
                      : 'Miss Minutes drops onto the archival cabinet!'}
              </p>
            )}
          </div>
        )}

        <div className="opening-cta-group" role="group" aria-label="Introduction actions">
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
