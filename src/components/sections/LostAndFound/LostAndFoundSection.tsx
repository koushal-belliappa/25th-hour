import { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { FolderOpen, Sparkles } from 'lucide-react';
import { useExperience } from '../../../context/ExperienceContext';
import { CABINET_DIALOGUE } from '../../../data/dialogue';
import { useNearViewport, useSectionScrollProgress } from '../../../hooks/useViewportHooks';
import { MissMinutes3D, MissMinutesAnimationState } from '../../../scenes/MissMinutes/MissMinutes3D';
import { MissMinutesFallback } from '../../character/MissMinutesFallback';
import { WebGLErrorBoundary } from '../../ui/WebGLErrorBoundary';
import { soundEngine } from '../../audio/soundEngine';
import { getPreferredCanvasDpr } from '../../../utils/webgl';

function SignatureCabinetScene({
  openProgress,
  reducedMotion,
}: {
  openProgress: number;
  reducedMotion: boolean;
}) {
  const camRef = useRef<THREE.Group>(null);
  const drawer25Ref = useRef<THREE.Group>(null);
  const trayRef = useRef<THREE.Group>(null);
  const interiorLightRef = useRef<THREE.PointLight>(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    // Scroll 20% -> 60%: camera rotates ~10 degrees
    const rotAmt = THREE.MathUtils.clamp((openProgress - 0.2) / 0.4, 0, 1) * 0.18;
    state.camera.position.x = THREE.MathUtils.damp(state.camera.position.x, -0.4 + rotAmt * 2.2, 6, dt);
    state.camera.lookAt(0, 0, 0.2);

    // Drawer 25 slides smoothly toward visitor (20% -> 85%)
    const slide = THREE.MathUtils.clamp((openProgress - 0.15) / 0.6, 0, 1) * 1.15;
    if (drawer25Ref.current) {
      drawer25Ref.current.position.z = reducedMotion
        ? slide
        : THREE.MathUtils.damp(drawer25Ref.current.position.z, slide, 7, dt);
    }

    // Tray & objects rise out (60% -> 90%)
    const trayLift = THREE.MathUtils.clamp((openProgress - 0.58) / 0.28, 0, 1) * 0.38;
    if (trayRef.current) {
      trayRef.current.position.y = reducedMotion
        ? trayLift
        : THREE.MathUtils.damp(trayRef.current.position.y, trayLift, 7, dt);
    }

    if (interiorLightRef.current) {
      interiorLightRef.current.intensity = 1.2 + openProgress * 6.5;
    }
  });

  // Character entrance & state by scroll progress
  const charState: MissMinutesAnimationState =
    openProgress < 0.22
      ? 'Pointing'
      : openProgress >= 0.85
        ? 'Speaking'
        : 'Peeking';
  const charX = openProgress >= 0.85 ? -1.42 : 1.45;

  return (
    <group ref={camRef}>
      <ambientLight intensity={0.58} color="#b8c9bc" />
      <spotLight position={[2, 4.5, 4.5]} intensity={38} angle={0.6} penumbra={0.75} color="#f4e7ce" castShadow />

      {/* Detailed Deep Cabinet Green Filing Cabinet */}
      <group position={[0, -0.15, -0.25]}>
        {/* Outer Metal Cabinet Body */}
        <mesh position={[0, 0, -0.55]} castShadow receiveShadow>
          <boxGeometry args={[1.65, 2.25, 1.35]} />
          <meshStandardMaterial color="#193b2d" roughness={0.5} metalness={0.34} />
        </mesh>
        <mesh position={[0, 1.15, -0.55]}>
          <boxGeometry args={[1.72, 0.06, 1.42]} />
          <meshStandardMaterial color="#d4a64e" metalness={0.86} roughness={0.24} />
        </mesh>

        {/* Top Drawer: TODAY */}
        <mesh position={[0, 0.68, 0.14]}>
          <boxGeometry args={[1.48, 0.54, 0.06]} />
          <meshStandardMaterial color="#122d22" roughness={0.52} />
        </mesh>
        <mesh position={[0, 0.68, 0.2]}>
          <boxGeometry args={[0.42, 0.05, 0.04]} />
          <meshStandardMaterial color="#d4a64e" metalness={0.85} roughness={0.22} />
        </mesh>

        {/* Middle Signature Drawer: 25 */}
        <group ref={drawer25Ref} position={[0, 0, 0]}>
          {/* Left & Right Detailed Drawer Sides */}
          <mesh position={[-0.7, -0.04, -0.42]}>
            <boxGeometry args={[0.05, 0.44, 1.15]} />
            <meshStandardMaterial color="#133126" roughness={0.48} metalness={0.35} />
          </mesh>
          <mesh position={[0.7, -0.04, -0.42]}>
            <boxGeometry args={[0.05, 0.44, 1.15]} />
            <meshStandardMaterial color="#133126" roughness={0.48} metalness={0.35} />
          </mesh>
          <mesh position={[0, -0.24, -0.42]}>
            <boxGeometry args={[1.4, 0.04, 1.15]} />
            <meshStandardMaterial color="#091c17" roughness={0.55} />
          </mesh>

          {/* Front Brass-trimmed Faceplate */}
          <mesh position={[0, 0, 0.16]}>
            <boxGeometry args={[1.5, 0.56, 0.06]} />
            <meshStandardMaterial
              color="#1b4333"
              emissive="#ff9635"
              emissiveIntensity={0.2 + openProgress * 0.35}
              roughness={0.42}
            />
          </mesh>
          <mesh position={[0, 0, 0.22]}>
            <boxGeometry args={[0.45, 0.06, 0.05]} />
            <meshStandardMaterial color="#d4a64e" metalness={0.88} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.15, 0.2]}>
            <boxGeometry args={[0.38, 0.14, 0.02]} />
            <meshStandardMaterial color="#d4a64e" metalness={0.85} roughness={0.24} />
          </mesh>

          {/* Rising Tray with Golden Paper Folders & Dream Artifacts */}
          <group ref={trayRef} position={[0, 0, -0.35]}>
            {[-0.36, 0, 0.36].map((fx, idx) => (
              <mesh key={idx} position={[fx, 0.12, 0]}>
                <boxGeometry args={[0.26, 0.34, 0.72]} />
                <meshStandardMaterial color={idx === 1 ? '#ff9635' : '#f4e7ce'} roughness={0.6} />
              </mesh>
            ))}
            {/* Floating Mini Relics (Guitar pick, Cup, Prototype) */}
            <mesh position={[-0.3, 0.38, 0.1]}>
              <octahedronGeometry args={[0.11, 0]} />
              <meshStandardMaterial color="#ff9635" emissive="#ff9635" emissiveIntensity={0.6} />
            </mesh>
            <mesh position={[0.3, 0.38, 0.1]}>
              <cylinderGeometry args={[0.09, 0.07, 0.16, 16]} />
              <meshStandardMaterial color="#d4a64e" metalness={0.8} roughness={0.25} />
            </mesh>
          </group>

          <pointLight ref={interiorLightRef} position={[0, 0.35, -0.25]} color="#ff9635" intensity={2} distance={3.2} />
        </group>

        {/* Bottom Drawer: TOMORROW */}
        <mesh position={[0, -0.68, 0.14]}>
          <boxGeometry args={[1.48, 0.54, 0.06]} />
          <meshStandardMaterial color="#122d22" roughness={0.52} />
        </mesh>
        <mesh position={[0, -0.68, 0.2]}>
          <boxGeometry args={[0.42, 0.05, 0.04]} />
          <meshStandardMaterial color="#d4a64e" metalness={0.85} roughness={0.22} />
        </mesh>
      </group>

      <MissMinutes3D
        animationState={charState}
        speaking={openProgress >= 0.85}
        reducedMotion={reducedMotion}
        position={[charX, -1.05, 0.25]}
        rotation={[0, openProgress >= 0.85 ? 0.32 : -0.32, 0]}
        scale={0.78}
      />
    </group>
  );
}

export function LostAndFoundSection({ webglSupported }: { webglSupported: boolean }) {
  const { state, effectiveReducedMotion } = useExperience();
  const sectionRef = useRef<HTMLElement>(null);
  const scrollProg = useSectionScrollProgress(sectionRef);
  const nearViewport = useNearViewport(sectionRef, '300px');
  const [manualOverride, setManualOverride] = useState<number | null>(null);

  const effectiveProgress = manualOverride !== null ? manualOverride : scrollProg;
  const pct = Math.round(effectiveProgress * 100);

  const stageLabel =
    pct < 20
      ? 'Clock holds at 23:59:59 — Miss Minutes points toward Drawer 25'
      : pct < 60
        ? 'Drawer 25 slides open — golden light escapes into the room'
        : pct < 85
          ? 'Tray rises — unfinished dreams & Hour 25 preview emerge'
          : 'Drawer fully open — explore Midnight Lost & Found below';

  return (
    <section
      id="cabinet-chapter"
      ref={sectionRef}
      className="workshop-chapter-section cabinet-chapter"
      aria-labelledby="cabinet-chapter-heading"
    >
      <div className="container cabinet-chapter-grid">
        <div className="cabinet-story-col">
          <span className="chapter-eyebrow">CHAPTER THREE · MIDNIGHT LOST &amp; FOUND</span>
          <h2 id="cabinet-chapter-heading" className="chapter-headline">
            The Interactive 3D Cabinet
          </h2>
          <p className="chapter-body">
            Scroll gently—or use the mechanical lever below—to slide Drawer 25 open and watch golden light escape from Midnight Lost &amp; Found.
          </p>

          <div className="cabinet-telemetry-box">
            <div className="telemetry-row">
              <span>DRAWER 25 EXTENSION</span>
              <strong>{pct}% OPEN</strong>
            </div>
            <div className="telemetry-row">
              <span>CLOCK READOUT</span>
              <strong>{pct < 20 ? '23:59:59' : '24:00 → 25:00'}</strong>
            </div>
            <p className="telemetry-status">{stageLabel}</p>
          </div>

          <div className="cabinet-manual-controls">
            <button
              type="button"
              className="btn-clockwork"
              onClick={() => {
                soundEngine.playSfx('drawer', state.soundEnabled);
                setManualOverride((prev) => (prev === 1 ? 0 : 1));
              }}
            >
              <FolderOpen size={17} aria-hidden="true" />
              <span>{pct >= 85 ? 'Close Drawer 25' : 'Open Drawer 25'}</span>
            </button>

            <label className="manual-range-label">
              <span>Manual Drawer Control</span>
              <input
                type="range"
                min={0}
                max={100}
                value={pct}
                onChange={(e) => setManualOverride(Number(e.target.value) / 100)}
              />
            </label>
          </div>

          {pct >= 85 && (
            <div className="miss-minutes-speech-card" role="status">
              <div className="mm-mini-avatar" aria-hidden="true">
                <MissMinutesFallback animationState="Speaking" speaking compact />
              </div>
              <div>
                <span className="mm-speech-tag">MISS MINUTES</span>
                {CABINET_DIALOGUE.lines.map((line, idx) => (
                  <p key={idx}>“{line}”</p>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="cabinet-3d-stage">
          {webglSupported && nearViewport ? (
            <WebGLErrorBoundary fallback={<div className="cabinet-fallback-card">Drawer 25 · {pct}% Open</div>}>
              <Canvas
                shadows
                dpr={getPreferredCanvasDpr()}
                camera={{ position: [0, 0.25, 4.1], fov: 40 }}
                gl={{ alpha: true, antialias: true }}
                style={{ width: '100%', height: '100%' }}
              >
                <SignatureCabinetScene
                  openProgress={effectiveProgress}
                  reducedMotion={effectiveReducedMotion}
                />
              </Canvas>
            </WebGLErrorBoundary>
          ) : (
            <div className="cabinet-fallback-card">
              <div className="fallback-drawer-box">TODAY</div>
              <div className="fallback-drawer-box is-open" style={{ transform: `translateX(${pct * 0.22}px)` }}>
                <Sparkles size={14} /> DRAWER 25 ({pct}% OPEN)
              </div>
              <div className="fallback-drawer-box">TOMORROW</div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
