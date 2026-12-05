import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Sparkles } from 'lucide-react';
import { useExperience } from '../../../context/ExperienceContext';
import { useNearViewport } from '../../../hooks/useViewportHooks';
import { WebGLErrorBoundary } from '../../ui/WebGLErrorBoundary';
import { soundEngine } from '../../audio/soundEngine';
import { getPreferredCanvasDpr } from '../../../utils/webgl';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

function PortalScene3D({
  progressRef,
  reducedMotion,
}: {
  progressRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}) {
  const outerLayerRef = useRef<THREE.Mesh>(null);
  const midGearRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const pagesRef = useRef<Array<THREE.Mesh | null>>([]);
  const trailsRef = useRef<THREE.Points>(null);

  const trailPts = new Float32Array(60 * 3);
  for (let i = 0; i < 60; i += 1) {
    const a = (i / 60) * Math.PI * 2;
    const r = 0.8 + (i % 4) * 0.35;
    trailPts[i * 3] = Math.cos(a) * r;
    trailPts[i * 3 + 1] = Math.sin(a) * r;
    trailPts[i * 3 + 2] = -i * 0.12;
  }

  useFrame((state, delta) => {
    const p = progressRef.current;
    const dt = Math.min(delta, 0.05);

    // Camera approaches & travels through portal reversibly on scroll
    const camZ = 4.6 - p * 3.8;
    state.camera.position.z = THREE.MathUtils.damp(state.camera.position.z, camZ, 8, dt);

    if (outerLayerRef.current) {
      outerLayerRef.current.position.z = 0.4 + p * 0.9;
      outerLayerRef.current.rotation.z = p * Math.PI * 0.8;
    }
    if (midGearRef.current) {
      midGearRef.current.rotation.z = -p * Math.PI * 1.6;
    }
    if (ringRef.current) {
      const s = 0.5 + p * 1.45;
      ringRef.current.scale.setScalar(s);
    }

    pagesRef.current.forEach((m, idx) => {
      if (!m) return;
      if (reducedMotion) {
        m.visible = false;
        return;
      }
      m.visible = true;
      const offset = ((idx * 0.25 + p * 2.2) % 1.4) - 0.4;
      m.position.z = offset * 3.5;
      m.rotation.x = p * 2 + idx;
    });

    if (trailsRef.current && !reducedMotion) {
      trailsRef.current.rotation.z = p * Math.PI * 2;
    }
  });

  return (
    <>
      <ambientLight intensity={0.65} color="#f4e7ce" />
      <pointLight position={[0, 0, 1.8]} intensity={6} color="#ff9635" />

      {/* Mechanical clock face layers separating */}
      <mesh ref={outerLayerRef} position={[0, 0, 0.4]}>
        <torusGeometry args={[1.05, 0.075, 14, 48]} />
        <meshStandardMaterial color="#d4a64e" metalness={0.86} roughness={0.24} />
      </mesh>
      <mesh ref={midGearRef} position={[0, 0, -0.35]}>
        <torusGeometry args={[1.38, 0.09, 14, 36]} />
        <meshStandardMaterial color="#b87333" metalness={0.82} roughness={0.28} />
      </mesh>
      <mesh ref={ringRef} position={[0, 0, -1.1]}>
        <torusGeometry args={[1.55, 0.05, 16, 64]} />
        <meshStandardMaterial color="#ff9635" emissive="#ff9635" emissiveIntensity={1.6} />
      </mesh>

      {/* Floating Calendar Pages */}
      {[
        [-1.3, 0.7],
        [1.4, 0.5],
        [-1.1, -0.8],
        [1.2, -0.7],
      ].map(([x, y], idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            pagesRef.current[idx] = el;
          }}
          position={[x, y, -idx * 0.6]}
        >
          <boxGeometry args={[0.38, 0.48, 0.015]} />
          <meshStandardMaterial color="#f4e7ce" roughness={0.6} />
        </mesh>
      ))}

      <points ref={trailsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={60} array={trailPts} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial color="#ff9635" size={0.05} transparent opacity={0.75} />
      </points>
    </>
  );
}

export function TimePortalSection({ webglSupported }: { webglSupported: boolean }) {
  const { state, effectiveReducedMotion, collectFragment } = useExperience();
  const sectionRef = useRef<HTMLElement>(null);
  const progressRef = useRef(0);
  const [sliderFallback, setSliderFallback] = useState(0.5);
  const nearViewport = useNearViewport(sectionRef, '300px');

  useEffect(() => {
    if (effectiveReducedMotion || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top 80%',
        end: 'bottom 20%',
        scrub: true,
        onUpdate: (self) => {
          progressRef.current = self.progress;
        },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [effectiveReducedMotion]);

  const hasFrag = state.collectedFragments.includes('frag-portal');

  return (
    <section
      id="beyond-midnight-chapter"
      ref={sectionRef}
      className="workshop-chapter-section portal-chapter"
      aria-labelledby="portal-heading"
    >
      <div className="container portal-grid">
        <div className="portal-copy-block">
          <span className="chapter-eyebrow">CHAPTER TWO · BEYOND MIDNIGHT</span>
          <h2 id="portal-heading" className="chapter-headline">
            WHAT IF MIDNIGHT WASN&apos;T THE END?
          </h2>
          <p className="portal-subhead">What if it was a beginning?</p>
          <p className="chapter-body">
            As you scroll through the threshold between 23:59:59 and tomorrow, the dial splits into concentric brass gears—opening a circular golden portal into unregistered time.
          </p>

          <div className="portal-controls-row">
            {!hasFrag ? (
              <button
                type="button"
                className="fragment-hotspot"
                onClick={() => {
                  soundEngine.playSfx('fragment', state.soundEnabled);
                  collectFragment('frag-portal');
                }}
              >
                <Sparkles size={14} aria-hidden="true" />
                <span>Collect Shard II · Threshold</span>
              </button>
            ) : (
              <span className="fragment-collected-badge">✦ Fragment II Found</span>
            )}
          </div>
        </div>

        <div className="portal-visual-stage">
          {webglSupported && !effectiveReducedMotion && nearViewport ? (
            <WebGLErrorBoundary fallback={<div className="portal-fallback-rings" />}>
              <Canvas
                dpr={getPreferredCanvasDpr()}
                camera={{ position: [0, 0, 4.6], fov: 44 }}
                gl={{ alpha: true, antialias: true }}
                style={{ width: '100%', height: '100%' }}
              >
                <PortalScene3D progressRef={progressRef} reducedMotion={effectiveReducedMotion} />
              </Canvas>
            </WebGLErrorBoundary>
          ) : (
            <div className="portal-fallback-interactive">
              <div
                className="portal-ring-preview"
                style={{ transform: `scale(${0.75 + sliderFallback * 0.4})` }}
              >
                <span>24:00 PORTAL</span>
              </div>
              <label className="portal-range-label">
                <span>Portal Depth ({Math.round(sliderFallback * 100)}%)</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={sliderFallback}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setSliderFallback(v);
                    progressRef.current = v;
                  }}
                />
              </label>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
