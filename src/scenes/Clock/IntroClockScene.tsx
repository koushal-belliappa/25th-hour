import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { MissMinutes3D, MissMinutesAnimationState } from '../MissMinutes/MissMinutes3D';

export type IntroStagePhase =
  | 'counting'
  | 'anomaly'
  | 'reveal25'
  | 'falling'
  | 'landing'
  | 'confused'
  | 'dialogue'
  | 'portal';

interface IntroClockSceneProps {
  phase: IntroStagePhase;
  seconds: number;
  speaking: boolean;
  reducedMotion: boolean;
  bounceStartMs: number;
  hologramMode?: boolean;
}

function createClockTimeTexture(displayTime: string, highlightAmber: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const bgGrad = ctx.createLinearGradient(0, 0, 0, 384);
    bgGrad.addColorStop(0, '#071713');
    bgGrad.addColorStop(0.5, '#0c231c');
    bgGrad.addColorStop(1, '#06130f');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 1024, 384);

    ctx.strokeStyle = highlightAmber ? '#ff9635' : '#d4a64e';
    ctx.lineWidth = 10;
    ctx.strokeRect(12, 12, 1000, 360);

    // Inner engraved brass rule
    ctx.strokeStyle = highlightAmber ? 'rgba(255, 150, 53, 0.45)' : 'rgba(212, 166, 78, 0.3)';
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 28, 968, 328);

    // Split-flap horizontal mechanical seam
    ctx.fillStyle = highlightAmber ? '#ff9635' : 'rgba(212, 166, 78, 0.42)';
    ctx.fillRect(24, 190, 976, 5);

    ctx.fillStyle = highlightAmber ? '#ff9635' : '#f4e7ce';
    ctx.font = '700 176px "IBM Plex Mono", Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (highlightAmber) {
      ctx.shadowColor = 'rgba(255, 150, 53, 0.72)';
      ctx.shadowBlur = 28;
    }
    ctx.fillText(displayTime, 512, 198);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Procedural 3D toothed brass gear built from Three.js primitives */
function BrassGear3D({
  position,
  radius = 0.42,
  teeth = 12,
  thickness = 0.09,
  color = '#d4a64e',
  spinRef,
}: {
  position: [number, number, number];
  radius?: number;
  teeth?: number;
  thickness?: number;
  color?: string;
  spinRef?: React.RefObject<THREE.Group>;
}) {
  const angles = useMemo(
    () => Array.from({ length: teeth }, (_, i) => (i / teeth) * Math.PI * 2),
    [teeth]
  );

  return (
    <group ref={spinRef} position={position}>
      {/* Outer toothed rim */}
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[radius, radius, thickness, 24]} />
        <meshStandardMaterial color={color} metalness={0.86} roughness={0.24} />
      </mesh>
      {/* Inner recessed web */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[radius * 0.62, radius * 0.62, thickness + 0.015, 20]} />
        <meshStandardMaterial color="#091c17" metalness={0.45} roughness={0.45} />
      </mesh>
      {/* Center brass hub */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[radius * 0.24, radius * 0.24, thickness + 0.04, 16]} />
        <meshStandardMaterial color="#f4e7ce" metalness={0.82} roughness={0.22} />
      </mesh>
      {/* Spokes */}
      {[0, 1, 2].map((s) => (
        <mesh key={s} rotation={[0, 0, (s * Math.PI) / 3]}>
          <boxGeometry args={[radius * 1.45, radius * 0.14, thickness * 0.85]} />
          <meshStandardMaterial color={color} metalness={0.84} roughness={0.25} />
        </mesh>
      ))}
      {/* Radial gear teeth */}
      {angles.map((a, idx) => (
        <mesh
          key={idx}
          position={[Math.cos(a) * (radius + 0.045), Math.sin(a) * (radius + 0.045), 0]}
          rotation={[0, 0, a]}
          castShadow
        >
          <boxGeometry args={[0.11, radius * 0.28, thickness * 0.92]} />
          <meshStandardMaterial color={color} metalness={0.88} roughness={0.22} />
        </mesh>
      ))}
    </group>
  );
}

/** Sculpted Art-Deco 3D beveled numeral assembly for "25" */
function SculptedNumeral25({
  visible,
  reducedMotion,
}: {
  visible: boolean;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const pulseMatRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    if (!groupRef.current) return;

    const targetScale = visible ? 1 : 0.001;
    const nextS = THREE.MathUtils.damp(groupRef.current.scale.x, targetScale, 7, dt);
    groupRef.current.scale.setScalar(nextS);
    groupRef.current.visible = nextS > 0.02;

    if (visible && !reducedMotion) {
      groupRef.current.position.z = THREE.MathUtils.damp(groupRef.current.position.z, 0.34, 5, dt);
      groupRef.current.rotation.y = Math.sin(t * 1.35) * 0.18;
      groupRef.current.rotation.x = Math.cos(t * 1.1) * 0.06;
    }
    if (pulseMatRef.current) {
      pulseMatRef.current.emissiveIntensity = 1.15 + Math.sin(t * 3.8) * 0.35;
    }
  });

  const barMat = (
    <meshStandardMaterial
      ref={pulseMatRef}
      color="#ff9635"
      emissive="#d46818"
      emissiveIntensity={1.2}
      metalness={0.72}
      roughness={0.22}
    />
  );

  // Segments for crisp symmetric Art-Deco "2" and "5"
  const digit2Segments: Array<[number, number, number, number]> = [
    [0, 0.3, 0.42, 0.1],
    [0.16, 0.15, 0.1, 0.32],
    [0, 0, 0.42, 0.1],
    [-0.16, -0.15, 0.1, 0.32],
    [0, -0.3, 0.42, 0.1],
  ];
  const digit5Segments: Array<[number, number, number, number]> = [
    [0, 0.3, 0.42, 0.1],
    [-0.16, 0.15, 0.1, 0.32],
    [0, 0, 0.42, 0.1],
    [0.16, -0.15, 0.1, 0.32],
    [0, -0.3, 0.42, 0.1],
  ];

  return (
    <group ref={groupRef} position={[0, 0.02, 0.12]} scale={0.001}>
      {/* Digit 2 */}
      <group position={[-0.29, 0, 0]}>
        {digit2Segments.map(([x, y, w, h], idx) => (
          <mesh key={idx} position={[x, y, 0]} castShadow>
            <boxGeometry args={[w, h, 0.16]} />
            {barMat}
          </mesh>
        ))}
      </group>
      {/* Digit 5 */}
      <group position={[0.29, 0, 0]}>
        {digit5Segments.map(([x, y, w, h], idx) => (
          <mesh key={idx} position={[x, y, 0]} castShadow>
            <boxGeometry args={[w, h, 0.16]} />
            {barMat}
          </mesh>
        ))}
      </group>
    </group>
  );
}

function IntroResponsiveCamera({
  phase,
  reducedMotion,
}: {
  phase: IntroStagePhase;
  reducedMotion: boolean;
}) {
  const { camera, size } = useThree();
  const baseDistRef = useRef(6.2);

  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const aspect = size.width / Math.max(1, size.height);
    const fov = aspect < 0.85 ? 48 : 40;
    const dist = Math.max(
      5.7,
      (aspect < 0.85 ? 2.25 : 2.65) /
        (Math.max(0.42, aspect) * Math.tan(THREE.MathUtils.degToRad(fov / 2)))
    );
    baseDistRef.current = dist;
    cam.fov = fov;
    cam.position.set(0, 1.38, dist);
    cam.lookAt(0, 0.82, 0);
    cam.updateProjectionMatrix();
  }, [camera, size.width, size.height]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const baseDist = baseDistRef.current;

    if (reducedMotion) {
      camera.position.set(0, 1.38, baseDist);
      camera.lookAt(0, 0.82, 0);
      return;
    }

    // Subtle pointer 3D parallax offset across all phases
    const px = THREE.MathUtils.clamp(state.pointer.x, -1, 1) * 0.42;
    const py = THREE.MathUtils.clamp(state.pointer.y, -1, 1) * 0.22;

    let targetZ = baseDist;
    let targetY = 1.38 + py;
    let targetX = px;
    let lookY = 0.85;

    if (phase === 'counting') {
      targetZ = baseDist - 0.55;
      targetY = 1.24 + py * 0.7;
      lookY = 1.05;
    } else if (phase === 'anomaly') {
      targetZ = baseDist - 0.92;
      targetX = px + Math.sin(t * 52) * 0.07;
      targetY = 1.24 + Math.cos(t * 44) * 0.04 + py * 0.6;
      lookY = 1.06;
    } else if (phase === 'reveal25') {
      targetZ = baseDist + 0.15;
      targetY = 1.48 + py;
      lookY = 1.15;
    } else if (phase === 'portal') {
      targetZ = baseDist - 1.1;
      targetY = 1.35 + py * 0.5;
      lookY = 1.02;
    }

    camera.position.x = THREE.MathUtils.damp(camera.position.x, targetX, 5.5, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, targetY, 5.5, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, targetZ, 4.2, dt);
    camera.lookAt(0, lookY, 0);
  });

  return null;
}

function IntroStageRig({
  phase,
  seconds,
  speaking,
  reducedMotion,
  bounceStartMs,
  hologramMode = true,
}: IntroClockSceneProps) {
  const clockAssemblyRef = useRef<THREE.Group>(null);
  const halfLeftRef = useRef<THREE.Group>(null);
  const halfRightRef = useRef<THREE.Group>(null);
  const flapPlateRef = useRef<THREE.Mesh>(null);
  const crackBeamRef = useRef<THREE.Mesh>(null);
  const handRef = useRef<THREE.Mesh>(null);

  const gearLRef = useRef<THREE.Group>(null);
  const gearRRef = useRef<THREE.Group>(null);
  const gearTopRef = useRef<THREE.Group>(null);
  const gearBackRef = useRef<THREE.Group>(null);

  const gyroOuterRef = useRef<THREE.Mesh>(null);
  const gyroMidRef = useRef<THREE.Mesh>(null);
  const gyroInnerRef = useRef<THREE.Mesh>(null);
  const portalCoreRef = useRef<THREE.Mesh>(null);

  const astro1Ref = useRef<THREE.Mesh>(null);
  const astro2Ref = useRef<THREE.Mesh>(null);

  const cabinetRef = useRef<THREE.Group>(null);
  const drawerGlowRef = useRef<THREE.Mesh>(null);
  const shadowDiscRef = useRef<THREE.Mesh>(null);
  const shockRingRef = useRef<THREE.Mesh>(null);
  const charRef = useRef<THREE.Group>(null);
  const dustRefs = useRef<Array<THREE.Mesh | null>>([]);
  const goldenParticlesRef = useRef<THREE.Points>(null);

  const lastSecRef = useRef(seconds);
  const flapProgressRef = useRef(0);

  useEffect(() => {
    if (lastSecRef.current !== seconds) {
      lastSecRef.current = seconds;
      flapProgressRef.current = 1;
    }
  }, [seconds]);

  const timeString =
    phase === 'reveal25' ||
    phase === 'falling' ||
    phase === 'landing' ||
    phase === 'confused' ||
    phase === 'dialogue' ||
    phase === 'portal'
      ? '24:00:25'
      : `23:59:${String(seconds).padStart(2, '0')}`;

  const timeTexture = useMemo(
    () => createClockTimeTexture(timeString, phase !== 'counting'),
    [timeString, phase]
  );
  useEffect(() => () => timeTexture.dispose(), [timeTexture]);

  // 260-particle 3D spiral helix vortex extending forward and back in Z
  const particlePositions = useMemo(() => {
    const count = 260;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const t = i / count;
      const angle = t * Math.PI * 14;
      const radius = 0.45 + Math.pow(t, 0.72) * 3.4;
      arr[i * 3] = Math.cos(angle) * radius;
      arr[i * 3 + 1] = 1.25 + Math.sin(angle) * radius * 0.78;
      arr[i * 3 + 2] = -2.8 + t * 5.1;
    }
    return arr;
  }, []);

  const showCharacter =
    phase === 'falling' ||
    phase === 'landing' ||
    phase === 'confused' ||
    phase === 'dialogue' ||
    phase === 'portal';

  const isSplitOpen = phase === 'reveal25' || showCharacter;

  let charState: MissMinutesAnimationState = 'Idle';
  if (phase === 'falling') charState = 'Falling';
  else if (phase === 'landing') charState = 'Landing';
  else if (phase === 'confused') charState = 'Thinking';
  else if (phase === 'dialogue') charState = speaking ? 'Speaking' : 'Waving';
  else if (phase === 'portal') charState = 'Celebrating';

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const px = reducedMotion ? 0 : THREE.MathUtils.clamp(state.pointer.x, -1, 1);
    const py = reducedMotion ? 0 : THREE.MathUtils.clamp(state.pointer.y, -1, 1);

    // 1. Chronometer overall elevation & gentle hover/parallax
    if (clockAssemblyRef.current) {
      const targetY = showCharacter ? 1.88 : 1.15;
      const targetZ = showCharacter ? -1.42 : -0.62;
      const targetScale = showCharacter ? 0.78 : 1.0;

      clockAssemblyRef.current.position.y = THREE.MathUtils.damp(
        clockAssemblyRef.current.position.y,
        targetY + (reducedMotion ? 0 : Math.sin(t * 1.4) * 0.03),
        4.5,
        dt
      );
      clockAssemblyRef.current.position.z = THREE.MathUtils.damp(
        clockAssemblyRef.current.position.z,
        targetZ,
        4.5,
        dt
      );
      const s = THREE.MathUtils.damp(clockAssemblyRef.current.scale.x, targetScale, 5, dt);
      clockAssemblyRef.current.scale.setScalar(s);

      if (!reducedMotion) {
        clockAssemblyRef.current.rotation.y = THREE.MathUtils.damp(
          clockAssemblyRef.current.rotation.y,
          px * 0.16,
          5,
          dt
        );
        clockAssemblyRef.current.rotation.x = THREE.MathUtils.damp(
          clockAssemblyRef.current.rotation.x,
          -py * 0.08,
          5,
          dt
        );
      }
    }

    // 2. Left & right 3D split housing doors opening outward on reveal25+
    if (halfLeftRef.current && halfRightRef.current) {
      const splitOffset = isSplitOpen ? 0.92 : phase === 'anomaly' ? 0.08 : 0;
      const splitRot = isSplitOpen ? 0.48 : phase === 'anomaly' ? 0.05 : 0;
      const splitBack = isSplitOpen ? -0.28 : 0;

      halfLeftRef.current.position.x = THREE.MathUtils.damp(
        halfLeftRef.current.position.x,
        -splitOffset,
        6,
        dt
      );
      halfLeftRef.current.position.z = THREE.MathUtils.damp(
        halfLeftRef.current.position.z,
        splitBack,
        6,
        dt
      );
      halfLeftRef.current.rotation.y = THREE.MathUtils.damp(
        halfLeftRef.current.rotation.y,
        splitRot,
        6,
        dt
      );

      halfRightRef.current.position.x = THREE.MathUtils.damp(
        halfRightRef.current.position.x,
        splitOffset,
        6,
        dt
      );
      halfRightRef.current.position.z = THREE.MathUtils.damp(
        halfRightRef.current.position.z,
        splitBack,
        6,
        dt
      );
      halfRightRef.current.rotation.y = THREE.MathUtils.damp(
        halfRightRef.current.rotation.y,
        -splitRot,
        6,
        dt
      );
    }

    // 3. 3D split-flap card mechanical hinge flip on each tick
    if (flapPlateRef.current) {
      if (flapProgressRef.current > 0.01 && !reducedMotion) {
        flapProgressRef.current = THREE.MathUtils.damp(flapProgressRef.current, 0, 12, dt);
        flapPlateRef.current.rotation.x = -flapProgressRef.current * Math.PI * 0.72;
      } else {
        flapPlateRef.current.rotation.x = 0;
      }
    }

    // 4. Anomaly vertical dimensional light seam
    if (crackBeamRef.current) {
      const targetCrackScale =
        phase === 'anomaly' ? 1.15 : isSplitOpen ? 0.75 : 0.001;
      const cs = THREE.MathUtils.damp(crackBeamRef.current.scale.x, targetCrackScale, 8, dt);
      crackBeamRef.current.scale.set(cs, isSplitOpen || phase === 'anomaly' ? 1 : 0.001, 1);
      crackBeamRef.current.visible = cs > 0.02;
    }

    // 5. Analog vibrating hand
    if (handRef.current) {
      if (phase === 'anomaly' && !reducedMotion) {
        handRef.current.rotation.z = Math.sin(t * 64) * 0.22;
      } else {
        handRef.current.rotation.z = -((seconds - 55) / 5) * 0.55;
      }
    }

    // 6. Exposed interlocking 3D gears
    if (!reducedMotion) {
      const gearSpeed =
        phase === 'counting'
          ? 0.65
          : phase === 'anomaly'
            ? Math.sin(t * 48) * 3.8
            : 1.25;
      if (gearLRef.current) gearLRef.current.rotation.z += dt * gearSpeed;
      if (gearRRef.current) gearRRef.current.rotation.z -= dt * gearSpeed * 1.15;
      if (gearTopRef.current) gearTopRef.current.rotation.z -= dt * gearSpeed * 0.85;
      if (gearBackRef.current) gearBackRef.current.rotation.z += dt * gearSpeed * 0.4;
    }

    // 7. Three-axis Golden Gyroscope Portal Rings
    const portalScaleTarget =
      phase === 'anomaly'
        ? 0.28
        : phase === 'reveal25'
          ? 1.16
          : phase === 'portal'
            ? 2.25
            : showCharacter
              ? 1.05
              : 0.001;

    [gyroOuterRef, gyroMidRef, gyroInnerRef].forEach((ref, idx) => {
      const m = ref.current;
      if (!m) return;
      const sc = THREE.MathUtils.damp(m.scale.x, portalScaleTarget, 4.5, dt);
      m.scale.setScalar(sc);
      m.visible = sc > 0.02;
      if (!reducedMotion && m.visible) {
        if (idx === 0) {
          m.rotation.z = t * 0.45;
          m.rotation.x = Math.sin(t * 0.6) * 0.28;
        } else if (idx === 1) {
          m.rotation.y = t * 0.72;
          m.rotation.z = -t * 0.35;
        } else {
          m.rotation.x = t * 0.95;
          m.rotation.y = -t * 0.52;
        }
      }
    });

    if (portalCoreRef.current) {
      const coreTarget = isSplitOpen ? (phase === 'portal' ? 2.4 : 1.0) : 0.001;
      const cs = THREE.MathUtils.damp(portalCoreRef.current.scale.x, coreTarget, 4.2, dt);
      portalCoreRef.current.scale.setScalar(cs);
      portalCoreRef.current.visible = cs > 0.02;
    }

    // Distant 3D astrolabe background rings
    if (!reducedMotion) {
      if (astro1Ref.current) {
        astro1Ref.current.rotation.z = t * 0.09;
        astro1Ref.current.rotation.y = 0.25 + px * 0.14;
      }
      if (astro2Ref.current) {
        astro2Ref.current.rotation.z = -t * 0.06;
        astro2Ref.current.rotation.x = -0.35 + py * 0.12;
      }
    }

    // 8. 3D Particle Vortex
    if (goldenParticlesRef.current) {
      const showGold = phase !== 'counting';
      goldenParticlesRef.current.visible = showGold;
      if (showGold && !reducedMotion) {
        const rotSpeed = phase === 'anomaly' ? 1.15 : 0.42;
        goldenParticlesRef.current.rotation.z += dt * rotSpeed;
        goldenParticlesRef.current.rotation.y = px * 0.22;
      }
    }

    // 9. Vintage Cabinet rise & glowing Drawer 25 seam
    if (cabinetRef.current) {
      const cabTargetY = showCharacter ? 0.42 : -1.55;
      cabinetRef.current.position.y = THREE.MathUtils.damp(
        cabinetRef.current.position.y,
        cabTargetY,
        6.5,
        dt
      );
      cabinetRef.current.visible = cabinetRef.current.position.y > -1.45;
    }
    if (drawerGlowRef.current) {
      drawerGlowRef.current.visible = showCharacter;
      const mat = drawerGlowRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.55 + Math.sin(t * 3.5) * 0.25;
    }

    // 10. Miss Minutes 3D Fall -> Bounce -> Dynamic Contact Shadow -> Wave
    const cabTopY = 0.905;
    let currentCharY = cabTopY;

    if (charRef.current && showCharacter) {
      if (phase === 'falling' && !reducedMotion) {
        const el = Math.max(0, (performance.now() - bounceStartMs) / 1000);
        const p = Math.min(1, el / 0.72);
        const eased = p * p;
        currentCharY = THREE.MathUtils.lerp(4.65, cabTopY, eased);
        charRef.current.position.set(0, currentCharY, 0.42);
        charRef.current.rotation.z = (1 - p) * 0.38;
        charRef.current.rotation.y = (1 - p) * Math.PI * 1.85;
      } else if (phase === 'landing' && !reducedMotion) {
        const el = Math.max(0, (performance.now() - bounceStartMs - 720) / 1000);
        const bounce =
          Math.abs(Math.sin(Math.max(0, el) * 9.2)) * Math.exp(-Math.max(0, el) * 4.8) * 0.42;
        currentCharY = cabTopY + bounce;
        charRef.current.position.set(0, currentCharY, 0.42);
        charRef.current.rotation.z = THREE.MathUtils.damp(charRef.current.rotation.z, 0, 12, dt);
        charRef.current.rotation.y = THREE.MathUtils.damp(charRef.current.rotation.y, 0, 10, dt);
      } else {
        currentCharY = cabTopY;
        charRef.current.position.set(0, currentCharY, 0.42);
        charRef.current.rotation.z = 0;
        charRef.current.rotation.y = THREE.MathUtils.damp(
          charRef.current.rotation.y,
          px * 0.24,
          6,
          dt
        );
      }
    }

    // Dynamic contact shadow scaling inversely with Miss Minutes altitude
    if (shadowDiscRef.current) {
      shadowDiscRef.current.visible = showCharacter;
      const heightAboveCab = Math.max(0, currentCharY - cabTopY);
      const shadowScale = Math.max(0.28, 1.0 - heightAboveCab * 0.19);
      shadowDiscRef.current.scale.set(shadowScale, shadowScale, 1);
      const sMat = shadowDiscRef.current.material as THREE.MeshBasicMaterial;
      sMat.opacity = Math.max(0.14, 0.56 - heightAboveCab * 0.11);
    }

    // Expanding landing dust shockwave ring
    if (shockRingRef.current) {
      const showShock = (phase === 'landing' || phase === 'confused') && !reducedMotion;
      shockRingRef.current.visible = showShock;
      if (showShock) {
        const el = Math.max(0, (performance.now() - bounceStartMs - 720) / 1000);
        const rScale = 0.35 + Math.min(2.1, el * 2.4);
        shockRingRef.current.scale.setScalar(rScale);
        const mat = shockRingRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = Math.max(0, 0.55 - el * 0.55);
      }
    }

    // 12 radial dust puffs on cabinet landing impact
    dustRefs.current.forEach((m, idx) => {
      if (!m) return;
      const activeDust = (phase === 'landing' || phase === 'confused') && !reducedMotion;
      m.visible = activeDust;
      if (activeDust) {
        const el = Math.max(0, (performance.now() - bounceStartMs - 720) / 1000);
        const a = (idx / 12) * Math.PI * 2;
        const spread = 0.42 + Math.min(0.65, el * 0.85);
        m.position.set(
          Math.cos(a) * spread,
          0.95 + Math.sin(el * 5 + idx) * 0.08 + el * 0.14,
          0.42 + Math.sin(a) * spread * 0.65
        );
        const puffScale = Math.max(0.2, 1.0 - el * 0.72);
        m.scale.setScalar(puffScale);
      }
    });
  });

  return (
    <>
      <IntroResponsiveCamera phase={phase} reducedMotion={reducedMotion} />
      <color attach="background" args={['#06100c']} />
      <fog attach="fog" args={['#06100c', 6.5, 19.5]} />

      {/* Workshop 3D Lighting */}
      <ambientLight intensity={0.52} color="#cbb994" />
      <spotLight
        position={[0.4, 5.8, 4.6]}
        intensity={58}
        angle={0.58}
        penumbra={0.82}
        color="#f4e7ce"
        castShadow
      />
      <pointLight
        position={[0, 1.45, 1.85]}
        intensity={phase === 'counting' ? 3.5 : phase === 'anomaly' ? 18 : 11}
        color="#ff9635"
      />
      <pointLight position={[-2.6, 2.2, -1.2]} intensity={6} color="#2f7054" />

      {/* Volumetric warm amber lamp cone illuminating workspace */}
      <mesh position={[0.25, 2.6, 0.25]} rotation={[0.15, 0, -0.06]}>
        <coneGeometry args={[2.55, 5.6, 28, 1, true]} />
        <meshBasicMaterial
          color="#d4a64e"
          transparent
          opacity={phase === 'anomaly' ? 0.095 : 0.048}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Midnight-pine Workshop Floor & Brass Rim Threshold */}
      <group position={[0, -0.05, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[28, 28]} />
          <meshStandardMaterial color="#071712" roughness={0.78} metalness={0.18} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
          <ringGeometry args={[2.35, 2.42, 64]} />
          <meshBasicMaterial color="#d4a64e" transparent opacity={0.3} />
        </mesh>
      </group>

      {/* Background Depth Silhouette Brass Astrolabe Rings */}
      <mesh ref={astro1Ref} position={[0, 1.65, -4.4]}>
        <torusGeometry args={[3.4, 0.045, 14, 72]} />
        <meshStandardMaterial color="#b87333" metalness={0.82} roughness={0.32} />
      </mesh>
      <mesh ref={astro2Ref} position={[0, 1.65, -5.1]}>
        <torusGeometry args={[4.25, 0.035, 12, 72]} />
        <meshStandardMaterial color="#193b2d" metalness={0.55} roughness={0.45} />
      </mesh>

      {/* =================================================================
          SCULPTED 3D MECHANICAL BUREAU CHRONOMETER (FRACTURES AT MIDNIGHT)
          ================================================================= */}
      <group ref={clockAssemblyRef} position={[0, 1.15, -0.62]}>
        {/* Outer Exposed 3D Clockwork Brass Gears */}
        <BrassGear3D
          spinRef={gearLRef}
          position={[-1.72, 0.28, -0.18]}
          radius={0.44}
          teeth={12}
          color="#d4a64e"
        />
        <BrassGear3D
          spinRef={gearRRef}
          position={[1.72, -0.22, -0.18]}
          radius={0.48}
          teeth={14}
          color="#b87333"
        />
        <BrassGear3D
          spinRef={gearTopRef}
          position={[1.28, 0.62, -0.24]}
          radius={0.3}
          teeth={10}
          color="#d4a64e"
        />
        <BrassGear3D
          spinRef={gearBackRef}
          position={[0, 0, -0.34]}
          radius={0.95}
          teeth={18}
          thickness={0.07}
          color="#6f4d21"
        />

        {/* Radiant Golden Portal Vortex Disc + Sculpted 3D "25" Revealed Inside */}
        <mesh ref={portalCoreRef} position={[0, 0, -0.05]} scale={0.001}>
          <circleGeometry args={[1.38, 48]} />
          <meshBasicMaterial color="#ff9635" transparent opacity={0.28} side={THREE.DoubleSide} />
        </mesh>

        <SculptedNumeral25 visible={isSplitOpen} reducedMotion={reducedMotion} />

        {/* Left & Right Fracturing Brass Chrono Housing Halves */}
        <group ref={halfLeftRef}>
          <mesh position={[-0.78, 0, 0]} castShadow>
            <boxGeometry args={[1.56, 1.24, 0.34]} />
            <meshStandardMaterial color="#193b2d" roughness={0.42} metalness={0.38} />
          </mesh>
          {/* Brass Left Bezel Trim */}
          <mesh position={[-1.56, 0, 0.04]} castShadow>
            <boxGeometry args={[0.1, 1.32, 0.42]} />
            <meshStandardMaterial color="#d4a64e" metalness={0.88} roughness={0.22} />
          </mesh>
        </group>

        <group ref={halfRightRef}>
          <mesh position={[0.78, 0, 0]} castShadow>
            <boxGeometry args={[1.56, 1.24, 0.34]} />
            <meshStandardMaterial color="#193b2d" roughness={0.42} metalness={0.38} />
          </mesh>
          {/* Brass Right Bezel Trim */}
          <mesh position={[1.56, 0, 0.04]} castShadow>
            <boxGeometry args={[0.1, 1.32, 0.42]} />
            <meshStandardMaterial color="#d4a64e" metalness={0.88} roughness={0.22} />
          </mesh>
        </group>

        {/* Top & Bottom Beveled Brass Bridges (present while unsplit) */}
        {!isSplitOpen && (
          <>
            <mesh position={[0, 0.65, 0.04]}>
              <boxGeometry args={[3.22, 0.1, 0.4]} />
              <meshStandardMaterial color="#d4a64e" metalness={0.88} roughness={0.22} />
            </mesh>
            <mesh position={[0, -0.65, 0.04]}>
              <boxGeometry args={[3.22, 0.1, 0.4]} />
              <meshStandardMaterial color="#d4a64e" metalness={0.88} roughness={0.22} />
            </mesh>
          </>
        )}

        {/* Recessed Split-Flap Mechanical Display + Flipping Hinge Plate */}
        <group position={[0, 0, 0.19]}>
          <mesh>
            <planeGeometry args={[2.76, 0.98]} />
            <meshStandardMaterial map={timeTexture} roughness={0.36} metalness={0.12} />
          </mesh>
          {/* Hinged Top Split-Flap Shutter Bar */}
          <group position={[0, 0.02, 0.02]}>
            <mesh ref={flapPlateRef} position={[0, 0.22, 0]}>
              <boxGeometry args={[2.68, 0.42, 0.02]} />
              <meshStandardMaterial
                color="#091c17"
                roughness={0.45}
                transparent
                opacity={0.14}
              />
            </mesh>
          </group>
        </group>

        {/* Fracturing Amber Temporal Rift Seam down center */}
        <mesh ref={crackBeamRef} position={[0, 0, 0.22]} visible={false}>
          <boxGeometry args={[0.1, 1.38, 0.08]} />
          <meshBasicMaterial color="#ffaa4c" transparent opacity={0.92} />
        </mesh>

        {/* Vibrating Brass Chronometer Hand Accent */}
        <mesh ref={handRef} position={[-1.16, 0.34, 0.23]}>
          <boxGeometry args={[0.045, 0.28, 0.03]} />
          <meshStandardMaterial color="#d4a64e" metalness={0.9} roughness={0.2} />
        </mesh>
      </group>

      {/* Triple-Axis Spinning 3D Golden Gyroscope Portal Rings */}
      <group position={[0, 1.48, -0.58]}>
        <mesh ref={gyroOuterRef} scale={0.001} visible={false}>
          <torusGeometry args={[1.72, 0.055, 16, 72]} />
          <meshStandardMaterial
            color="#d4a64e"
            emissive="#ff9635"
            emissiveIntensity={1.65}
            metalness={0.84}
            roughness={0.2}
          />
        </mesh>
        <mesh ref={gyroMidRef} scale={0.001} visible={false}>
          <torusGeometry args={[1.48, 0.04, 14, 64]} />
          <meshStandardMaterial
            color="#ff9635"
            emissive="#d46818"
            emissiveIntensity={1.45}
            metalness={0.8}
            roughness={0.24}
          />
        </mesh>
        <mesh ref={gyroInnerRef} scale={0.001} visible={false}>
          <torusGeometry args={[1.22, 0.032, 12, 60]} />
          <meshStandardMaterial
            color="#f4e7ce"
            emissive="#ff9635"
            emissiveIntensity={1.3}
            metalness={0.75}
            roughness={0.22}
          />
        </mesh>
      </group>

      {/* Deep 3D Golden Helix Particle Vortex */}
      <points ref={goldenParticlesRef} visible={false}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={particlePositions.length / 3}
            array={particlePositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#ffaa4c"
          size={0.075}
          transparent
          opacity={0.86}
          sizeAttenuation
        />
      </points>

      {/* Vintage Green Filing Cabinet Landing Stage */}
      <group ref={cabinetRef} position={[0, -1.55, 0.42]} visible={false}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.64, 0.92, 1.14]} />
          <meshStandardMaterial color="#193b2d" roughness={0.48} metalness={0.3} />
        </mesh>
        {/* Brushed Antique Gold Top Trim Cap */}
        <mesh position={[0, 0.47, 0]} receiveShadow>
          <boxGeometry args={[1.72, 0.05, 1.2]} />
          <meshStandardMaterial color="#d4a64e" metalness={0.86} roughness={0.22} />
        </mesh>
        {/* Drawer 25 Front Face + Glowing Seam + Brass Pull */}
        <mesh position={[0, 0.18, 0.58]}>
          <boxGeometry args={[1.42, 0.34, 0.045]} />
          <meshStandardMaterial color="#091c17" roughness={0.5} metalness={0.25} />
        </mesh>
        <mesh ref={drawerGlowRef} position={[0, 0.36, 0.57]}>
          <boxGeometry args={[1.44, 0.025, 0.03]} />
          <meshBasicMaterial color="#ff9635" transparent opacity={0.7} />
        </mesh>
        <mesh position={[0, 0.18, 0.62]}>
          <boxGeometry args={[0.36, 0.045, 0.04]} />
          <meshStandardMaterial color="#d4a64e" metalness={0.88} roughness={0.2} />
        </mesh>
        {/* Lower Drawer #26 Front Face */}
        <mesh position={[0, -0.22, 0.58]}>
          <boxGeometry args={[1.42, 0.3, 0.045]} />
          <meshStandardMaterial color="#0d251d" roughness={0.55} metalness={0.2} />
        </mesh>
        <mesh position={[0, -0.22, 0.62]}>
          <boxGeometry args={[0.32, 0.04, 0.04]} />
          <meshStandardMaterial color="#b87333" metalness={0.84} roughness={0.26} />
        </mesh>
      </group>

      {/* Dynamic 3D Contact Shadow & Expanding Shockwave Ring on Cabinet Top */}
      <mesh
        ref={shadowDiscRef}
        position={[0, 0.935, 0.42]}
        rotation={[-Math.PI / 2, 0, 0]}
        visible={false}
      >
        <circleGeometry args={[0.42, 24]} />
        <meshBasicMaterial color="#040806" transparent opacity={0.5} />
      </mesh>
      <mesh
        ref={shockRingRef}
        position={[0, 0.94, 0.42]}
        rotation={[-Math.PI / 2, 0, 0]}
        visible={false}
      >
        <ringGeometry args={[0.36, 0.48, 36]} />
        <meshBasicMaterial color="#f4e7ce" transparent opacity={0.5} side={THREE.DoubleSide} />
      </mesh>

      {/* 12 Radial Dust Puff Spheres on Landing Impact */}
      {Array.from({ length: 12 }, (_, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            dustRefs.current[idx] = el;
          }}
          visible={false}
        >
          <sphereGeometry args={[0.075, 10, 10]} />
          <meshBasicMaterial color="#f4e7ce" transparent opacity={0.48} />
        </mesh>
      ))}

      {/* Miss Minutes 3D Mascot */}
      {showCharacter && (
        <group ref={charRef} position={[0, 0.905, 0.42]}>
          <MissMinutes3D
            animationState={charState}
            speaking={speaking}
            reducedMotion={reducedMotion}
            displayMode={hologramMode ? 'hologram' : 'physical'}
            scale={0.9}
          />
        </group>
      )}
    </>
  );
}

export function IntroClockScene(props: IntroClockSceneProps) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      style={{ width: '100%', height: '100%', display: 'block' }}
    >
      <IntroStageRig {...props} />
    </Canvas>
  );
}
