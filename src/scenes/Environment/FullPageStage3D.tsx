import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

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

    // 3D Camera fly-through along temporal corridor + gentle cursor parallax
    const px = reducedMotion ? 0 : THREE.MathUtils.clamp(state.pointer.x, -1, 1) * 0.65;
    const py = reducedMotion ? 0 : THREE.MathUtils.clamp(state.pointer.y, -1, 1) * 0.38;

    const camZ = THREE.MathUtils.lerp(4.4, -41.5, prog);
    const swayX = reducedMotion ? 0 : Math.sin(prog * Math.PI * 3.5) * 0.55;
    const swayY = reducedMotion ? 0 : Math.cos(prog * Math.PI * 2.5) * 0.35;

    cam.position.x = THREE.MathUtils.damp(cam.position.x, swayX + px, 4, dt);
    cam.position.y = THREE.MathUtils.damp(cam.position.y, swayY + py, 4, dt);
    cam.position.z = camZ;
    cam.lookAt(swayX * 0.35, swayY * 0.35, camZ - 7.5);
    if (!reducedMotion) {
      cam.rotation.z = THREE.MathUtils.damp(cam.rotation.z, -px * 0.045, 5, dt);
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
      <color attach="background" args={['#07140f']} />
      <fog attach="fog" args={['#07140f', 4.5, 22]} />

      <ambientLight intensity={0.45} color="#b8ccb8" />
      <pointLight ref={keyLightRef} position={[0, 1, 0]} intensity={16} color="#ff9635" />
      <directionalLight position={[4, 6, 4]} intensity={0.85} color="#f4e7ce" />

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
        dpr={[1, 1.35]}
        camera={{ position: [0, 0, 4.4], fov: 50, near: 0.1, far: 40 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        style={{ width: '100%', height: '100%', display: 'block' }}
      >
        <TemporalCorridorScene reducedMotion={reducedMotion} />
      </Canvas>
    </div>
  );
}
