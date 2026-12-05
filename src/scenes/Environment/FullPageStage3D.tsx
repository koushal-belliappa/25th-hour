import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getPreferredCanvasDpr } from '../../utils/webgl';

interface FullPageStage3DProps {
  reducedMotion: boolean;
}

const LOOM_COLOR_EMERALD = new THREE.Color('#10b981');
const LOOM_COLOR_AMBER = new THREE.Color('#ff8c00');
const LOOM_COLOR_GOLD = new THREE.Color('#ffb703');

function TemporalLoomScene({ reducedMotion }: { reducedMotion: boolean }) {
  const scrollTargetRef = useRef(0);
  const smoothScrollRef = useRef(0);
  const lastScrollYRef = useRef(0);
  const scrollVelRef = useRef(0);

  const ringRefs = useRef<Array<THREE.Group | null>>([]);
  const shardRefs = useRef<Array<THREE.Mesh | null>>([]);
  const heroLoomHubRef = useRef<THREE.Group>(null);
  const goldParticlesRef = useRef<THREE.Points>(null);
  const emeraldParticlesRef = useRef<THREE.Points>(null);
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

  // Build 3D Sacred Timeline Loom spine + 6 branching Loki emerald filaments
  const {
    spineGeoA,
    spineGeoB,
    branchGeos,
    shardGeometries,
  } = useMemo(() => {
    const ptsA: THREE.Vector3[] = [];
    const ptsB: THREE.Vector3[] = [];
    for (let i = 0; i <= 48; i += 1) {
      const f = i / 48;
      const z = 4 - f * 52;
      const angle = f * Math.PI * 5;
      ptsA.push(new THREE.Vector3(Math.cos(angle) * 0.42, Math.sin(angle) * 0.34, z));
      ptsB.push(
        new THREE.Vector3(
          Math.cos(angle + Math.PI) * 0.42,
          Math.sin(angle + Math.PI) * 0.34,
          z
        )
      );
    }

    const sGeoA = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsA), 120, 0.032, 8, false);
    const sGeoB = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsB), 120, 0.026, 8, false);

    // Six graceful emerald temporal branches arcing outward off the Sacred Timeline spine
    const branches = Array.from({ length: 6 }, (_, idx) => {
      const startZ = 0.5 - idx * 7.8;
      const side = idx % 2 === 0 ? 1 : -1;
      const yLift = ((idx % 3) - 1) * 0.9;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, startZ),
        new THREE.Vector3(side * 1.1, yLift * 0.5, startZ - 2.2),
        new THREE.Vector3(side * 2.55, yLift * 1.15, startZ - 4.8),
        new THREE.Vector3(side * 3.85, yLift * 1.4, startZ - 8.2),
      ]);
      return new THREE.TubeGeometry(curve, 36, 0.022, 8, false);
    });

    const prism = new THREE.OctahedronGeometry(0.16, 0);
    return {
      spineGeoA: sGeoA,
      spineGeoB: sGeoB,
      branchGeos: branches,
      shardGeometries: prism,
    };
  }, []);

  useEffect(() => {
    return () => {
      spineGeoA.dispose();
      spineGeoB.dispose();
      branchGeos.forEach((g) => g.dispose());
      shardGeometries.dispose();
    };
  }, [spineGeoA, spineGeoB, branchGeos, shardGeometries]);

  // 12 Loom Aperture Containment Rings down the temporal corridor
  const apertureGates = useMemo(
    () =>
      Array.from({ length: 12 }, (_, idx) => ({
        z: -idx * 3.9 - 1.2,
        radius: 2.95 + (idx % 3) * 0.48,
        tiltX: (idx % 2 === 0 ? 1 : -1) * 0.16,
        tiltY: ((idx % 4) - 1.5) * 0.11,
        emeraldAccent: idx % 2 === 0,
      })),
    []
  );

  // 28 Floating Chrono-Crystal Shards along the emerald & amber branches
  const floatingShards = useMemo(
    () =>
      Array.from({ length: 28 }, (_, idx) => {
        const side = idx % 2 === 0 ? -1 : 1;
        const ringR = 1.9 + (idx % 5) * 0.62;
        const a = idx * 0.85;
        return {
          position: [
            Math.cos(a) * ringR + side * 0.35,
            Math.sin(a) * (ringR * 0.68),
            1.5 - idx * 1.72,
          ] as [number, number, number],
          scale: 0.7 + (idx % 4) * 0.25,
          isEmerald: idx % 3 !== 0,
          speed: 0.35 + (idx % 5) * 0.12,
        };
      }),
    []
  );

  // Dual Particle Streams: Gold Sacred Timeline dust + Loki Emerald Breach sparks
  const { goldPositions, emeraldPositions } = useMemo(() => {
    const goldCount = 320;
    const gold = new Float32Array(goldCount * 3);
    for (let i = 0; i < goldCount; i += 1) {
      const f = i / goldCount;
      const angle = f * Math.PI * 24;
      const radius = 0.7 + (i % 8) * 0.52;
      gold[i * 3] = Math.cos(angle) * radius;
      gold[i * 3 + 1] = Math.sin(angle) * radius * 0.72;
      gold[i * 3 + 2] = 5 - f * 54;
    }

    const emeraldCount = 240;
    const emerald = new Float32Array(emeraldCount * 3);
    for (let i = 0; i < emeraldCount; i += 1) {
      const f = i / emeraldCount;
      const angle = -f * Math.PI * 18 + 1.1;
      const radius = 1.45 + (i % 7) * 0.58;
      emerald[i * 3] = Math.cos(angle) * radius;
      emerald[i * 3 + 1] = Math.sin(angle) * radius * 0.78;
      emerald[i * 3 + 2] = 4.5 - f * 52;
    }

    return { goldPositions: gold, emeraldPositions: emerald };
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

    const px = reducedMotion ? 0 : THREE.MathUtils.clamp(state.pointer.x, -1, 1) * 0.72;
    const py = reducedMotion ? 0 : THREE.MathUtils.clamp(state.pointer.y, -1, 1) * 0.42;

    // Graceful helical flight smoothly following the Sacred Timeline Loom down the page
    const heroOrbitPhase = Math.min(1, prog / 0.22);
    const orbitRad = heroOrbitPhase * (Math.PI * 0.42);
    const swayX = reducedMotion ? 0 : Math.sin(prog * Math.PI * 4.0) * 0.72 + Math.sin(t * 0.25) * 0.14;
    const swayY = reducedMotion ? 0 : Math.cos(prog * Math.PI * 3.0) * 0.42 + Math.cos(t * 0.3) * 0.1;

    const camX = Math.sin(orbitRad) * 2.1 * (1 - prog * 0.85) + swayX + px;
    const camY = swayY + py;
    const camZ = THREE.MathUtils.lerp(4.6, -42.5, prog);

    cam.position.x = THREE.MathUtils.damp(cam.position.x, camX, 4.5, dt);
    cam.position.y = THREE.MathUtils.damp(cam.position.y, camY, 4.5, dt);
    cam.position.z = THREE.MathUtils.damp(cam.position.z, camZ, 4.5, dt);

    const lookAheadZ = camZ - 8.5;
    cam.lookAt(swayX * 0.38, swayY * 0.32, lookAheadZ);

    if (!reducedMotion) {
      cam.rotation.z = THREE.MathUtils.damp(
        cam.rotation.z,
        -px * 0.055 - Math.cos(prog * Math.PI * 4) * 0.04,
        4.5,
        dt
      );
    }

    if (heroLoomHubRef.current && !reducedMotion) {
      heroLoomHubRef.current.rotation.z = t * 0.22;
      heroLoomHubRef.current.rotation.y = Math.sin(t * 0.28) * 0.35 + px * 0.2;
    }

    if (keyLightRef.current) {
      keyLightRef.current.position.set(cam.position.x * 0.55, cam.position.y + 1.0, camZ - 5.5);
      // Morph light color across scroll: Loki Emerald -> TVA Amber -> Warm Gold Equilibrium
      if (prog < 0.35) {
        keyLightRef.current.color.lerpColors(LOOM_COLOR_EMERALD, LOOM_COLOR_AMBER, prog / 0.35);
      } else if (prog < 0.75) {
        keyLightRef.current.color.lerpColors(LOOM_COLOR_AMBER, LOOM_COLOR_GOLD, (prog - 0.35) / 0.4);
      } else {
        keyLightRef.current.color.lerpColors(LOOM_COLOR_GOLD, LOOM_COLOR_EMERALD, (prog - 0.75) / 0.25);
      }
      keyLightRef.current.intensity = 16 + boost * 3.5 + Math.sin(t * 1.4) * 2.5;
    }

    if (!reducedMotion) {
      ringRefs.current.forEach((grp, idx) => {
        if (!grp) return;
        const dir = idx % 2 === 0 ? 1 : -1;
        grp.rotation.z = t * (0.12 + idx * 0.01) * dir + prog * 2.8 * dir;
        grp.rotation.x = apertureGates[idx].tiltX + Math.sin(t * 0.45 + idx) * 0.1;
      });

      shardRefs.current.forEach((shard, idx) => {
        if (!shard) return;
        const meta = floatingShards[idx];
        shard.rotation.y += dt * meta.speed * (1 + boost);
        shard.rotation.x += dt * meta.speed * 0.65;
        shard.position.y = meta.position[1] + Math.sin(t * 1.2 + idx) * 0.18;
      });

      if (goldParticlesRef.current) {
        goldParticlesRef.current.rotation.z = t * 0.06 + prog * 1.6;
      }
      if (emeraldParticlesRef.current) {
        emeraldParticlesRef.current.rotation.z = -t * 0.075 - prog * 1.9;
      }
    }
  });

  return (
    <>
      <color attach="background" args={['#0b0a09']} />
      <fog attach="fog" args={['#0b0a09', 5, 25]} />

      <ambientLight intensity={0.44} color="#d6c5ae" />
      <pointLight ref={keyLightRef} position={[0, 1, 0]} intensity={18} color="#10b981" />
      <directionalLight position={[4, 6, 4]} intensity={0.9} color="#ffe5b4" />

      {/* Entrance Loom Ring Aperture at Z = -1.2 */}
      <group ref={heroLoomHubRef} position={[0, 0.1, -1.2]}>
        <mesh>
          <torusGeometry args={[2.05, 0.055, 16, 64]} />
          <meshPhysicalMaterial color="#181411" roughness={0.14} transparent opacity={0.48} />
        </mesh>
        <mesh>
          <torusGeometry args={[2.12, 0.018, 10, 64]} />
          <meshStandardMaterial
            color="#10b981"
            emissive="#10b981"
            emissiveIntensity={0.68}
            metalness={0.85}
            roughness={0.2}
          />
        </mesh>
        <mesh rotation={[Math.PI * 0.18, 0.35, 0]}>
          <torusGeometry args={[1.72, 0.015, 10, 64]} />
          <meshStandardMaterial
            color="#ffb703"
            emissive="#ff6b00"
            emissiveIntensity={0.55}
            metalness={0.88}
            roughness={0.22}
          />
        </mesh>
      </group>

      {/* Intertwined Sacred Timeline Golden Loom Filaments */}
      <mesh geometry={spineGeoA}>
        <meshStandardMaterial
          color="#ffb703"
          emissive="#ff8c00"
          emissiveIntensity={0.95}
          roughness={0.22}
        />
      </mesh>
      <mesh geometry={spineGeoB}>
        <meshStandardMaterial
          color="#ff6b00"
          emissive="#ff6b00"
          emissiveIntensity={0.72}
          roughness={0.28}
        />
      </mesh>

      {/* Loki Emerald Magic Temporal Branches */}
      {branchGeos.map((geo, idx) => (
        <mesh key={idx} geometry={geo}>
          <meshStandardMaterial
            color="#34d399"
            emissive="#10b981"
            emissiveIntensity={1.05}
            transparent
            opacity={0.82}
            roughness={0.2}
          />
        </mesh>
      ))}

      {/* 12 Concentric Obsidian-Glass + Brushed-Brass/Emerald Loom Aperture Gates */}
      {apertureGates.map((g, idx) => (
        <group
          key={idx}
          ref={(el) => {
            ringRefs.current[idx] = el;
          }}
          position={[0, 0, g.z]}
          rotation={[g.tiltX, g.tiltY, idx * 0.32]}
        >
          <mesh>
            <torusGeometry args={[g.radius, 0.042, 12, 64]} />
            <meshPhysicalMaterial
              color="#1b1815"
              roughness={0.18}
              metalness={0.35}
              transparent
              opacity={0.62}
            />
          </mesh>
          <mesh>
            <torusGeometry args={[g.radius + 0.05, 0.014, 10, 64]} />
            <meshStandardMaterial
              color={g.emeraldAccent ? '#10b981' : '#d4a64e'}
              emissive={g.emeraldAccent ? '#10b981' : '#ff6b00'}
              emissiveIntensity={0.48}
              metalness={0.86}
              roughness={0.22}
            />
          </mesh>
        </group>
      ))}

      {/* 28 Floating Emerald & Amber Temporal Crystal Prisms */}
      {floatingShards.map((shard, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            shardRefs.current[idx] = el;
          }}
          geometry={shardGeometries}
          position={shard.position}
          scale={shard.scale}
        >
          <meshStandardMaterial
            color={shard.isEmerald ? '#10b981' : '#ffb703'}
            emissive={shard.isEmerald ? '#059669' : '#ff6b00'}
            emissiveIntensity={0.78}
            metalness={0.45}
            roughness={0.18}
            transparent
            opacity={0.82}
          />
        </mesh>
      ))}

      {/* Gold Sacred Timeline Particle Stream */}
      <points ref={goldParticlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={goldPositions.length / 3}
            array={goldPositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#ffb703"
          size={0.068}
          transparent
          opacity={0.74}
          sizeAttenuation
        />
      </points>

      {/* Counter-Rotating Loki Emerald Magic Sparks */}
      <points ref={emeraldParticlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={emeraldPositions.length / 3}
            array={emeraldPositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#10b981"
          size={0.078}
          transparent
          opacity={0.78}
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
        camera={{ position: [0, 0, 4.6], fov: 50, near: 0.1, far: 42 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        style={{ width: '100%', height: '100%', display: 'block' }}
      >
        <TemporalLoomScene reducedMotion={reducedMotion} />
      </Canvas>
    </div>
  );
}
