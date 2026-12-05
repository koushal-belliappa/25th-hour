import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { MissMinutes3D } from '../MissMinutes/MissMinutes3D';
import { getPreferredCanvasDpr } from '../../utils/webgl';

interface FullPageStage3DProps {
  reducedMotion: boolean;
}

/** Single lightweight procedural toothed gear mesh group for corridor depth */
function CorridorGear({
  position,
  radius,
  teeth,
  color,
  rotationOffset,
  gearRefs,
  index,
}: {
  position: [number, number, number];
  radius: number;
  teeth: number;
  color: string;
  rotationOffset: [number, number, number];
  gearRefs: React.MutableRefObject<Array<THREE.Group | null>>;
  index: number;
}) {
  const angles = useMemo(
    () => Array.from({ length: teeth }, (_, i) => (i / teeth) * Math.PI * 2),
    [teeth]
  );

  return (
    <group
      ref={(el) => {
        gearRefs.current[index] = el;
      }}
      position={position}
      rotation={rotationOffset}
    >
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[radius, radius, 0.08, 20]} />
        <meshStandardMaterial color={color} metalness={0.82} roughness={0.28} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[radius * 0.56, radius * 0.56, 0.09, 16]} />
        <meshStandardMaterial color="#071712" metalness={0.4} roughness={0.5} />
      </mesh>
      {angles.map((a, idx) => (
        <mesh
          key={idx}
          position={[Math.cos(a) * (radius + 0.05), Math.sin(a) * (radius + 0.05), 0]}
          rotation={[0, 0, a]}
        >
          <boxGeometry args={[0.1, radius * 0.24, 0.075]} />
          <meshStandardMaterial color={color} metalness={0.85} roughness={0.24} />
        </mesh>
      ))}
    </group>
  );
}

function TemporalCorridorScene({ reducedMotion }: { reducedMotion: boolean }) {
  const scrollTargetRef = useRef(0);
  const smoothScrollRef = useRef(0);
  const lastScrollYRef = useRef(0);
  const scrollVelRef = useRef(0);

  const ringRefs = useRef<Array<THREE.Mesh | null>>([]);
  const gearRefs = useRef<Array<THREE.Group | null>>([]);
  const heroClockRef = useRef<THREE.Group>(null);
  const miniHoloRef = useRef<THREE.Group>(null);
  const particlesRef = useRef<THREE.Points>(null);
  const keyLightRef = useRef<THREE.PointLight>(null);

  useEffect(() => {
    const updateScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const y = window.scrollY || 0;
      scrollVelRef.current = Math.min(
        4,
        Math.abs(y - lastScrollYRef.current) * 0.025
      );
      lastScrollYRef.current = y;
      scrollTargetRef.current = Math.min(1, Math.max(0, y / maxScroll));
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, []);

  // 11 Chapter Astrolabe Gates spaced evenly along the temporal flight corridor
  const gates = useMemo(
    () =>
      Array.from({ length: 11 }, (_, idx) => ({
        z: -idx * 4.1 - 1.5,
        radius: 3.15 + (idx % 3) * 0.42,
        tiltX: (idx % 2 === 0 ? 1 : -1) * 0.14,
        tiltY: ((idx % 4) - 1.5) * 0.1,
        emissive: idx % 3 === 1 ? '#ff9635' : '#d4a64e',
      })),
    []
  );

  // 16 Flanking Parallax Clockwork Gears along depth
  const gears = useMemo(
    () =>
      Array.from({ length: 16 }, (_, idx) => {
        const side = idx % 2 === 0 ? -1 : 1;
        return {
          position: [
            side * (3.65 + (idx % 3) * 0.85),
            ((idx % 5) - 2) * 0.95,
            -idx * 2.9 - 1.2,
          ] as [number, number, number],
          radius: 0.45 + (idx % 3) * 0.2,
          teeth: 10 + (idx % 3) * 2,
          color: idx % 2 === 0 ? '#d4a64e' : '#b87333',
          rotationOffset: [0.18 * side, -0.35 * side, idx * 0.4] as [number, number, number],
        };
      }),
    []
  );

  // 420-particle 3D helical time stream spanning Z = +4 down to Z = -46
  const streamPositions = useMemo(() => {
    const count = 420;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const f = i / count;
      const angle = f * Math.PI * 22;
      const radius = 1.4 + (i % 9) * 0.55;
      arr[i * 3] = Math.cos(angle) * radius;
      arr[i * 3 + 1] = Math.sin(angle) * radius * 0.72;
      arr[i * 3 + 2] = 4.5 - f * 52;
    }
    return arr;
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const cam = state.camera;

    smoothScrollRef.current = THREE.MathUtils.damp(
      smoothScrollRef.current,
      scrollTargetRef.current,
      4.5,
      dt
    );
    scrollVelRef.current = THREE.MathUtils.damp(scrollVelRef.current, 0, 5, dt);

    const prog = smoothScrollRef.current;
    const boost = reducedMotion ? 0 : scrollVelRef.current;

    const px = reducedMotion ? 0 : THREE.MathUtils.clamp(state.pointer.x, -1, 1) * 0.65;
    const py = reducedMotion ? 0 : THREE.MathUtils.clamp(state.pointer.y, -1, 1) * 0.38;

    // 0.0 -> 0.28 scroll band: Camera orbits 90 degrees around the 3D clock & shrinks Miss Minutes
    // into a miniature corner hologram before gliding through the temporal corridor!
    const orbitPhase = Math.min(1, prog / 0.28);
    const orbitRad = orbitPhase * (Math.PI * 0.5);
    const orbitDist = 5.4;
    const corridorProg = Math.max(0, (prog - 0.16) / 0.84);

    const swayX = reducedMotion ? 0 : Math.sin(corridorProg * Math.PI * 3.5) * 0.55;
    const swayY = reducedMotion ? 0 : Math.cos(corridorProg * Math.PI * 2.5) * 0.35;

    const orbitCamX = Math.sin(orbitRad) * orbitDist * (1 - corridorProg * 0.72);
    const camZ =
      prog < 0.28
        ? THREE.MathUtils.lerp(4.4, 0.2, orbitPhase)
        : THREE.MathUtils.lerp(0.2, -41.5, corridorProg);

    cam.position.x = THREE.MathUtils.damp(cam.position.x, orbitCamX + swayX + px, 4.5, dt);
    cam.position.y = THREE.MathUtils.damp(cam.position.y, swayY + py, 4.5, dt);
    cam.position.z = THREE.MathUtils.damp(cam.position.z, camZ, 4.5, dt);

    const lookX = prog < 0.28 ? 0 : swayX * 0.35;
    const lookZ = prog < 0.28 ? -1.4 : camZ - 7.5;
    cam.lookAt(lookX, swayY * 0.35, lookZ);

    if (!reducedMotion) {
      cam.rotation.z = THREE.MathUtils.damp(cam.rotation.z, -px * 0.045, 5, dt);
    }

    if (heroClockRef.current && !reducedMotion) {
      heroClockRef.current.rotation.z = t * 0.18;
      heroClockRef.current.rotation.y = orbitRad * 0.35 + px * 0.18;
    }

    if (miniHoloRef.current) {
      const targetScale = THREE.MathUtils.lerp(0.86, 0.34, orbitPhase);
      const s = THREE.MathUtils.damp(miniHoloRef.current.scale.x, targetScale, 5.5, dt);
      miniHoloRef.current.scale.setScalar(s);
      miniHoloRef.current.position.x = THREE.MathUtils.damp(
        miniHoloRef.current.position.x,
        THREE.MathUtils.lerp(-0.4, 1.85, orbitPhase),
        5,
        dt
      );
      miniHoloRef.current.position.y = THREE.MathUtils.damp(
        miniHoloRef.current.position.y,
        THREE.MathUtils.lerp(-0.55, 1.05, orbitPhase),
        5,
        dt
      );
    }

    if (keyLightRef.current) {
      keyLightRef.current.position.set(cam.position.x * 0.6, cam.position.y + 1.2, camZ - 5.5);
      // Warm orange pulse near portals & late chapters, calm brass glow elsewhere
      const warmWave = 0.5 + 0.5 * Math.sin(prog * Math.PI * 4);
      keyLightRef.current.intensity = 14 + warmWave * 10;
    }

    if (!reducedMotion) {
      ringRefs.current.forEach((mesh, idx) => {
        if (!mesh) return;
        const dir = idx % 2 === 0 ? 1 : -1;
        mesh.rotation.z = t * 0.14 * dir + prog * 2.4 * dir;
        mesh.rotation.x = gates[idx].tiltX + Math.sin(t * 0.5 + idx) * 0.08;
      });

      gearRefs.current.forEach((grp, idx) => {
        if (!grp) return;
        const dir = idx % 2 === 0 ? 1 : -1;
        grp.rotation.z += dt * (0.28 + boost * 0.45) * dir;
      });

      if (particlesRef.current) {
        particlesRef.current.rotation.z = t * 0.055 + prog * 1.4;
      }
    }
  });

  return (
    <>
      <color attach="background" args={['#0b0a09']} />
      <fog attach="fog" args={['#0b0a09', 4.5, 22]} />

      <ambientLight intensity={0.45} color="#b8ccb8" />
      <pointLight ref={keyLightRef} position={[0, 1, 0]} intensity={16} color="#ff8c00" />
      <directionalLight position={[4, 6, 4]} intensity={0.85} color="#f4e7ce" />

      {/* Hero-to-Rules Scroll Morph: 3D Chrono-Clock + Shrinking Corner Hologram Miss Minutes */}
      <group ref={heroClockRef} position={[0, 0, -1.4]}>
        <mesh>
          <torusGeometry args={[1.95, 0.06, 16, 64]} />
          <meshPhysicalMaterial color="#181411" roughness={0.16} transparent opacity={0.45} />
        </mesh>
        <mesh>
          <torusGeometry args={[2.02, 0.015, 10, 64]} />
          <meshStandardMaterial color="#ff9e00" emissive="#ff6b00" emissiveIntensity={0.45} metalness={0.85} roughness={0.22} />
        </mesh>
        <group ref={miniHoloRef} position={[-0.4, -0.55, 0.45]} scale={0.86}>
          <MissMinutes3D
            animationState="Pointing"
            displayMode="hologram"
            trackCursor
            reducedMotion={reducedMotion}
          />
        </group>
      </group>

      {/* 11 Rotating Astrolabe Portal Gates */}
      {gates.map((g, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            ringRefs.current[idx] = el;
          }}
          position={[0, 0, g.z]}
          rotation={[g.tiltX, g.tiltY, idx * 0.35]}
        >
          <torusGeometry args={[g.radius, 0.038, 12, 64]} />
          <meshStandardMaterial
            color="#d4a64e"
            emissive={g.emissive}
            emissiveIntensity={0.42}
            metalness={0.82}
            roughness={0.26}
          />
        </mesh>
      ))}

      {/* 16 Parallax Flanking Brass Clockwork Gears */}
      {gears.map((gear, idx) => (
        <CorridorGear
          key={idx}
          index={idx}
          gearRefs={gearRefs}
          position={gear.position}
          radius={gear.radius}
          teeth={gear.teeth}
          color={gear.color}
          rotationOffset={gear.rotationOffset}
        />
      ))}

      {/* 420-Particle Helical Time-Dust Stream */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={streamPositions.length / 3}
            array={streamPositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#f4e7ce"
          size={0.072}
          transparent
          opacity={0.72}
          sizeAttenuation
        />
      </points>
    </>
  );
}

export function FullPageStage3D({ reducedMotion }: FullPageStage3DProps) {
  return (
    <div className="fullpage-3d-backdrop" aria-hidden="true">
      <Canvas
        dpr={getPreferredCanvasDpr()}
        camera={{ position: [0, 0, 4.4], fov: 50, near: 0.1, far: 40 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        style={{ width: '100%', height: '100%', display: 'block' }}
      >
        <TemporalCorridorScene reducedMotion={reducedMotion} />
      </Canvas>
    </div>
  );
}
