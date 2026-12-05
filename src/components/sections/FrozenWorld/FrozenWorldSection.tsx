import { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Pause, Play } from 'lucide-react';
import { useExperience } from '../../../context/ExperienceContext';
import { WORLD_DIALOGUE } from '../../../data/dialogue';
import { useNearViewport, useSectionScrollProgress } from '../../../hooks/useViewportHooks';
import { WebGLErrorBoundary } from '../../ui/WebGLErrorBoundary';
import { getPreferredCanvasDpr } from '../../../utils/webgl';
import { MissMinutesFallback, RuleCornerHologram } from '../../character/MissMinutesFallback';

function MiniatureCityScene({
  frozen,
  reducedMotion,
}: {
  frozen: boolean;
  reducedMotion: boolean;
}) {
  const trainRef = useRef<THREE.Group>(null);
  const rainRefs = useRef<Array<THREE.Mesh | null>>([]);
  const simTimeRef = useRef(0);

  useFrame((_, delta) => {
    if (!frozen && !reducedMotion) {
      simTimeRef.current += Math.min(delta, 0.05);
    }
    const t = simTimeRef.current;
    if (trainRef.current) {
      trainRef.current.position.x = ((t * 1.1) % 6) - 3;
    }
    rainRefs.current.forEach((m, idx) => {
      if (!m) return;
      m.position.y = 2.4 - ((idx * 0.35 + t * 2.2) % 2.6);
    });
  });

  return (
    <>
      <ambientLight intensity={0.48} color="#96ad9f" />
      <directionalLight position={[3, 4, 3]} intensity={1.4} color="#f4e7ce" />
      {/* Warm golden lights inside chosen 25th-hour rooms */}
      <pointLight position={[-1.2, 0.6, 0.8]} intensity={frozen ? 5.5 : 1.5} color="#ff9635" />
      <pointLight position={[1.1, 0.7, 0.8]} intensity={frozen ? 5.5 : 1.5} color="#d4a64e" />

      {/* Ground Base */}
      <mesh position={[0, -0.6, 0]} receiveShadow>
        <boxGeometry args={[6.5, 0.2, 3.2]} />
        <meshStandardMaterial color="#091c17" roughness={0.8} />
      </mesh>

      {/* City Buildings (Dining Room, Artist Studio, Window Apartment) */}
      {[
        { x: -1.65, h: 1.3, warm: true },
        { x: -0.75, h: 1.75, warm: false },
        { x: 0.25, h: 1.4, warm: true },
        { x: 1.25, h: 1.9, warm: true },
        { x: 2.1, h: 1.2, warm: false },
      ].map((b, idx) => (
        <group key={idx} position={[b.x, -0.5 + b.h / 2, -0.3]}>
          <mesh castShadow>
            <boxGeometry args={[0.72, b.h, 0.72]} />
            <meshStandardMaterial color="#193b2d" roughness={0.65} />
          </mesh>
          <mesh position={[0, 0.1, 0.37]}>
            <planeGeometry args={[0.38, 0.42]} />
            <meshStandardMaterial
              color={b.warm ? '#ff9635' : '#254a3a'}
              emissive={b.warm ? '#ff9635' : '#000000'}
              emissiveIntensity={frozen && b.warm ? 1.8 : 0.35}
            />
          </mesh>
        </group>
      ))}

      {/* Park Trees */}
      {[-2.35, -0.25, 1.75].map((tx, idx) => (
        <group key={idx} position={[tx, -0.35, 0.75]}>
          <mesh position={[0, 0, 0]}>
            <cylinderGeometry args={[0.04, 0.05, 0.3, 8]} />
            <meshStandardMaterial color="#b87333" />
          </mesh>
          <mesh position={[0, 0.28, 0]}>
            <coneGeometry args={[0.22, 0.45, 10]} />
            <meshStandardMaterial color="#193b2d" />
          </mesh>
        </group>
      ))}

      {/* Miniature Train */}
      <group ref={trainRef} position={[0, -0.4, 0.95]}>
        <mesh>
          <boxGeometry args={[0.95, 0.2, 0.24]} />
          <meshStandardMaterial color="#d4a64e" metalness={0.75} roughness={0.28} />
        </mesh>
      </group>

      {/* Rain streaks that freeze mid-air */}
      {Array.from({ length: 18 }, (_, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            rainRefs.current[idx] = el;
          }}
          position={[((idx % 9) - 4) * 0.65, 1, 0.5]}
        >
          <boxGeometry args={[0.015, 0.14, 0.015]} />
          <meshBasicMaterial color={frozen ? '#f4e7ce' : '#8cb8a8'} transparent opacity={0.65} />
        </mesh>
      ))}
    </>
  );
}

export function FrozenWorldSection({ webglSupported }: { webglSupported: boolean }) {
  const { effectiveReducedMotion } = useExperience();
  const sectionRef = useRef<HTMLElement>(null);
  const scrollProg = useSectionScrollProgress(sectionRef);
  const nearViewport = useNearViewport(sectionRef, '300px');
  const [manualFreeze, setManualFreeze] = useState<boolean | null>(null);

  const isFrozen = manualFreeze !== null ? manualFreeze : scrollProg >= 0.35;

  return (
    <section
      id="world-chapter"
      ref={sectionRef}
      className="workshop-chapter-section world-chapter"
      aria-labelledby="world-heading"
    >
      <div className="container world-grid">
        <div className="world-3d-stage">
          {webglSupported && nearViewport ? (
            <WebGLErrorBoundary fallback={<div className="world-static-card">Miniature 24:00 City</div>}>
              <Canvas
                dpr={getPreferredCanvasDpr()}
                camera={{ position: [0, 0.95, 4.4], fov: 40 }}
                gl={{ alpha: true, antialias: true }}
                style={{ width: '100%', height: '100%' }}
              >
                <MiniatureCityScene frozen={isFrozen} reducedMotion={effectiveReducedMotion} />
              </Canvas>
            </WebGLErrorBoundary>
          ) : (
            <div className="world-static-card">
              <span>{isFrozen ? 'TIME SUSPENDED · WARM ROOMS LIT' : 'MIDNIGHT CITY MOVING'}</span>
            </div>
          )}
          <div className="world-status-chip">
            {isFrozen ? 'WORLD FROZEN · 24:00–25:00' : '23:59:58 · APPROACHING MIDNIGHT'}
          </div>
        </div>

        <div className="world-copy-col">
          <span className="chapter-eyebrow">CHAPTER FOUR · A WORLD BETWEEN SECONDS</span>
          <h2 id="world-heading" className="chapter-headline">
            THE WORLD CAN WAIT.
            <span className="headline-accent-line">YOUR LIFE DOESN&apos;T HAVE TO.</span>
          </h2>

          <ol className="three-steps-list glass-rule-card">
            <RuleCornerHologram animationState="Pointing" />
            <li>
              <strong>01 · Midnight arrives.</strong> Ordinary traffic, rain, and ticking alarms pause cleanly at 23:59:59.
            </li>
            <li>
              <strong>02 · The hidden hour opens.</strong> Golden light fills family dining rooms, artist studios, and quiet windows.
            </li>
            <li>
              <strong>03 · You enjoy sixty additional minutes before tomorrow begins.</strong>
            </li>
          </ol>

          <p className="metaphor-note">
            Note: The frozen city is a poetic visual metaphor—inside the 25th hour, people still communicate, cook, create, and spend time together unhurriedly.
          </p>

          <div className="world-actions">
            <button
              type="button"
              className="btn-brass-engraved"
              onClick={() => setManualFreeze(!isFrozen)}
            >
              {isFrozen ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
              <span>{isFrozen ? 'Resume City Motion' : 'Freeze Ordinary World'}</span>
            </button>
          </div>

          <div className="miss-minutes-speech-card">
            <div className="mm-mini-avatar" aria-hidden="true">
              <MissMinutesFallback animationState="Idle" compact />
            </div>
            <div>
              <span className="mm-speech-tag">MISS MINUTES</span>
              <p>“{WORLD_DIALOGUE.lines[0]}”</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
