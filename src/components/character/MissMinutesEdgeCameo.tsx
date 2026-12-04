import { useCallback, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { X, Volume2, Monitor } from 'lucide-react';
import {
  EDGE_CAMEO_QUIPS,
  EdgeCameoCue,
  PROTOCOL_REACTIONS,
} from '../../data/dialogue';
import { useExperience } from '../../context/ExperienceContext';
import { MissMinutes3D } from '../../scenes/MissMinutes/MissMinutes3D';
import { MissMinutesFallback } from './MissMinutesFallback';
import { WebGLErrorBoundary } from '../ui/WebGLErrorBoundary';
import { soundEngine } from '../audio/soundEngine';

export type ProtocolAlertKind = keyof typeof PROTOCOL_REACTIONS;

export function triggerMissMinutesProtocolAlert(kind: ProtocolAlertKind): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<ProtocolAlertKind>('mm:protocol-alert', { detail: kind }));
}

interface MissMinutesEdgeCameoProps {
  webglSupported: boolean;
}

function EdgeCameo3DRig({
  pose,
  speaking,
  reducedMotion,
  edge,
  displayMode,
  stern,
}: {
  pose: EdgeCameoCue['pose'];
  speaking: boolean;
  reducedMotion: boolean;
  edge: EdgeCameoCue['edge'];
  displayMode: 'hologram' | 'physical';
  stern?: boolean;
}) {
  const yaw = edge === 'left' ? 0.34 : edge === 'right' ? -0.34 : 0;
  const roll = edge === 'top' ? 0.14 : 0;

  return (
    <>
      <ambientLight intensity={0.95} color="#fff2dd" />
      <directionalLight position={[1.8, 2.5, 3.2]} intensity={1.7} color="#fff7ea" />
      <pointLight position={[-1.4, 0.8, 1.8]} intensity={5.2} color="#ff9e00" />
      <group position={[0, -0.82, 0]} rotation={[0, yaw, roll]}>
        <MissMinutes3D
          animationState={speaking ? 'Speaking' : pose}
          speaking={speaking}
          reducedMotion={reducedMotion}
          displayMode={displayMode}
          stern={stern}
          scale={0.95}
        />
      </group>
    </>
  );
}

export function MissMinutesEdgeCameo({ webglSupported }: MissMinutesEdgeCameoProps) {
  const { state, effectiveReducedMotion } = useExperience();
  const [cueIdx, setCueIdx] = useState<number>(0);
  const [reactionCue, setReactionCue] = useState<EdgeCameoCue | null>(null);
  const [visible, setVisible] = useState<boolean>(false);
  const [speaking, setSpeaking] = useState<boolean>(false);
  const [hoverPaused, setHoverPaused] = useState<boolean>(false);
  const [dismissedUntilScroll, setDismissedUntilScroll] = useState<boolean>(false);
  const [formatMode, setFormatMode] = useState<'hologram' | 'crt'>(
    webglSupported ? 'hologram' : 'crt'
  );

  const lastScrollEdgeTriggerRef = useRef<number>(0);
  const scrollSampleRef = useRef<{ y: number; ts: number }>({ y: 0, ts: 0 });
  const lastAlertByKindRef = useRef<Partial<Record<ProtocolAlertKind, number>>>({});

  const activeCue: EdgeCameoCue =
    reactionCue ?? EDGE_CAMEO_QUIPS[cueIdx % EDGE_CAMEO_QUIPS.length];

  const triggerNextPeek = useCallback((specificIdx?: number) => {
    setReactionCue(null);
    setDismissedUntilScroll(false);
    setCueIdx((prev) =>
      typeof specificIdx === 'number'
        ? specificIdx % EDGE_CAMEO_QUIPS.length
        : (prev + 1) % EDGE_CAMEO_QUIPS.length
    );
    setVisible(true);
  }, []);

  const triggerReaction = useCallback(
    (kind: ProtocolAlertKind) => {
      if (state.guideHidden) return;
      const now = Date.now();
      const prevTs = lastAlertByKindRef.current[kind] ?? 0;
      if (kind !== 'empty-field' && now - prevTs < 5000) return;
      lastAlertByKindRef.current[kind] = now;
      const spec = PROTOCOL_REACTIONS[kind];
      setReactionCue({ id: `alert-${kind}`, ...spec });
      setDismissedUntilScroll(false);
      setVisible(true);
    },
    [state.guideHidden]
  );

  // Initial welcome edge peek shortly after entering homepage
  useEffect(() => {
    if (state.guideHidden) {
      setVisible(false);
      return;
    }

    const firstDelay = effectiveReducedMotion ? 1600 : 1200;
    const initTimer = window.setTimeout(() => {
      setVisible(true);
    }, firstDelay);

    return () => window.clearTimeout(initTimer);
  }, [state.guideHidden, effectiveReducedMotion]);

  // Cycle visibility cleanly across top / right / bottom / left edges when not hovered
  useEffect(() => {
    if (state.guideHidden || dismissedUntilScroll || hoverPaused) return;

    const duration = visible ? 6200 : 4200;
    const timer = window.setTimeout(() => {
      if (visible) {
        setVisible(false);
        setReactionCue(null);
      } else {
        triggerNextPeek();
      }
    }, duration);

    return () => window.clearTimeout(timer);
  }, [visible, hoverPaused, dismissedUntilScroll, state.guideHidden, triggerNextPeek]);

  // Trigger fresh edge peeks across scroll bands + detect overly fast reading scroll
  useEffect(() => {
    if (state.guideHidden) return;

    const onScroll = () => {
      const now = performance.now();
      const prev = scrollSampleRef.current;
      const dy = Math.abs((window.scrollY || 0) - prev.y);
      const dt = Math.max(16, now - prev.ts);
      const velocity = (dy / dt) * 1000;

      if (prev.ts > 0 && dy > 280 && velocity > 2400 && !effectiveReducedMotion) {
        triggerReaction('fast-scroll');
      }
      scrollSampleRef.current = { y: window.scrollY || 0, ts: now };

      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const ratio = window.scrollY / maxScroll;
      const band = ratio < 0.25 ? 0 : ratio < 0.5 ? 1 : ratio < 0.78 ? 2 : 3;

      if (band !== lastScrollEdgeTriggerRef.current && window.scrollY > 120) {
        lastScrollEdgeTriggerRef.current = band;
        triggerNextPeek(band);
      }
    };

    const onProtocolAlert = (e: Event) => {
      const custom = e as CustomEvent<ProtocolAlertKind>;
      if (custom.detail && PROTOCOL_REACTIONS[custom.detail]) {
        triggerReaction(custom.detail);
      }
    };

    const onMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('.btn-reset-exp')) {
        triggerReaction('restricted-hover');
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('mm:protocol-alert', onProtocolAlert);
    window.addEventListener('mouseover', onMouseOver, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('mm:protocol-alert', onProtocolAlert);
      window.removeEventListener('mouseover', onMouseOver);
    };
  }, [state.guideHidden, effectiveReducedMotion, triggerNextPeek, triggerReaction]);

  if (state.guideHidden) return null;

  const handleSpeakQuip = () => {
    soundEngine.unlock();
    soundEngine.playSfx('portal', state.soundEnabled);
    void soundEngine.speakLine(activeCue.line, {
      voiced: state.soundEnabled && state.voiceEnabled,
      silentDurationMs: 2600,
      onSpeakingChange: setSpeaking,
    });
  };

  const use3DHologram = webglSupported && formatMode === 'hologram' && visible;

  return (
    <aside
      className={`edge-cameo-dock edge-${activeCue.edge} ${visible ? 'is-peeking' : 'is-tucked'} ${
        activeCue.stern ? 'is-stern' : ''
      }`}
      aria-label="Miss Minutes edge cameo"
      aria-hidden={!visible}
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => setHoverPaused(false)}
    >
      <div className="edge-cameo-inner interactive-3d-surface">
        <div className="edge-cameo-figure" aria-hidden="true">
          {use3DHologram ? (
            <WebGLErrorBoundary
              fallback={
                <MissMinutesFallback
                  animationState={speaking ? 'Speaking' : activeCue.pose}
                  speaking={speaking}
                  crtMonitor
                  stern={activeCue.stern}
                  className="edge-cameo-svg"
                />
              }
            >
              <Canvas
                dpr={[1, 1.4]}
                camera={{ position: [0, 0.08, 2.75], fov: 36 }}
                gl={{ alpha: true, antialias: true }}
                style={{ width: '100%', height: '100%' }}
              >
                <EdgeCameo3DRig
                  pose={activeCue.pose}
                  speaking={speaking}
                  reducedMotion={effectiveReducedMotion}
                  edge={activeCue.edge}
                  displayMode="hologram"
                  stern={activeCue.stern}
                />
              </Canvas>
            </WebGLErrorBoundary>
          ) : (
            <MissMinutesFallback
              animationState={speaking ? 'Speaking' : activeCue.pose}
              speaking={speaking}
              crtMonitor
              stern={activeCue.stern}
              className="edge-cameo-svg"
            />
          )}
        </div>

        <div className="edge-cameo-bubble">
          <div className="edge-cameo-top">
            <span className="edge-cameo-tag">
              MISS MINUTES · {activeCue.edge.toUpperCase()} EDGE
            </span>
            <button
              type="button"
              className="edge-cameo-close"
              aria-label="Tuck Miss Minutes back"
              tabIndex={visible ? 0 : -1}
              onClick={() => {
                setVisible(false);
                setReactionCue(null);
                setDismissedUntilScroll(true);
                soundEngine.stopSpeech();
              }}
            >
              <X size={13} aria-hidden="true" />
            </button>
          </div>
          <p className="edge-cameo-text">“{activeCue.line}”</p>
          <div className="edge-cameo-actions">
            <button
              type="button"
              className="btn-engraved-sm"
              tabIndex={visible ? 0 : -1}
              onClick={handleSpeakQuip}
            >
              <Volume2 size={12} aria-hidden="true" />
              <span>Hear line</span>
            </button>
            <button
              type="button"
              className="btn-engraved-sm"
              tabIndex={visible ? 0 : -1}
              onClick={() => triggerNextPeek()}
            >
              <span>Pop another edge</span>
            </button>
            {webglSupported && (
              <button
                type="button"
                className="btn-engraved-sm"
                tabIndex={visible ? 0 : -1}
                onClick={() => setFormatMode((m) => (m === 'hologram' ? 'crt' : 'hologram'))}
              >
                <Monitor size={12} aria-hidden="true" />
                <span>{formatMode === 'hologram' ? 'CRT Mode' : 'Hologram 3D'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}
