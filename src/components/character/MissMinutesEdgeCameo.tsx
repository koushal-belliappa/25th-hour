import { useCallback, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { X, Volume2 } from 'lucide-react';
import { EDGE_CAMEO_QUIPS, EdgeCameoCue } from '../../data/dialogue';
import { useExperience } from '../../context/ExperienceContext';
import { MissMinutes3D } from '../../scenes/MissMinutes/MissMinutes3D';
import { MissMinutesFallback } from './MissMinutesFallback';
import { WebGLErrorBoundary } from '../ui/WebGLErrorBoundary';
import { soundEngine } from '../audio/soundEngine';

interface MissMinutesEdgeCameoProps {
  webglSupported: boolean;
}

function EdgeCameo3DRig({
  pose,
  speaking,
  reducedMotion,
  edge,
}: {
  pose: EdgeCameoCue['pose'];
  speaking: boolean;
  reducedMotion: boolean;
  edge: EdgeCameoCue['edge'];
}) {
  // Angle Miss Minutes slightly inward depending on which screen edge she pops out of
  const yaw = edge === 'left' ? 0.34 : edge === 'right' ? -0.34 : 0;
  const roll = edge === 'top' ? 0.14 : 0;

  return (
    <>
      <ambientLight intensity={0.95} color="#fff2dd" />
      <directionalLight position={[1.8, 2.5, 3.2]} intensity={1.7} color="#fff7ea" />
      <pointLight position={[-1.4, 0.8, 1.8]} intensity={4.5} color="#ff9635" />
      <group position={[0, -0.82, 0]} rotation={[0, yaw, roll]}>
        <MissMinutes3D
          animationState={speaking ? 'Speaking' : pose}
          speaking={speaking}
          reducedMotion={reducedMotion}
          scale={0.95}
        />
      </group>
    </>
  );
}

export function MissMinutesEdgeCameo({ webglSupported }: MissMinutesEdgeCameoProps) {
  const { state, effectiveReducedMotion } = useExperience();
  const [cueIdx, setCueIdx] = useState<number>(0);
  const [visible, setVisible] = useState<boolean>(false);
  const [speaking, setSpeaking] = useState<boolean>(false);
  const [hoverPaused, setHoverPaused] = useState<boolean>(false);
  const [dismissedUntilScroll, setDismissedUntilScroll] = useState<boolean>(false);
  const lastScrollEdgeTriggerRef = useRef<number>(0);

  const currentCue = EDGE_CAMEO_QUIPS[cueIdx % EDGE_CAMEO_QUIPS.length];

  const triggerNextPeek = useCallback((specificIdx?: number) => {
    setDismissedUntilScroll(false);
    setCueIdx((prev) =>
      typeof specificIdx === 'number'
        ? specificIdx % EDGE_CAMEO_QUIPS.length
        : (prev + 1) % EDGE_CAMEO_QUIPS.length
    );
    setVisible(true);
  }, []);

  // Initial welcome edge peek shortly after entering homepage + periodic reappearances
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
      } else {
        triggerNextPeek();
      }
    }, duration);

    return () => window.clearTimeout(timer);
  }, [visible, hoverPaused, dismissedUntilScroll, state.guideHidden, triggerNextPeek]);

  // Also trigger a fresh edge peek when crossing major homepage vertical scroll bands
  useEffect(() => {
    if (state.guideHidden) return;

    const onScroll = () => {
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

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [state.guideHidden, triggerNextPeek]);

  if (state.guideHidden) return null;

  const handleSpeakQuip = () => {
    soundEngine.unlock();
    soundEngine.playSfx('portal', state.soundEnabled);
    void soundEngine.speakLine(currentCue.line, {
      voiced: state.soundEnabled && state.voiceEnabled,
      silentDurationMs: 2600,
      onSpeakingChange: setSpeaking,
    });
  };

  return (
    <aside
      className={`edge-cameo-dock edge-${currentCue.edge} ${visible ? 'is-peeking' : 'is-tucked'}`}
      aria-label="Miss Minutes edge cameo"
      aria-hidden={!visible}
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => setHoverPaused(false)}
    >
      <div className="edge-cameo-inner interactive-3d-surface">
        <div className="edge-cameo-figure" aria-hidden="true">
          {webglSupported && visible ? (
            <WebGLErrorBoundary
              fallback={
                <MissMinutesFallback
                  animationState={speaking ? 'Speaking' : currentCue.pose}
                  speaking={speaking}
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
                  pose={currentCue.pose}
                  speaking={speaking}
                  reducedMotion={effectiveReducedMotion}
                  edge={currentCue.edge}
                />
              </Canvas>
            </WebGLErrorBoundary>
          ) : (
            <MissMinutesFallback
              animationState={speaking ? 'Speaking' : currentCue.pose}
              speaking={speaking}
              className="edge-cameo-svg"
            />
          )}
        </div>

        <div className="edge-cameo-bubble">
          <div className="edge-cameo-top">
            <span className="edge-cameo-tag">MISS MINUTES · {currentCue.edge.toUpperCase()} EDGE</span>
            <button
              type="button"
              className="edge-cameo-close"
              aria-label="Tuck Miss Minutes back"
              tabIndex={visible ? 0 : -1}
              onClick={() => {
                setVisible(false);
                setDismissedUntilScroll(true);
                soundEngine.stopSpeech();
              }}
            >
              <X size={13} aria-hidden="true" />
            </button>
          </div>
          <p className="edge-cameo-text">“{currentCue.line}”</p>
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
          </div>
        </div>
      </div>
    </aside>
  );
}
