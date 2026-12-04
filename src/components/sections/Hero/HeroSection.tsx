import { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { FolderOpen, Compass, Sparkles } from 'lucide-react';
import { useExperience } from '../../../context/ExperienceContext';
import { useNearViewport } from '../../../hooks/useViewportHooks';
import { MissMinutes3D } from '../../../scenes/MissMinutes/MissMinutes3D';
import { WebGLErrorBoundary } from '../../ui/WebGLErrorBoundary';
import { soundEngine } from '../../audio/soundEngine';

function HeroOfficeScene({
  reducedMotion,
  hoverDrawer,
}: {
  reducedMotion: boolean;
  hoverDrawer: boolean;
}) {
  const gearARef = useRef<THREE.Mesh>(null);
  const gearBRef = useRef<THREE.Mesh>(null);
  const drawer25Ref = useRef<THREE.Group>(null);
  const dustRef = useRef<THREE.Points>(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    if (!reducedMotion) {
      if (gearARef.current) gearARef.current.rotation.z = t * 0.25;
      if (gearBRef.current) gearBRef.current.rotation.z = -t * 0.35;
      if (dustRef.current) dustRef.current.rotation.y = t * 0.04;
    }
    if (drawer25Ref.current) {
      const targetZ = hoverDrawer ? 0.42 : 0.12;
      drawer25Ref.current.position.z = THREE.MathUtils.damp(drawer25Ref.current.position.z, targetZ, 7, dt);
    }
  });

  const dustArr = new Float32Array(45 * 3);
  for (let i = 0; i < 45; i += 1) {
    dustArr[i * 3] = (((i * 37) % 100) / 100 - 0.5) * 5;
    dustArr[i * 3 + 1] = (((i * 53) % 100) / 100 - 0.3) * 3.5;
    dustArr[i * 3 + 2] = (((i * 23) % 100) / 100 - 0.5) * 2.5;
  }

  return (
    <>
      <ambientLight intensity={0.55} color="#a4b8a8" />
      <spotLight position={[2.2, 4.5, 4]} intensity={35} angle={0.6} penumbra={0.8} color="#f4e7ce" />
      <pointLight position={[0.2, 0.4, 1.8]} intensity={5} color="#ff9635" />

      {/* Background Floating Brass Gears */}
      <mesh ref={gearARef} position={[-1.4, 1.35, -1.6]}>
        <torusGeometry args={[0.92, 0.09, 12, 32]} />
        <meshStandardMaterial color="#d4a64e" metalness={0.82} roughness={0.28} />
      </mesh>
      <mesh ref={gearBRef} position={[1.65, 1.5, -1.8]}>
        <torusGeometry args={[0.68, 0.075, 12, 28]} />
        <meshStandardMaterial color="#b87333" metalness={0.8} roughness={0.3} />
      </mesh>

      {/* Dust particles */}
      <points ref={dustRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={45} array={dustArr} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial color="#d4a64e" size={0.045} transparent opacity={0.55} />
      </points>

      {/* Center Hero 3-Drawer Green Filing Cabinet: TODAY / 25 / TOMORROW */}
      <group position={[0.25, -0.35, 0]} rotation={[0.12, -0.38, 0]}>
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

        {/* Drawer 2: 25 (Glowing through edges) */}
        <group ref={drawer25Ref} position={[0, 0, 0.12]}>
          <mesh position={[0, 0, -0.25]}>
            <boxGeometry args={[1.34, 0.48, 0.85]} />
            <meshStandardMaterial color="#193b2d" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0, 0.18]}>
            <boxGeometry args={[1.42, 0.54, 0.06]} />
            <meshStandardMaterial
              color="#1f4938"
              emissive="#ff9635"
              emissiveIntensity={0.28}
              roughness={0.42}
            />
          </mesh>
          <mesh position={[0, 0, 0.23]}>
            <boxGeometry args={[0.42, 0.06, 0.05]} />
            <meshStandardMaterial color="#d4a64e" metalness={0.9} roughness={0.2} />
          </mesh>
          <pointLight position={[0, 0.2, 0.1]} color="#ff9635" intensity={3.2} distance={2.5} />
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

      {/* Miss Minutes Hologram peeking behind cabinet & tracking cursor */}
      <MissMinutes3D
        animationState={hoverDrawer ? 'Pointing' : 'Peeking'}
        reducedMotion={reducedMotion}
        displayMode="hologram"
        trackCursor
        position={[-0.78, -0.58, -0.15]}
        rotation={[0, 0.22, 0]}
        scale={0.76}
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
  const sectionRef = useRef<HTMLElement>(null);
  const nearViewport = useNearViewport(sectionRef, '350px');
  const [hoverDrawer, setHoverDrawer] = useState(false);

  const hasHeroFragment = state.collectedFragments.includes('frag-hero');

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: effectiveReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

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
        </div>

        {/* 3D Filing Cabinet Visual Stage */}
        <div className="hero-3d-cabinet-wrap">
          {webglSupported && nearViewport && !introOpen ? (
            <WebGLErrorBoundary
              fallback={
                <div className="hero-cabinet-static">
                  <div className="static-drawer">TODAY</div>
                  <div className="static-drawer is-glowing">25 · UNREGISTERED</div>
                  <div className="static-drawer">TOMORROW</div>
                </div>
              }
            >
              <Canvas
                dpr={[1, 1.5]}
                camera={{ position: [0, 0.2, 4.1], fov: 40 }}
                gl={{ alpha: true, antialias: true }}
                style={{ width: '100%', height: '100%' }}
              >
                <HeroOfficeScene reducedMotion={effectiveReducedMotion} hoverDrawer={hoverDrawer} />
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
