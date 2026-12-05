import { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { FolderOpen, Compass, Sparkles } from 'lucide-react';
import { useExperience } from '../../../context/ExperienceContext';
import { useNearViewport } from '../../../hooks/useViewportHooks';
import { MissMinutes3D } from '../../../scenes/MissMinutes/MissMinutes3D';
import { MissMinutesFallback } from '../../character/MissMinutesFallback';
import { WebGLErrorBoundary } from '../../ui/WebGLErrorBoundary';
import { soundEngine } from '../../audio/soundEngine';
import { getPreferredCanvasDpr } from '../../../utils/webgl';

function HeroOfficeScene({
  reducedMotion,
  hoverDrawer,
  soundEnabled,
}: {
  reducedMotion: boolean;
  hoverDrawer: boolean;
  soundEnabled: boolean;
}) {
  const ring1Ref = useRef<THREE.Group>(null);
  const ring2Ref = useRef<THREE.Group>(null);
  const ring3Ref = useRef<THREE.Group>(null);
  const drawer25Ref = useRef<THREE.Group>(null);
  const dustRef = useRef<THREE.Points>(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    if (!reducedMotion) {
      if (ring1Ref.current) {
        ring1Ref.current.rotation.z = t * 0.22;
        ring1Ref.current.rotation.x = 0.28 + Math.sin(t * 0.45) * 0.12;
      }
      if (ring2Ref.current) {
        ring2Ref.current.rotation.y = -t * 0.3;
        ring2Ref.current.rotation.x = -0.34 + Math.cos(t * 0.5) * 0.14;
      }
      if (ring3Ref.current) {
        ring3Ref.current.rotation.x = t * 0.38;
        ring3Ref.current.rotation.y = 0.42 + Math.sin(t * 0.36) * 0.15;
      }
      if (dustRef.current) dustRef.current.rotation.y = t * 0.04;
    }
    if (drawer25Ref.current) {
      const targetZ = hoverDrawer ? 0.44 : 0.12;
      drawer25Ref.current.position.z = THREE.MathUtils.damp(drawer25Ref.current.position.z, targetZ, 7, dt);
    }
  });

  const dustArr = new Float32Array(60 * 3);
  for (let i = 0; i < 60; i += 1) {
    dustArr[i * 3] = (((i * 37) % 100) / 100 - 0.5) * 5.2;
    dustArr[i * 3 + 1] = (((i * 53) % 100) / 100 - 0.35) * 3.6;
    dustArr[i * 3 + 2] = (((i * 23) % 100) / 100 - 0.5) * 2.8;
  }

  return (
    <>
      <color attach="background" args={['#0b0a09']} />
      <ambientLight intensity={0.62} color="#e5d5bc" />
      <spotLight position={[2.2, 4.8, 4.4]} intensity={42} angle={0.6} penumbra={0.8} color="#ffe5b4" />
      <pointLight position={[-0.3, 0.2, 2.1]} intensity={8} color="#ff9e00" />

      {/* Three Slowly Counter-Rotating Translucent Dark-Glass & Brushed-Brass Astrolabe Rings (25th Hour Temporal Prism) */}
      <group position={[-0.36, 0.12, -0.05]}>
        <group ref={ring1Ref}>
          <mesh>
            <torusGeometry args={[1.62, 0.062, 18, 64]} />
            <meshPhysicalMaterial
              color="#191613"
              transmission={0.68}
              thickness={0.22}
              roughness={0.14}
              metalness={0.18}
              transparent
              opacity={0.64}
            />
          </mesh>
          <mesh>
            <torusGeometry args={[1.68, 0.015, 10, 64]} />
            <meshStandardMaterial color="#d4a64e" metalness={0.88} roughness={0.22} />
          </mesh>
        </group>

        <group ref={ring2Ref}>
          <mesh>
            <torusGeometry args={[1.38, 0.05, 16, 60]} />
            <meshPhysicalMaterial
              color="#221c16"
              transmission={0.66}
              thickness={0.2}
              roughness={0.15}
              metalness={0.22}
              transparent
              opacity={0.6}
            />
          </mesh>
          <mesh>
            <torusGeometry args={[1.33, 0.014, 10, 60]} />
            <meshStandardMaterial color="#b87333" metalness={0.86} roughness={0.24} />
          </mesh>
        </group>

        <group ref={ring3Ref}>
          <mesh>
            <torusGeometry args={[1.15, 0.042, 14, 56]} />
            <meshPhysicalMaterial
              color="#2b2118"
              transmission={0.64}
              thickness={0.18}
              roughness={0.14}
              metalness={0.25}
              transparent
              opacity={0.56}
            />
          </mesh>
          <mesh>
            <torusGeometry args={[1.19, 0.013, 10, 56]} />
            <meshStandardMaterial
              color="#d4a64e"
              emissive="#ff9e00"
              emissiveIntensity={0.42}
              metalness={0.88}
              roughness={0.2}
            />
          </mesh>
        </group>
      </group>

      {/* Dust particles */}
      <points ref={dustRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={60} array={dustArr} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial color="#ffb703" size={0.048} transparent opacity={0.62} />
      </points>

      {/* Flanking 3-Drawer Vintage Green Filing Cabinet: TODAY / 25 / TOMORROW */}
      <group position={[0.92, -0.45, -0.58]} rotation={[0.1, -0.44, 0]} scale={0.82}>
        <mesh position={[0, 0, -0.45]}>
          <boxGeometry args={[1.55, 2.15, 1.2]} />
          <meshStandardMaterial color="#193b2d" roughness={0.54} metalness={0.3} />
        </mesh>
        <mesh position={[0, 1.1, -0.45]}>
          <boxGeometry args={[1.62, 0.06, 1.26]} />
          <meshStandardMaterial color="#d4a64e" metalness={0.84} roughness={0.25} />
        </mesh>

        {/* Drawer 1: TODAY */}
        <mesh position={[0, 0.68, 0.16]}>
          <boxGeometry args={[1.4, 0.52, 0.08]} />
          <meshStandardMaterial color="#133126" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.68, 0.23]}>
          <boxGeometry args={[0.38, 0.05, 0.04]} />
          <meshStandardMaterial color="#d4a64e" metalness={0.85} roughness={0.24} />
        </mesh>

        {/* Drawer 2: 25 */}
        <group ref={drawer25Ref} position={[0, 0, 0.12]}>
          <mesh position={[0, 0, -0.25]}>
            <boxGeometry args={[1.34, 0.48, 0.85]} />
            <meshStandardMaterial color="#193b2d" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0, 0.18]}>
            <boxGeometry args={[1.42, 0.54, 0.06]} />
            <meshStandardMaterial
              color="#1f4938"
              emissive="#ff6b00"
              emissiveIntensity={0.32}
              roughness={0.42}
            />
          </mesh>
          <mesh position={[0, 0, 0.23]}>
            <boxGeometry args={[0.42, 0.06, 0.05]} />
            <meshStandardMaterial color="#d4a64e" metalness={0.9} roughness={0.2} />
          </mesh>
        </group>

        {/* Drawer 3: TOMORROW */}
        <mesh position={[0, -0.68, 0.16]}>
          <boxGeometry args={[1.4, 0.52, 0.08]} />
          <meshStandardMaterial color="#133126" roughness={0.5} />
        </mesh>
        <mesh position={[0, -0.68, 0.23]}>
          <boxGeometry args={[0.38, 0.05, 0.04]} />
          <meshStandardMaterial color="#d4a64e" metalness={0.85} roughness={0.24} />
        </mesh>
      </group>

      {/* Center-Stage Interactive 3D Hologram Miss Minutes */}
      <MissMinutes3D
        animationState={hoverDrawer ? 'Pointing' : 'Waving'}
        reducedMotion={reducedMotion}
        displayMode="hologram"
        trackCursor
        onClockSpin={() => soundEngine.playSfx('gear', soundEnabled)}
        position={[-0.36, -0.96, 0.28]}
        rotation={[0, 0.12, 0]}
        scale={0.96}
      />
    </>
  );
}

interface HeroSectionProps {
  webglSupported: boolean;
  headingRef: React.RefObject<HTMLHeadingElement>;
  introOpen: boolean;
}

export function HeroSection({ webglSupported, headingRef, introOpen }: HeroSectionProps) {
  const { state, effectiveReducedMotion, collectFragment } = useExperience();
  const [hoverDrawer, setHoverDrawer] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const nearViewport = useNearViewport(sectionRef, '350px');

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: effectiveReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  const hasHeroFragment = state.collectedFragments.includes('frag-hero');

  return (
    <section id="hero-chapter" ref={sectionRef} className="hero-office-section">
      <div className="container hero-office-grid">
        <div className="hero-office-copy">
          <div className="hero-clock-pill">
            <span className="brass-dot" aria-hidden="true" />
            <span>CHAPTER ONE · VINTAGE TIME-MANAGEMENT BUREAU</span>
          </div>

          <p className="hero-brand-kicker">THE 25TH HOUR</p>

          <h1 id="main-heading" ref={headingRef} tabIndex={-1} className="hero-display-headline">
            We found an hour with your name on it.
          </h1>

          <p className="hero-body-copy">
            Imagine sixty more minutes. Not borrowed from tomorrow. Not stolen from sleep. An entire extra hour, reserved for the things that make your life yours.
          </p>

          <div className="hero-floating-clock interactive-3d-surface" aria-label="Fictional clock notation: 24:00 to 25:00">
            <span className="clock-label">UNREGISTERED WINDOW</span>
            <strong className="clock-readout">24:00 → 25:00</strong>
          </div>

          <div className="hero-cta-row">
            <button
              type="button"
              className="btn-clockwork magnetic-btn"
              onMouseEnter={() => setHoverDrawer(true)}
              onMouseLeave={() => setHoverDrawer(false)}
              onClick={() => {
                soundEngine.playSfx('drawer', state.soundEnabled);
                scrollToSection('cabinet-chapter');
              }}
            >
              <FolderOpen size={18} aria-hidden="true" />
              <span>OPEN DRAWER 25</span>
            </button>

            <button
              type="button"
              className="btn-brass-engraved magnetic-btn"
              onClick={() => {
                soundEngine.playSfx('gear', state.soundEnabled);
                scrollToSection('beyond-midnight-chapter');
              }}
            >
              <Compass size={17} aria-hidden="true" />
              <span>DISCOVER THE IMPOSSIBLE</span>
            </button>
          </div>
          <p className="hero-click-hint">
            Tip: Move your cursor to guide Miss Minutes&apos; eyes, hover close for a wink, or click her dial to spin her clock-hand eyebrows 360°.
          </p>
        </div>

        {/* Dark Obsidian 3D Temporal Prism & Miss Minutes Hologram Stage */}
        <div className="hero-3d-cabinet-wrap">
          {webglSupported && nearViewport && !introOpen ? (
            <WebGLErrorBoundary
              fallback={
                <div className="hero-cabinet-static">
                  <MissMinutesFallback animationState="Waving" crtMonitor />
                  <div className="static-drawer">TODAY</div>
                  <div className="static-drawer is-glowing">25 · UNREGISTERED</div>
                  <div className="static-drawer">TOMORROW</div>
                </div>
              }
            >
              <Canvas
                dpr={getPreferredCanvasDpr()}
                camera={{ position: [0, 0.15, 4.35], fov: 42 }}
                gl={{ antialias: true, powerPreference: 'high-performance' }}
                style={{ width: '100%', height: '100%' }}
              >
                <HeroOfficeScene
                  reducedMotion={effectiveReducedMotion}
                  hoverDrawer={hoverDrawer}
                  soundEnabled={state.soundEnabled}
                />
              </Canvas>
            </WebGLErrorBoundary>
          ) : (
            <div className="hero-cabinet-static">
              <div className="static-drawer">TODAY</div>
              <div className="static-drawer is-glowing">25 · UNREGISTERED</div>
              <div className="static-drawer">TOMORROW</div>
            </div>
          )}

          {/* Secret Fragment #1: Hero Cabinet */}
          {!hasHeroFragment ? (
            <button
              type="button"
              className="fragment-hotspot fragment-hero-spot"
              aria-label="Collect Time Fragment I from Hero Cabinet"
              onClick={() => {
                soundEngine.playSfx('fragment', state.soundEnabled);
                collectFragment('frag-hero');
              }}
            >
              <Sparkles size={14} aria-hidden="true" />
              <span>Shard I</span>
            </button>
          ) : (
            <span className="fragment-collected-badge">✦ Fragment I Found</span>
          )}
        </div>
      </div>
    </section>
  );
}
