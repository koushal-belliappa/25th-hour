import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { MissMinutes3D, MissMinutesAnimationState } from '../MissMinutes/MissMinutes3D';
import { getPreferredCanvasDpr } from '../../utils/webgl';

export type IntroStagePhase =
  | 'counting' // 0.0s - 1.2s: Camera Dive through dark clock gears + countdown
  | 'anomaly' // 1.2s - 2.5s: Temporal Split + amber shockwave + 25th wedge lock + 24:00 -> 25:00
  | 'reveal25' // late split / lock-in glow
  | 'falling' // 2.5s - 3.5s: Vertical beam + Miss Minutes spirals upward & spins mid-air
  | 'landing'
  | 'confused'
  | 'dialogue' // 3.5s+: Settled beside glassmorphic HUD card with cursor tracking & wink
  | 'portal'; // Exit zoom transition into homepage

interface IntroClockSceneProps {
  phase: IntroStagePhase;
  seconds: number;
  speaking: boolean;
  reducedMotion: boolean;
  hologramMode?: boolean;
  sequenceStartMs?: number;
}

function createCounterPlateTexture(displayText: string, mode: 'counting' | 'breach' | 'pocket'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0b0a09';
    ctx.fillRect(0, 0, 768, 256);
    ctx.strokeStyle =
      mode === 'breach'
        ? '#10b981'
        : mode === 'pocket'
          ? 'rgba(16, 185, 129, 0.9)'
          : 'rgba(255, 183, 3, 0.52)';
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, 748, 236);

    ctx.fillStyle = mode === 'breach' ? '#10b981' : mode === 'pocket' ? '#34d399' : '#ffb703';
    ctx.font = '700 120px "IBM Plex Mono", Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (mode !== 'counting') {
      ctx.shadowColor = 'rgba(16, 185, 129, 0.85)';
      ctx.shadowBlur = 26;
    }
    ctx.fillText(displayText, 384, 132);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Dark mechanical gear for the 0.0s - 1.2s camera dive */
function DiveGear3D({
  position,
  radius,
  teeth,
  color = '#2c241d',
  spinDir = 1,
  gearRefs,
  index,
}: {
  position: [number, number, number];
  radius: number;
  teeth: number;
  color?: string;
  spinDir?: number;
  gearRefs: React.MutableRefObject<Array<{ group: THREE.Group | null; dir: number }>>;
  index: number;
}) {
  const angles = useMemo(
    () => Array.from({ length: teeth }, (_, i) => (i / teeth) * Math.PI * 2),
    [teeth]
  );

  return (
    <group
      ref={(el) => {
        gearRefs.current[index] = { group: el, dir: spinDir };
      }}
      position={position}
    >
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[radius, radius, 0.08, 24]} />
        <meshStandardMaterial color={color} metalness={0.85} roughness={0.32} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[radius * 0.56, radius * 0.56, 0.095, 20]} />
        <meshStandardMaterial color="#0b0a09" metalness={0.5} roughness={0.45} />
      </mesh>
      {angles.map((a, idx) => (
        <mesh
          key={idx}
          position={[Math.cos(a) * (radius + 0.045), Math.sin(a) * (radius + 0.045), 0]}
          rotation={[0, 0, a]}
        >
          <boxGeometry args={[0.1, radius * 0.25, 0.075]} />
          <meshStandardMaterial color={color} metalness={0.85} roughness={0.28} />
        </mesh>
      ))}
    </group>
  );
}

/** Builds a 3D extruded ring sector wedge centered around angle 0 pointing +Y (12 o'clock) */
function createWedgeGeometry(innerR: number, outerR: number, arcRad: number, depth: number): THREE.ExtrudeGeometry {
  const half = arcRad / 2;
  const start = Math.PI / 2 - half;
  const end = Math.PI / 2 + half;
  const shape = new THREE.Shape();
  shape.moveTo(Math.cos(start) * innerR, Math.sin(start) * innerR);
  shape.lineTo(Math.cos(start) * outerR, Math.sin(start) * outerR);
  shape.absarc(0, 0, outerR, start, end, false);
  shape.lineTo(Math.cos(end) * innerR, Math.sin(end) * innerR);
  shape.absarc(0, 0, innerR, end, start, true);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.012,
    bevelSegments: 2,
    curveSegments: 10,
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

function IntroResponsiveCamera({
  phase,
  reducedMotion,
  sequenceStartMs,
}: {
  phase: IntroStagePhase;
  reducedMotion: boolean;
  sequenceStartMs: number;
}) {
  const { camera, size } = useThree();
  const baseDistRef = useRef(6.5);

  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const aspect = size.width / Math.max(1, size.height);
    const fov = aspect < 0.85 ? 50 : 42;
    const dist = Math.max(
      6.1,
      (aspect < 0.85 ? 2.4 : 2.75) /
        (Math.max(0.42, aspect) * Math.tan(THREE.MathUtils.degToRad(fov / 2)))
    );
    baseDistRef.current = dist;
    cam.fov = fov;
    if (reducedMotion) {
      cam.position.set(0, 0.35, dist);
      cam.lookAt(0, 0.1, 0);
    }
    cam.updateProjectionMatrix();
  }, [camera, size.width, size.height, reducedMotion]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const baseDist = baseDistRef.current;

    if (reducedMotion) {
      camera.position.set(0, 0.35, baseDist);
      camera.lookAt(0, 0.1, 0);
      return;
    }

    const px = THREE.MathUtils.clamp(state.pointer.x, -1, 1);
    const py = THREE.MathUtils.clamp(state.pointer.y, -1, 1);
    const elapsedSec = Math.max(0, (performance.now() - sequenceStartMs) / 1000);

    // 0.0s - 1.2s: Camera Dive starts zoomed deep inside dark clock gears, pulls rapidly backward
    let targetZ = baseDist;
    let targetX = px * 0.42;
    let targetY = 0.3 + py * 0.25;
    let lookY = 0.08;

    if (phase === 'counting') {
      const diveT = Math.min(1, elapsedSec / 1.2);
      const easedPull = 1 - Math.pow(1 - diveT, 3);
      targetZ = THREE.MathUtils.lerp(1.35, baseDist - 0.35, easedPull);
      targetY = THREE.MathUtils.lerp(-0.1, 0.28, easedPull) + py * 0.15;
    } else if (phase === 'anomaly' || phase === 'reveal25') {
      // Temporal Split camera jolt + close dramatic framing
      const shake = phase === 'anomaly' ? Math.sin(t * 58) * 0.055 : 0;
      targetZ = baseDist - 0.55;
      targetX = px * 0.35 + shake;
      targetY = 0.32 + py * 0.2 + (phase === 'anomaly' ? Math.cos(t * 48) * 0.035 : 0);
    } else if (phase === 'falling' || phase === 'landing' || phase === 'confused') {
      targetZ = baseDist + 0.15;
      targetY = 0.42 + py * 0.24;
      lookY = 0.15;
    } else if (phase === 'dialogue') {
      targetZ = baseDist + 0.2;
      targetY = 0.38 + py * 0.24;
      lookY = 0.1;
    } else if (phase === 'portal') {
      targetZ = 1.8;
      targetY = 0.25;
    }

    camera.position.x = THREE.MathUtils.damp(camera.position.x, targetX, 6.2, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, targetY, 6.2, dt);
    camera.position.z = THREE.MathUtils.damp(
      camera.position.z,
      targetZ,
      phase === 'counting' ? 7.5 : 4.8,
      dt
    );
    camera.lookAt(0, lookY, 0);
  });

  return null;
}

function IntroStageRig({
  phase,
  seconds,
  speaking,
  reducedMotion,
  hologramMode = true,
  sequenceStartMs = 0,
}: IntroClockSceneProps) {
  const chronoPrismRef = useRef<THREE.Group>(null);
  const dialGroupRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Group>(null);
  const ring2Ref = useRef<THREE.Group>(null);
  const ring3Ref = useRef<THREE.Group>(null);

  const glassWedgeRefs = useRef<Array<THREE.Mesh | null>>([]);
  const crystal25Ref = useRef<THREE.Mesh>(null);
  const shockWaveRef = useRef<THREE.Mesh>(null);
  const slashBeamRef = useRef<THREE.Mesh>(null);
  const filamentLeftRef = useRef<THREE.Mesh>(null);
  const filamentRightRef = useRef<THREE.Mesh>(null);
  const emitterBeamRef = useRef<THREE.Mesh>(null);
  const counterPlateRef = useRef<THREE.Mesh>(null);
  const particlesRef = useRef<THREE.Points>(null);
  const charWrapperRef = useRef<THREE.Group>(null);
  const gearRefs = useRef<Array<{ group: THREE.Group | null; dir: number }>>([]);

  const splitDone =
    phase === 'anomaly' ||
    phase === 'reveal25' ||
    phase === 'falling' ||
    phase === 'landing' ||
    phase === 'confused' ||
    phase === 'dialogue' ||
    phase === 'portal';

  const isSplitSettled =
    phase === 'reveal25' ||
    phase === 'falling' ||
    phase === 'landing' ||
    phase === 'confused' ||
    phase === 'dialogue' ||
    phase === 'portal';

  const showMissMinutes =
    phase === 'falling' ||
    phase === 'landing' ||
    phase === 'confused' ||
    phase === 'dialogue' ||
    phase === 'portal';

  const isSettledHero = phase === 'dialogue' || phase === 'portal';

  // Build reusable 3D extruded wedge geometries for the 24 dark glass segments + 25th amber crystal prism
  const { darkWedgeGeo, crystalWedgeGeo } = useMemo(() => {
    const darkArc = ((Math.PI * 2) / 24) * 0.84;
    const crystalArc = ((Math.PI * 2) / 24) * 1.18;
    return {
      darkWedgeGeo: createWedgeGeometry(0.32, 1.32, darkArc, 0.14),
      crystalWedgeGeo: createWedgeGeometry(0.32, 1.4, crystalArc, 0.22),
    };
  }, []);

  useEffect(() => {
    return () => {
      darkWedgeGeo.dispose();
      crystalWedgeGeo.dispose();
    };
  }, [darkWedgeGeo, crystalWedgeGeo]);

  // Digital counter flips: 23:59:55..59 -> 24:00:00 (emerald slash!) -> 24:00:01 (60-min pocket!)
  const counterLabel = isSplitSettled
    ? '24:00:01'
    : phase === 'anomaly'
      ? '24:00:00'
      : `23:59:${String(seconds).padStart(2, '0')}`;

  const counterMode: 'counting' | 'breach' | 'pocket' = isSplitSettled
    ? 'pocket'
    : phase === 'anomaly'
      ? 'breach'
      : 'counting';

  const counterTex = useMemo(
    () => createCounterPlateTexture(counterLabel, counterMode),
    [counterLabel, counterMode]
  );
  useEffect(() => () => counterTex.dispose(), [counterTex]);

  // Golden dust particles swirling across Z depth (-4 to +5) for camera dive
  const particlePositions = useMemo(() => {
    const count = 240;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const a = (i / count) * Math.PI * 16;
      const r = 0.45 + (i % 11) * 0.34;
      arr[i * 3] = Math.cos(a) * r;
      arr[i * 3 + 1] = Math.sin(a) * r * 0.85;
      arr[i * 3 + 2] = -3.8 + (i / count) * 8.6;
    }
    return arr;
  }, []);

  let charState: MissMinutesAnimationState = 'Waving';
  if (phase === 'falling' || phase === 'landing') charState = 'Excited';
  else if (phase === 'confused') charState = 'Pointing';
  else if (phase === 'dialogue') charState = speaking ? 'Speaking' : 'Waving';
  else if (phase === 'portal') charState = 'Celebrating';

  const splitStartRef = useRef<number | null>(null);
  const matStartRef = useRef<number | null>(null);

  useEffect(() => {
    if (phase === 'anomaly' && splitStartRef.current === null) {
      splitStartRef.current = performance.now();
    }
    if (phase === 'counting') {
      splitStartRef.current = null;
      matStartRef.current = null;
    }
    if (phase === 'falling' && matStartRef.current === null) {
      matStartRef.current = performance.now();
    }
  }, [phase]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const px = reducedMotion ? 0 : THREE.MathUtils.clamp(state.pointer.x, -1, 1);
    const py = reducedMotion ? 0 : THREE.MathUtils.clamp(state.pointer.y, -1, 1);

    // 1. Entire 3D Chrono-Prism Cursor Parallax (rotateX / rotateY) + slide slightly left once Miss Minutes settles
    if (chronoPrismRef.current) {
      const targetPrismX = isSettledHero ? -0.95 : 0;
      const targetPrismScale = isSettledHero ? 0.86 : 1.0;
      chronoPrismRef.current.position.x = THREE.MathUtils.damp(
        chronoPrismRef.current.position.x,
        targetPrismX,
        4.5,
        dt
      );
      const sc = THREE.MathUtils.damp(chronoPrismRef.current.scale.x, targetPrismScale, 4.5, dt);
      chronoPrismRef.current.scale.setScalar(sc);

      chronoPrismRef.current.rotation.y = THREE.MathUtils.damp(
        chronoPrismRef.current.rotation.y,
        px * 0.32,
        6,
        dt
      );
      chronoPrismRef.current.rotation.x = THREE.MathUtils.damp(
        chronoPrismRef.current.rotation.x,
        -py * 0.24,
        6,
        dt
      );
    }

    // 2. Three concentric gyroscope astrolabe rings (smoked glass + brushed brass)
    if (!reducedMotion) {
      if (ring1Ref.current) {
        ring1Ref.current.rotation.z = t * 0.24;
        ring1Ref.current.rotation.x = 0.22 + Math.sin(t * 0.45) * 0.14;
      }
      if (ring2Ref.current) {
        ring2Ref.current.rotation.y = -t * 0.34;
        ring2Ref.current.rotation.x = -0.35 + Math.cos(t * 0.52) * 0.16;
      }
      if (ring3Ref.current) {
        ring3Ref.current.rotation.x = t * 0.42;
        ring3Ref.current.rotation.y = 0.45 + Math.sin(t * 0.38) * 0.18;
      }
    }

    // 3. Dark mechanical gears for deep camera dive
    if (!reducedMotion) {
      gearRefs.current.forEach((entry) => {
        if (entry?.group) {
          entry.group.rotation.z += dt * 0.55 * entry.dir;
        }
      });
    }

    // 4. 24 Dark Glass Wedges + Sliding 25th Amber Crystal Prism Lock-in
    const expandVal = splitDone ? 1 : 0;
    const gapRad = expandVal * ((Math.PI * 2) / 25) * 1.15;

    glassWedgeRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      // Distribute 24 dark glass segments cleanly around the circle leaving gap at 12 o'clock (angle 0)
      const frac = (idx + 0.5) / 24;
      const baseAngle = gapRad * 0.5 + frac * (Math.PI * 2 - gapRad);
      const radialPush = expandVal * 0.085;
      mesh.rotation.z = THREE.MathUtils.damp(mesh.rotation.z, -baseAngle, 7, dt);
      mesh.position.z = THREE.MathUtils.damp(
        mesh.position.z,
        phase === 'anomaly' && idx % 2 === 0 ? 0.05 : 0,
        8,
        dt
      );
      mesh.position.x = THREE.MathUtils.damp(mesh.position.x, Math.sin(baseAngle) * radialPush, 7, dt);
      mesh.position.y = THREE.MathUtils.damp(mesh.position.y, Math.cos(baseAngle) * radialPush, 7, dt);
    });

    if (crystal25Ref.current) {
      const targetCrystalZ = isSplitSettled ? 0.08 : phase === 'anomaly' ? 0.45 : -1.8;
      const targetCrystalScale = splitDone ? 1 : 0.01;
      crystal25Ref.current.position.z = THREE.MathUtils.damp(
        crystal25Ref.current.position.z,
        targetCrystalZ,
        6.5,
        dt
      );
      crystal25Ref.current.position.y = THREE.MathUtils.damp(
        crystal25Ref.current.position.y,
        splitDone ? 0.04 : 0.55,
        6.5,
        dt
      );
      const cs = THREE.MathUtils.damp(crystal25Ref.current.scale.x, targetCrystalScale, 7, dt);
      crystal25Ref.current.scale.setScalar(cs);
      crystal25Ref.current.visible = cs > 0.03;
    }

    // 5. Loki Emerald Energy Slash & Breach Shockwave (at 24:00:00 -> 24:00:01)
    if (shockWaveRef.current) {
      const activeShock = (phase === 'anomaly' || phase === 'reveal25') && !reducedMotion;
      shockWaveRef.current.visible = activeShock;
      if (activeShock && splitStartRef.current !== null) {
        const el = Math.max(0, (performance.now() - splitStartRef.current) / 1000);
        const sScale = 0.35 + el * 3.1;
        shockWaveRef.current.scale.setScalar(sScale);
        const mat = shockWaveRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = Math.max(0, 0.85 - el * 0.58);
      }
    }

    if (slashBeamRef.current) {
      const slashOpacity = phase === 'anomaly' ? 0.92 : phase === 'reveal25' ? 0.48 : isSplitSettled ? 0.16 : 0;
      const mat = slashBeamRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = THREE.MathUtils.damp(mat.opacity, slashOpacity, 8, dt);
      slashBeamRef.current.visible = mat.opacity > 0.01;
    }

    // Horizontal Sacred Timeline filaments part cleanly on emerald slash
    if (filamentLeftRef.current && filamentRightRef.current) {
      const splitOffset = splitDone ? 1.55 : 0;
      filamentLeftRef.current.position.x = THREE.MathUtils.damp(
        filamentLeftRef.current.position.x,
        -2.6 - splitOffset,
        6,
        dt
      );
      filamentRightRef.current.position.x = THREE.MathUtils.damp(
        filamentRightRef.current.position.x,
        2.6 + splitOffset,
        6,
        dt
      );
    }

    // 6. Vertical Hologram Beam shooting out of brass emitter core (2.5s - 3.5s+)
    if (emitterBeamRef.current) {
      const targetOpacity = showMissMinutes ? (phase === 'falling' ? 0.28 : 0.14) : 0;
      const mat = emitterBeamRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = THREE.MathUtils.damp(mat.opacity, targetOpacity, 6, dt);
      emitterBeamRef.current.visible = mat.opacity > 0.01;
    }

    // 7. Miss Minutes Spirals Upward (2.5s - 3.5s), mid-air spin, settles beside hero headline
    if (charWrapperRef.current) {
      charWrapperRef.current.visible = showMissMinutes;
      if (showMissMinutes) {
        const matEl =
          matStartRef.current !== null
            ? Math.max(0, (performance.now() - matStartRef.current) / 1000)
            : 1;
        const spiralP = reducedMotion ? 1 : Math.min(1, matEl / 0.95);
        const smoothSpiral = 1 - Math.pow(1 - spiralP, 3);

        const goalX = isSettledHero ? 1.05 : 0;
        const goalY = isSettledHero ? -0.78 : -0.18;
        const goalZ = isSettledHero ? 0.55 : 0.75;

        const spiralX = (1 - smoothSpiral) * Math.sin(spiralP * Math.PI * 3.5) * 0.45;
        const spiralY = THREE.MathUtils.lerp(-1.25, goalY, smoothSpiral);
        const spiralSpin = (1 - smoothSpiral) * Math.PI * 4;

        charWrapperRef.current.position.x = THREE.MathUtils.damp(
          charWrapperRef.current.position.x,
          goalX + spiralX,
          5.5,
          dt
        );
        charWrapperRef.current.position.y = THREE.MathUtils.damp(
          charWrapperRef.current.position.y,
          spiralY,
          5.5,
          dt
        );
        charWrapperRef.current.position.z = THREE.MathUtils.damp(
          charWrapperRef.current.position.z,
          goalZ,
          5.5,
          dt
        );
        charWrapperRef.current.rotation.y = isSettledHero ? -0.2 : spiralSpin;
      }
    }

    // 8. Golden Dust Drift during Camera Dive & Split
    if (particlesRef.current && !reducedMotion) {
      particlesRef.current.rotation.z = t * 0.18;
      particlesRef.current.rotation.y = px * 0.18;
    }
  });

  return (
    <>
      <IntroResponsiveCamera
        phase={phase}
        reducedMotion={reducedMotion}
        sequenceStartMs={sequenceStartMs}
      />
      <color attach="background" args={['#0b0a09']} />
      <fog attach="fog" args={['#0b0a09', 7, 22]} />

      <ambientLight intensity={0.48} color="#d8c6b0" />
      <spotLight
        position={[2.5, 5.2, 6]}
        intensity={62}
        angle={0.55}
        penumbra={0.8}
        color="#ffe5b4"
        castShadow
      />
      <pointLight
        position={[0, 0.2, 2.2]}
        intensity={splitDone ? 18 : 6}
        color={phase === 'anomaly' ? '#10b981' : '#ff8c00'}
      />

      {/* Horizontal Golden Sacred Timeline Filaments (Part on Emerald Breach) */}
      <mesh ref={filamentLeftRef} position={[-2.6, 0.1, -0.35]}>
        <boxGeometry args={[5.2, 0.045, 0.045]} />
        <meshStandardMaterial color="#ffb703" emissive="#ff9e00" emissiveIntensity={1.4} />
      </mesh>
      <mesh ref={filamentRightRef} position={[2.6, 0.1, -0.35]}>
        <boxGeometry args={[5.2, 0.045, 0.045]} />
        <meshStandardMaterial color="#ffb703" emissive="#ff9e00" emissiveIntensity={1.4} />
      </mesh>

      {/* Deep Dark Clock Gears for 0.0s - 1.2s Camera Dive Tunnel */}
      <group position={[0, 0, 0]}>
        <DiveGear3D index={0} gearRefs={gearRefs} position={[-1.45, -0.75, 2.45]} radius={0.62} teeth={14} spinDir={1} />
        <DiveGear3D index={1} gearRefs={gearRefs} position={[1.55, 0.68, 1.95]} radius={0.58} teeth={12} color="#3a2c20" spinDir={-1} />
        <DiveGear3D index={2} gearRefs={gearRefs} position={[-1.95, 1.05, 0.9]} radius={0.78} teeth={16} color="#5e4324" spinDir={1} />
        <DiveGear3D index={3} gearRefs={gearRefs} position={[2.05, -0.95, 0.65]} radius={0.72} teeth={14} color="#241c16" spinDir={-1} />
      </group>

      {/* =====================================================================
          3D CHRONO-PRISM (CONCENTRIC ASTROLABE RINGS + 24 DARK GLASS WEDGES + 25TH WEDGE)
          ===================================================================== */}
      <group ref={chronoPrismRef} position={[0, 0.1, -0.15]}>
        {/* Outer Ring 1: Smoked Glass (transmission) + Brushed Brass */}
        <group ref={ring1Ref}>
          <mesh>
            <torusGeometry args={[2.32, 0.09, 18, 72]} />
            <meshPhysicalMaterial
              color="#1c1916"
              transmission={0.72}
              thickness={0.22}
              roughness={0.14}
              metalness={0.2}
              transparent
              opacity={0.56}
            />
          </mesh>
          <mesh>
            <torusGeometry args={[2.41, 0.018, 10, 72]} />
            <meshStandardMaterial color="#d4a64e" metalness={0.9} roughness={0.22} />
          </mesh>
        </group>

        {/* Middle Ring 2: Smoked Glass (transmission) + Brushed Brass */}
        <group ref={ring2Ref}>
          <mesh>
            <torusGeometry args={[1.96, 0.075, 16, 68]} />
            <meshPhysicalMaterial
              color="#221d18"
              transmission={0.68}
              thickness={0.2}
              roughness={0.15}
              metalness={0.25}
              transparent
              opacity={0.54}
            />
          </mesh>
          <mesh>
            <torusGeometry args={[1.88, 0.016, 10, 68]} />
            <meshStandardMaterial color="#b87333" metalness={0.88} roughness={0.25} />
          </mesh>
        </group>

        {/* Inner Ring 3: Gyroscope Smoked Glass + Brass & Amber Rim */}
        <group ref={ring3Ref}>
          <mesh>
            <torusGeometry args={[1.64, 0.055, 16, 64]} />
            <meshPhysicalMaterial
              color="#292119"
              transmission={0.64}
              thickness={0.18}
              roughness={0.14}
              metalness={0.3}
              transparent
              opacity={0.52}
            />
          </mesh>
          <mesh>
            <torusGeometry args={[1.7, 0.014, 10, 64]} />
            <meshStandardMaterial
              color="#d4a64e"
              emissive={splitDone ? '#ff6b00' : '#000000'}
              emissiveIntensity={splitDone ? 0.55 : 0}
              metalness={0.9}
              roughness={0.2}
            />
          </mesh>
        </group>

        {/* Center 3D Extruded Clock Dial: 24 Dark Glass Segments + 25th Amber Crystal Wedge */}
        <group ref={dialGroupRef}>
          {Array.from({ length: 24 }, (_, idx) => (
            <mesh
              key={idx}
              ref={(el) => {
                glassWedgeRefs.current[idx] = el;
              }}
              geometry={darkWedgeGeo}
              castShadow
              receiveShadow
            >
              <meshPhysicalMaterial
                color="#14110f"
                roughness={0.18}
                metalness={0.38}
                transparent
                opacity={0.78}
              />
            </mesh>
          ))}

          {/* The 25th Glowing Temporal Pocket Wedge (Loki Emerald Breach -> Amber/Emerald Pocket) */}
          <mesh ref={crystal25Ref} geometry={crystalWedgeGeo} position={[0, 0.55, -1.8]} scale={0.01} visible={false}>
            <meshPhysicalMaterial
              color={phase === 'anomaly' ? '#10b981' : '#34d399'}
              emissive="#10b981"
              emissiveIntensity={1.75}
              roughness={0.12}
              metalness={0.15}
              transparent
              opacity={0.88}
            />
          </mesh>

          {/* Central Brass Holographic Emitter Core */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.31, 0.34, 0.22, 28]} />
            <meshStandardMaterial color="#d4a64e" metalness={0.9} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0, 0.12]}>
            <ringGeometry args={[0.14, 0.25, 28]} />
            <meshBasicMaterial color={splitDone ? '#10b981' : '#ffb703'} side={THREE.DoubleSide} />
          </mesh>

          {/* Digital Counter Plate below Center Core (23:59:58..59 -> 24:00:00 -> 24:00:01) */}
          <mesh ref={counterPlateRef} position={[0, -0.58, 0.16]}>
            <planeGeometry args={[1.18, 0.38]} />
            <meshBasicMaterial map={counterTex} />
          </mesh>

          {/* Loki Emerald Energy Slash Diagonal Beam at 24:00:00 */}
          <mesh ref={slashBeamRef} position={[0, 0.15, 0.28]} rotation={[0, 0, -0.38]} visible={false}>
            <planeGeometry args={[0.14, 4.6]} />
            <meshBasicMaterial color="#10b981" transparent opacity={0} side={THREE.DoubleSide} />
          </mesh>

          {/* Emerald Breach Shockwave at Temporal Split */}
          <mesh ref={shockWaveRef} position={[0, 0, 0.18]} visible={false}>
            <ringGeometry args={[0.92, 1.06, 48]} />
            <meshBasicMaterial color="#10b981" transparent opacity={0.85} side={THREE.DoubleSide} />
          </mesh>

          {/* Vertical Beam of Warm Orange Light Shooting From Dial Center */}
          <mesh ref={emitterBeamRef} position={[0, 1.15, 0.12]} visible={false}>
            <cylinderGeometry args={[0.82, 0.24, 2.4, 28, 1, true]} />
            <meshBasicMaterial
              color="#ff8c00"
              transparent
              opacity={0}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        </group>
      </group>

      {/* Golden Dust Vortex Drifting Past Camera Lens */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={particlePositions.length / 3}
            array={particlePositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial color="#ffb703" size={0.058} transparent opacity={0.8} sizeAttenuation />
      </points>

      {/* Miss Minutes 3D Volumetric Hologram Rising Out of the 25th Wedge */}
      <group ref={charWrapperRef} position={[0, -0.9, 0.75]} visible={false}>
        <MissMinutes3D
          animationState={charState}
          speaking={speaking}
          reducedMotion={reducedMotion}
          displayMode={hologramMode ? 'hologram' : 'physical'}
          trackCursor={isSettledHero}
          scale={0.92}
        />
      </group>
    </>
  );
}

export function IntroClockScene(props: IntroClockSceneProps) {
  return (
    <Canvas
      shadows
      dpr={getPreferredCanvasDpr()}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      style={{ width: '100%', height: '100%', display: 'block' }}
    >
      <IntroStageRig {...props} />
    </Canvas>
  );
}
