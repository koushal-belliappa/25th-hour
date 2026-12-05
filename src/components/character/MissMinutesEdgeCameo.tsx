import { useCallback, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import {
  EDGE_CAMEO_QUIPS,
  EdgeCameoCue,
  PROTOCOL_REACTIONS,
} from '../../data/dialogue';
import { useExperience } from '../../context/ExperienceContext';
import { MissMinutesAnimationState } from '../../scenes/MissMinutes/MissMinutes3D';
import { MissMinutesFallback } from './MissMinutesFallback';

export type ProtocolAlertKind = keyof typeof PROTOCOL_REACTIONS;

export function triggerMissMinutesProtocolAlert(kind: ProtocolAlertKind): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<ProtocolAlertKind>('mm:protocol-alert', { detail: kind }));
}

const PLAYFUL_CRT_STATES: MissMinutesAnimationState[] = [
  'Waving',
  'Peeking',
  'Laughing',
  'Waving',
];

const STERN_CRT_STATES: MissMinutesAnimationState[] = ['Pointing', 'Landing'];

interface MissMinutesEdgeCameoProps {
  webglSupported?: boolean;
}

export function MissMinutesEdgeCameo(_props: MissMinutesEdgeCameoProps) {
  const { state, effectiveReducedMotion } = useExperience();
  const [cueIdx, setCueIdx] = useState<number>(0);
  const [reactionCue, setReactionCue] = useState<EdgeCameoCue | null>(null);
  const [visible, setVisible] = useState<boolean>(false);
  const [hoverPaused, setHoverPaused] = useState<boolean>(false);
  const [dismissedUntilScroll, setDismissedUntilScroll] = useState<boolean>(false);
  const [motionStep, setMotionStep] = useState<number>(0);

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

  // Initial welcome edge CRT peek shortly after entering homepage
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

  // Cycle animated expressions/gestures inside the CRT monitor while peeking
  useEffect(() => {
    if (!visible || effectiveReducedMotion) return;
    const animTimer = window.setInterval(() => {
      setMotionStep((n) => n + 1);
    }, 920);
    return () => window.clearInterval(animTimer);
  }, [visible, effectiveReducedMotion]);

  // Cycle peeking cleanly across right / left / top / bottom edges when not hovered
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

  // Trigger fresh edge peeks across scroll bands + stern animation on fast scrolling or restricted actions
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

  const isStern = Boolean(activeCue.stern);
  const crtStates = isStern ? STERN_CRT_STATES : PLAYFUL_CRT_STATES;
  const animatedPose: MissMinutesAnimationState = effectiveReducedMotion
    ? activeCue.pose
    : crtStates[motionStep % crtStates.length];

  return (
    <aside
      className={`edge-cameo-dock edge-${activeCue.edge} ${visible ? 'is-peeking' : 'is-tucked'} ${
        isStern ? 'is-stern' : ''
      }`}
      data-edge={activeCue.edge}
      aria-label="Miss Minutes edge cameo"
      aria-hidden={!visible}
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => setHoverPaused(false)}
    >
      <div className="edge-cameo-crt-frame">
        <button
          type="button"
          className="edge-cameo-crt-trigger"
          tabIndex={visible ? 0 : -1}
          aria-label="Miss Minutes CRT monitor cameo — tap to pop from another edge"
          onClick={() => triggerNextPeek()}
        >
          <div className="edge-cameo-figure">
            <MissMinutesFallback
              animationState={animatedPose}
              speaking={!isStern && animatedPose === 'Laughing'}
              crtMonitor
              animated={!effectiveReducedMotion}
              stern={isStern}
              className="edge-cameo-svg"
            />
          </div>
        </button>

        <button
          type="button"
          className="edge-cameo-close"
          aria-label="Tuck Miss Minutes back"
          tabIndex={visible ? 0 : -1}
          onClick={() => {
            setVisible(false);
            setReactionCue(null);
            setDismissedUntilScroll(true);
          }}
        >
          <X size={13} aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
