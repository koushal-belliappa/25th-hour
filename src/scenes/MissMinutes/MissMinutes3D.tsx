import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export type MissMinutesAnimationState =
  | 'Idle'
  | 'Falling'
  | 'Landing'
  | 'Waving'
  | 'Walking'
  | 'Jumping'
  | 'Speaking'
  | 'Pointing'
  | 'Thinking'
  | 'Surprised'
  | 'Laughing'
  | 'Excited'
  | 'Sleeping'
  | 'Peeking'
  | 'Celebrating'
  | 'Holding a sign'
  | 'Stamping a ticket'
  | 'Waving goodbye';

export interface MissMinutes3DProps {
  animationState: MissMinutesAnimationState;
  speaking?: boolean;
  signText?: string;
  reducedMotion?: boolean;
  displayMode?: 'physical' | 'hologram';
  stern?: boolean;
  trackCursor?: boolean;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}

type HandStyle = 'relaxed' | 'wave' | 'point' | 'thumbsUp' | 'grip' | 'open';

interface StatePose {
  offset: [number, number, number];
  rot: [number, number, number];
  squashY: number;
  lShoulder: [number, number, number];
  rShoulder: [number, number, number];
  lHand: HandStyle;
  rHand: HandStyle;
  lLeg: [number, number, number];
  rLeg: [number, number, number];
  eyeLook: [number, number];
  handBrowMode: 'cheerful' | 'stern' | 'surprised' | 'point' | 'spin';
  eyesClosed?: boolean;
  displeased?: boolean;
  showSign?: boolean;
  showStamp?: boolean;
}

const STATE_POSES: Record<MissMinutesAnimationState, StatePose> = {
  Idle: {
    offset: [0, 0, 0],
    rot: [0, 0.05, 0],
    squashY: 1,
    lShoulder: [0.06, 0, -0.34],
    rShoulder: [0.06, 0, 0.34],
    lHand: 'relaxed',
    rHand: 'relaxed',
    lLeg: [0, 0.05, -0.04],
    rLeg: [0, -0.05, 0.04],
    eyeLook: [0, 0.04],
    handBrowMode: 'cheerful',
  },
  Falling: {
    offset: [0, 0.08, 0],
    rot: [0.18, 0.25, -0.22],
    squashY: 1.09,
    lShoulder: [-0.25, 0, -2.15],
    rShoulder: [-0.25, 0, 2.15],
    lHand: 'open',
    rHand: 'open',
    lLeg: [-0.42, 0, -0.18],
    rLeg: [-0.2, 0, 0.18],
    eyeLook: [0, -0.45],
    handBrowMode: 'surprised',
  },
  Landing: {
    offset: [0, -0.07, 0],
    rot: [0.12, 0.04, -0.04],
    squashY: 0.82,
    lShoulder: [0.15, 0, -1.05],
    rShoulder: [0.15, 0, 1.05],
    lHand: 'open',
    rHand: 'open',
    lLeg: [-0.26, 0, -0.1],
    rLeg: [-0.26, 0, 0.1],
    eyeLook: [0, 0.06],
    handBrowMode: 'stern',
    displeased: true,
  },
  Waving: {
    offset: [0, 0, 0],
    rot: [0, 0.06, -0.04],
    squashY: 1,
    lShoulder: [0.08, 0, -0.35],
    rShoulder: [-0.24, 0.15, 2.25],
    lHand: 'relaxed',
    rHand: 'wave',
    lLeg: [0, 0.06, -0.03],
    rLeg: [0, -0.06, 0.04],
    eyeLook: [0, 0.05],
    handBrowMode: 'cheerful',
  },
  Walking: {
    offset: [0, 0, 0],
    rot: [0.05, 0.35, 0],
    squashY: 1,
    lShoulder: [0.35, 0, -0.35],
    rShoulder: [-0.35, 0, 0.35],
    lHand: 'relaxed',
    rHand: 'relaxed',
    lLeg: [-0.32, 0, -0.04],
    rLeg: [0.32, 0, 0.04],
    eyeLook: [0.28, 0.02],
    handBrowMode: 'cheerful',
  },
  Jumping: {
    offset: [0, 0.24, 0],
    rot: [-0.08, 0, 0.04],
    squashY: 1.07,
    lShoulder: [-0.25, 0, -2.35],
    rShoulder: [-0.25, 0, 2.35],
    lHand: 'open',
    rHand: 'open',
    lLeg: [-0.35, 0, -0.15],
    rLeg: [-0.35, 0, 0.15],
    eyeLook: [0, 0.22],
    handBrowMode: 'surprised',
  },
  Speaking: {
    offset: [0, 0, 0.05],
    rot: [-0.02, -0.04, 0.03],
    squashY: 1,
    lShoulder: [-0.32, -0.15, -0.92],
    rShoulder: [-0.32, 0.15, 0.92],
    lHand: 'open',
    rHand: 'open',
    lLeg: [0, 0.05, -0.04],
    rLeg: [0, -0.05, 0.04],
    eyeLook: [0, 0.04],
    handBrowMode: 'cheerful',
  },
  Pointing: {
    offset: [0, 0, 0],
    rot: [0, -0.28, 0.06],
    squashY: 1,
    lShoulder: [-0.45, 0.15, -1.35],
    rShoulder: [0.1, 0, 0.36],
    lHand: 'point',
    rHand: 'relaxed',
    lLeg: [0, 0.08, -0.04],
    rLeg: [0, -0.08, 0.04],
    eyeLook: [-0.52, 0.02],
    handBrowMode: 'point',
  },
  Thinking: {
    offset: [0, 0, 0],
    rot: [0.04, -0.14, -0.09],
    squashY: 1,
    lShoulder: [0.08, 0, -0.35],
    rShoulder: [-0.75, -0.35, 0.45],
    lHand: 'relaxed',
    rHand: 'point',
    lLeg: [0, 0.04, -0.04],
    rLeg: [0, -0.04, 0.04],
    eyeLook: [0.42, 0.38],
    handBrowMode: 'spin',
    displeased: true,
  },
  Surprised: {
    offset: [0, 0.06, 0],
    rot: [-0.08, 0, 0],
    squashY: 1.06,
    lShoulder: [-0.55, 0.25, -0.9],
    rShoulder: [-0.55, -0.25, 0.9],
    lHand: 'open',
    rHand: 'open',
    lLeg: [0, 0.06, -0.05],
    rLeg: [0, -0.06, 0.05],
    eyeLook: [0, 0.08],
    handBrowMode: 'surprised',
  },
  Laughing: {
    offset: [0, 0.04, 0],
    rot: [-0.14, 0.06, 0.06],
    squashY: 0.96,
    lShoulder: [-0.45, 0.2, -0.75],
    rShoulder: [-0.45, -0.2, 0.75],
    lHand: 'open',
    rHand: 'open',
    lLeg: [0, 0.06, -0.04],
    rLeg: [0, -0.06, 0.04],
    eyeLook: [0, 0.15],
    handBrowMode: 'cheerful',
  },
  Excited: {
    offset: [0, 0.08, 0.04],
    rot: [-0.04, 0.05, -0.05],
    squashY: 1.04,
    lShoulder: [-0.25, 0, -2.05],
    rShoulder: [-0.25, 0, 2.05],
    lHand: 'open',
    rHand: 'open',
    lLeg: [-0.15, 0.05, -0.06],
    rLeg: [0.15, -0.05, 0.06],
    eyeLook: [0, 0.1],
    handBrowMode: 'surprised',
  },
  Sleeping: {
    offset: [0, -0.04, 0],
    rot: [0.16, 0, -0.14],
    squashY: 0.95,
    lShoulder: [0.15, 0, -0.28],
    rShoulder: [0.15, 0, 0.28],
    lHand: 'relaxed',
    rHand: 'relaxed',
    lLeg: [0, 0, -0.04],
    rLeg: [0, 0, 0.04],
    eyeLook: [0, -0.3],
    handBrowMode: 'cheerful',
    eyesClosed: true,
  },
  Peeking: {
    offset: [0.18, 0, 0],
    rot: [0.02, -0.38, 0.16],
    squashY: 1,
    lShoulder: [-0.45, 0.15, -1.25],
    rShoulder: [0.12, 0, 0.38],
    lHand: 'point',
    rHand: 'relaxed',
    lLeg: [0, 0, -0.04],
    rLeg: [0, 0, 0.04],
    eyeLook: [-0.56, 0],
    handBrowMode: 'point',
  },
  Celebrating: {
    offset: [0, 0.12, 0],
    rot: [-0.06, 0, 0],
    squashY: 1.06,
    lShoulder: [-0.3, 0, -2.4],
    rShoulder: [-0.3, 0, 2.4],
    lHand: 'thumbsUp',
    rHand: 'thumbsUp',
    lLeg: [-0.22, 0.06, -0.08],
    rLeg: [-0.22, -0.06, 0.08],
    eyeLook: [0, 0.14],
    handBrowMode: 'surprised',
  },
  'Holding a sign': {
    offset: [0, 0, 0],
    rot: [0, -0.05, 0],
    squashY: 1,
    lShoulder: [-0.55, 0.2, -0.58],
    rShoulder: [-0.55, -0.2, 0.58],
    lHand: 'grip',
    rHand: 'grip',
    lLeg: [0, 0.04, -0.04],
    rLeg: [0, -0.04, 0.04],
    eyeLook: [0, 0.05],
    handBrowMode: 'cheerful',
    showSign: true,
  },
  'Stamping a ticket': {
    offset: [0, 0, 0],
    rot: [0.06, 0, 0],
    squashY: 1,
    lShoulder: [0.1, 0, -0.36],
    rShoulder: [-0.85, 0, 0.65],
    lHand: 'relaxed',
    rHand: 'grip',
    lLeg: [0, 0, -0.05],
    rLeg: [0, 0, 0.05],
    eyeLook: [0.18, -0.26],
    handBrowMode: 'cheerful',
    showStamp: true,
  },
  'Waving goodbye': {
    offset: [0, 0, 0],
    rot: [0, 0.35, -0.05],
    squashY: 1,
    lShoulder: [0.08, 0, -0.35],
    rShoulder: [-0.25, 0.2, 2.32],
    lHand: 'relaxed',
    rHand: 'wave',
    lLeg: [0.15, 0.15, -0.04],
    rLeg: [-0.15, 0.15, 0.04],
    eyeLook: [-0.35, 0.06],
    handBrowMode: 'cheerful',
  },
};

function createTvaDialTexture(): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;
    const grad = ctx.createRadialGradient(cx, cy - 50, 35, cx, cy, size * 0.49);
    grad.addColorStop(0, '#ffe5b4');
    grad.addColorStop(0.66, '#ffb703');
    grad.addColorStop(1, '#ff6b00');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = '#2b1d16';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(cx, cy, 466, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 60; i += 1) {
      const a = (i / 60) * Math.PI * 2;
      const isHour = i % 5 === 0;
      ctx.strokeStyle = '#2b1d16';
      ctx.lineWidth = isHour ? 10 : 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx + Math.sin(a) * (isHour ? 416 : 438), cy - Math.cos(a) * (isHour ? 416 : 438));
      ctx.lineTo(cx + Math.sin(a) * 456, cy - Math.cos(a) * 456);
      ctx.stroke();
    }

    ctx.fillStyle = '#2b1d16';
    ctx.font = '700 62px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let h = 1; h <= 12; h += 1) {
      const a = (h / 12) * Math.PI * 2;
      ctx.fillText(String(h), cx + Math.sin(a) * 366, cy - Math.cos(a) * 366);
    }

    // Subtle rosy 1930s animation cheek blush
    ctx.fillStyle = 'rgba(214, 40, 40, 0.2)';
    ctx.beginPath();
    ctx.ellipse(cx - 210, cy + 56, 48, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + 210, cy + 56, 48, 28, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createSignTexture(text: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#eae0d5';
    ctx.fillRect(0, 0, 512, 256);
    ctx.strokeStyle = '#2b1d16';
    ctx.lineWidth = 14;
    ctx.strokeRect(10, 10, 492, 236);
    ctx.fillStyle = '#ff6b00';
    ctx.font = '700 72px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 256, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function CartoonGlove({
  style,
  side,
  showStamp,
  isHolo,
}: {
  style: HandStyle;
  side: 'left' | 'right';
  showStamp?: boolean;
  isHolo?: boolean;
}) {
  const mirror = side === 'left' ? -1 : 1;
  const isPoint = style === 'point';
  const isThumbsUp = style === 'thumbsUp';
  const isGrip = style === 'grip';

  const curlMiddle = isPoint || isThumbsUp || isGrip ? 1.35 : 0.14;
  const curlIndex = isPoint ? 0.04 : isThumbsUp || isGrip ? 1.35 : 0.12;
  const thumbAngle = isThumbsUp ? 1.38 : isPoint ? 0.55 : isGrip ? 0.75 : 0.28;

  const gloveMat = (
    <meshStandardMaterial
      color={isHolo ? '#ffe5b4' : '#ffffff'}
      emissive={isHolo ? '#ff9e00' : '#000000'}
      emissiveIntensity={isHolo ? 0.45 : 0}
      transparent={isHolo}
      opacity={isHolo ? 0.82 : 1}
      roughness={0.42}
    />
  );

  return (
    <group rotation={[0, isThumbsUp ? Math.PI : 0, 0]} scale={1.12}>
      <mesh position={[0, -0.04, 0]}>
        <cylinderGeometry args={[0.072, 0.09, 0.075, 20]} />
        {gloveMat}
      </mesh>
      <mesh position={[0, -0.072, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.082, 0.017, 10, 22]} />
        <meshStandardMaterial color="#2b1d16" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.055, 0]} scale={[1.1, 0.98, 0.66]}>
        <sphereGeometry args={[0.086, 20, 16]} />
        {gloveMat}
      </mesh>
      {/* Three distinct black darts on the back (and visible edge) of the white glove */}
      {([-0.032, 0, 0.032] as const).map((sx, idx) => (
        <mesh key={idx} position={[sx, 0.06, -0.052]} rotation={[0, 0, sx * 1.4]}>
          <capsuleGeometry args={[0.0055, 0.048, 4, 6]} />
          <meshStandardMaterial color="#2b1d16" roughness={0.7} />
        </mesh>
      ))}
      <group position={[mirror * -0.08, 0.055, 0.015]} rotation={[0, 0, mirror * thumbAngle]}>
        <mesh position={[0, 0.055, 0]}>
          <capsuleGeometry args={[0.024, 0.07, 8, 12]} />
          {gloveMat}
        </mesh>
      </group>
      <group position={[mirror * -0.038, 0.115, 0.01]} rotation={[curlIndex, 0, 0]}>
        <mesh position={[0, 0.065, 0]}>
          <capsuleGeometry args={[0.023, 0.098, 8, 12]} />
          {gloveMat}
        </mesh>
      </group>
      <group position={[0, 0.125, 0.008]} rotation={[curlMiddle, 0, 0]}>
        <mesh position={[0, 0.065, 0]}>
          <capsuleGeometry args={[0.023, 0.1, 8, 12]} />
          {gloveMat}
        </mesh>
      </group>
      <group position={[mirror * 0.04, 0.112, 0.004]} rotation={[curlMiddle * 1.05, 0, 0]}>
        <mesh position={[0, 0.055, 0]}>
          <capsuleGeometry args={[0.022, 0.085, 8, 12]} />
          {gloveMat}
        </mesh>
      </group>

      {showStamp && side === 'right' && (
        <group position={[0, 0.06, 0.07]} rotation={[Math.PI * 0.46, 0, 0]}>
          <mesh position={[0, 0.09, 0]}>
            <cylinderGeometry args={[0.032, 0.022, 0.14, 18]} />
            <meshStandardMaterial color="#642c38" roughness={0.42} />
          </mesh>
          <mesh position={[0, 0.165, 0]}>
            <sphereGeometry args={[0.036, 16, 14]} />
            <meshStandardMaterial color="#642c38" roughness={0.38} />
          </mesh>
          <mesh position={[0, -0.025, 0]}>
            <cylinderGeometry args={[0.105, 0.112, 0.04, 28]} />
            <meshStandardMaterial color="#ffb703" metalness={0.85} roughness={0.22} />
          </mesh>
        </group>
      )}
    </group>
  );
}

export function MissMinutes3D({
  animationState,
  speaking = false,
  signText = '25',
  reducedMotion = false,
  displayMode = 'physical',
  stern = false,
  trackCursor = false,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}: MissMinutes3DProps) {
  const isHolo = displayMode === 'hologram';

  const bodyRef = useRef<THREE.Group>(null);
  const faceRef = useRef<THREE.Group>(null);
  const headWorldVec = useMemo(() => new THREE.Vector3(), []);
  const waistScan1Ref = useRef<THREE.Mesh>(null);
  const waistScan2Ref = useRef<THREE.Mesh>(null);
  const lArmRef = useRef<THREE.Group>(null);
  const rArmRef = useRef<THREE.Group>(null);
  const lLegRef = useRef<THREE.Group>(null);
  const rLegRef = useRef<THREE.Group>(null);
  const lPupilRef = useRef<THREE.Group>(null);
  const rPupilRef = useRef<THREE.Group>(null);
  const lLidRef = useRef<THREE.Mesh>(null);
  const rLidRef = useRef<THREE.Mesh>(null);
  const mouthOpenRef = useRef<THREE.Group>(null);
  const minHandRef = useRef<THREE.Group>(null);
  const hourHandRef = useRef<THREE.Group>(null);
  const holoRingRef = useRef<THREE.Mesh>(null);
  const holoShellRef = useRef<THREE.Mesh>(null);

  const dialTexture = useMemo(() => createTvaDialTexture(), []);
  const signTexture = useMemo(() => createSignTexture(signText), [signText]);
  useEffect(() => () => dialTexture.dispose(), [dialTexture]);
  useEffect(() => () => signTexture.dispose(), [signTexture]);

  // Smooth noodle-like rubber-hose spline geometries (zero sharp elbow/knee joints)
  const { leftArmGeo, rightArmGeo, legGeo, arrowGeo } = useMemo(() => {
    const lCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(-0.16, -0.2, 0.05),
      new THREE.Vector3(-0.1, -0.42, 0.08),
      new THREE.Vector3(-0.02, -0.62, 0.04),
    ]);
    const rCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.16, -0.2, 0.05),
      new THREE.Vector3(0.1, -0.42, 0.08),
      new THREE.Vector3(0.02, -0.62, 0.04),
    ]);
    const legCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, -0.22, 0.06),
      new THREE.Vector3(0, -0.42, -0.02),
      new THREE.Vector3(0, -0.56, 0.02),
    ]);

    const s = new THREE.Shape();
    s.moveTo(-0.015, 0);
    s.lineTo(-0.011, 0.24);
    s.lineTo(-0.028, 0.24);
    s.lineTo(0, 0.34);
    s.lineTo(0.028, 0.24);
    s.lineTo(0.011, 0.24);
    s.lineTo(0.015, 0);
    s.closePath();

    return {
      leftArmGeo: new THREE.TubeGeometry(lCurve, 22, 0.032, 12, false),
      rightArmGeo: new THREE.TubeGeometry(rCurve, 22, 0.032, 12, false),
      legGeo: new THREE.TubeGeometry(legCurve, 18, 0.034, 12, false),
      arrowGeo: new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: false }),
    };
  }, []);

  useEffect(() => {
    return () => {
      leftArmGeo.dispose();
      rightArmGeo.dispose();
      legGeo.dispose();
      arrowGeo.dispose();
    };
  }, [leftArmGeo, rightArmGeo, legGeo, arrowGeo]);

  const target = STATE_POSES[animationState] ?? STATE_POSES.Idle;
  const isStern = stern || Boolean(target.displeased);

  const smooth = useRef({
    off: new THREE.Vector3(...target.offset),
    rot: new THREE.Euler(...target.rot),
    squashY: target.squashY,
    lS: new THREE.Euler(...target.lShoulder),
    rS: new THREE.Euler(...target.rShoulder),
    lL: new THREE.Euler(...target.lLeg),
    rL: new THREE.Euler(...target.rLeg),
    eyeX: target.eyeLook[0],
    eyeY: target.eyeLook[1],
    hourZ: 0.72,
    minZ: -0.72,
    mouthOpen: 0,
  });

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const speed = reducedMotion ? 18 : 9.5;
    const s = smooth.current;

    const bob =
      reducedMotion
        ? 0
        : isHolo
          ? Math.sin(t * 2.8) * 0.055
          : animationState === 'Jumping' || animationState === 'Celebrating'
            ? Math.abs(Math.sin(t * 7.5)) * 0.14
            : animationState === 'Laughing'
              ? Math.sin(t * 14) * 0.035
              : Math.sin(t * 2.4) * 0.022;

    const walkSwing = !reducedMotion && animationState === 'Walking' ? Math.sin(t * 8) * 0.45 : 0;
    const waveOsc =
      !reducedMotion && (animationState === 'Waving' || animationState === 'Waving goodbye')
        ? Math.sin(t * 9.5) * 0.3
        : 0;

    // Digital glitch stutter in hologram mode when thinking / surprised
    const glitchShift =
      isHolo && !reducedMotion && (animationState === 'Thinking' || animationState === 'Surprised') && Math.sin(t * 29) > 0.86
        ? (Math.random() - 0.5) * 0.06
        : 0;

    const px = THREE.MathUtils.clamp(state.pointer.x, -1, 1);
    const py = THREE.MathUtils.clamp(state.pointer.y, -1, 1);
    let hoverNearFace = false;
    if (trackCursor && !reducedMotion && faceRef.current) {
      faceRef.current.getWorldPosition(headWorldVec).project(state.camera);
      hoverNearFace = Math.hypot(px - headWorldVec.x, py - headWorldVec.y) < 0.28;
    }

    const cursorRotX = trackCursor && !reducedMotion ? -py * 0.14 : 0;
    const cursorRotY = trackCursor && !reducedMotion ? px * 0.28 : 0;
    const cursorWinkTilt = hoverNearFace ? 0.16 : 0;

    s.off.x = THREE.MathUtils.damp(s.off.x, target.offset[0] + glitchShift, speed, dt);
    s.off.y = THREE.MathUtils.damp(s.off.y, target.offset[1] + bob, speed, dt);
    s.off.z = THREE.MathUtils.damp(s.off.z, target.offset[2], speed, dt);

    s.rot.x = THREE.MathUtils.damp(s.rot.x, target.rot[0] + cursorRotX, speed, dt);
    s.rot.y = THREE.MathUtils.damp(s.rot.y, target.rot[1] + cursorRotY, speed, dt);
    s.rot.z = THREE.MathUtils.damp(s.rot.z, target.rot[2] + cursorWinkTilt, speed, dt);
    s.squashY = THREE.MathUtils.damp(s.squashY, target.squashY, speed * 1.2, dt);

    if (bodyRef.current) {
      bodyRef.current.position.copy(s.off);
      bodyRef.current.rotation.copy(s.rot);
      const inv = 1 / Math.sqrt(Math.max(0.65, s.squashY));
      bodyRef.current.scale.set(inv, s.squashY, inv);
    }

    s.lS.x = THREE.MathUtils.damp(s.lS.x, target.lShoulder[0] + walkSwing, speed, dt);
    s.lS.y = THREE.MathUtils.damp(s.lS.y, target.lShoulder[1], speed, dt);
    s.lS.z = THREE.MathUtils.damp(s.lS.z, target.lShoulder[2], speed, dt);

    s.rS.x = THREE.MathUtils.damp(s.rS.x, target.rShoulder[0] - walkSwing, speed, dt);
    s.rS.y = THREE.MathUtils.damp(s.rS.y, target.rShoulder[1], speed, dt);
    s.rS.z = THREE.MathUtils.damp(s.rS.z, target.rShoulder[2] + waveOsc, speed, dt);

    if (lArmRef.current) lArmRef.current.rotation.copy(s.lS);
    if (rArmRef.current) rArmRef.current.rotation.copy(s.rS);

    s.lL.x = THREE.MathUtils.damp(s.lL.x, target.lLeg[0] - walkSwing, speed, dt);
    s.lL.y = THREE.MathUtils.damp(s.lL.y, target.lLeg[1], speed, dt);
    s.lL.z = THREE.MathUtils.damp(s.lL.z, target.lLeg[2], speed, dt);
    s.rL.x = THREE.MathUtils.damp(s.rL.x, target.rLeg[0] + walkSwing, speed, dt);
    s.rL.y = THREE.MathUtils.damp(s.rL.y, target.rLeg[1], speed, dt);
    s.rL.z = THREE.MathUtils.damp(s.rL.z, target.rLeg[2], speed, dt);
    if (lLegRef.current) lLegRef.current.rotation.copy(s.lL);
    if (rLegRef.current) rLegRef.current.rotation.copy(s.rL);

    const goalEyeX = trackCursor && !reducedMotion ? THREE.MathUtils.clamp(px * 0.85, -0.7, 0.7) : target.eyeLook[0];
    const goalEyeY = trackCursor && !reducedMotion ? THREE.MathUtils.clamp(py * 0.7, -0.55, 0.55) : target.eyeLook[1];
    s.eyeX = THREE.MathUtils.damp(s.eyeX, goalEyeX, 11, dt);
    s.eyeY = THREE.MathUtils.damp(s.eyeY, goalEyeY, 11, dt);
    if (lPupilRef.current) lPupilRef.current.position.set(s.eyeX * 0.036, s.eyeY * 0.036, 0.044);
    if (rPupilRef.current) rPupilRef.current.position.set(s.eyeX * 0.036, s.eyeY * 0.036, 0.044);

    const isBlinking = target.eyesClosed || (!reducedMotion && t % 3.5 > 3.33);
    const lLidTarget = isBlinking ? 1 : 0.06;
    const rLidTarget = isBlinking || hoverNearFace ? 1 : 0.06;
    if (lLidRef.current) lLidRef.current.scale.y = THREE.MathUtils.damp(lLidRef.current.scale.y, lLidTarget, 24, dt);
    if (rLidRef.current) rLidRef.current.scale.y = THREE.MathUtils.damp(rLidRef.current.scale.y, rLidTarget, 24, dt);

    // Central clock hands double as expressive eyebrows or spin rapidly during thought/glitch
    if (hourHandRef.current && minHandRef.current) {
      const mode = stern ? 'stern' : target.handBrowMode;
      if (mode === 'spin' && !reducedMotion) {
        s.hourZ += dt * 7.5;
        s.minZ -= dt * 11.2;
      } else {
        const goalH =
          mode === 'stern'
            ? 1.15
            : mode === 'surprised'
              ? 0.45
              : mode === 'point'
                ? 1.48
                : 0.78 + (reducedMotion ? 0 : Math.sin(t * 0.8) * 0.08);
        const goalM =
          mode === 'stern'
            ? -1.15
            : mode === 'surprised'
              ? -0.45
              : mode === 'point'
                ? -0.62
                : -0.78 + (reducedMotion ? 0 : Math.cos(t * 0.9) * 0.08);
        s.hourZ = THREE.MathUtils.damp(s.hourZ, goalH, 10, dt);
        s.minZ = THREE.MathUtils.damp(s.minZ, goalM, 10, dt);
      }
      hourHandRef.current.rotation.z = s.hourZ;
      minHandRef.current.rotation.z = s.minZ;
    }

    const activeSpeaking = !isStern && (speaking || animationState === 'Speaking' || animationState === 'Laughing');
    const targetOpen =
      activeSpeaking && !reducedMotion
        ? 0.38 + Math.abs(Math.sin(t * 14.5)) * 0.62
        : activeSpeaking
          ? 0.48
          : 0.001;
    s.mouthOpen = THREE.MathUtils.damp(s.mouthOpen, targetOpen, 18, dt);
    if (mouthOpenRef.current) {
      mouthOpenRef.current.visible = s.mouthOpen > 0.05;
      mouthOpenRef.current.scale.set(1, s.mouthOpen, 1);
    }

    if (holoRingRef.current && !reducedMotion) {
      holoRingRef.current.rotation.z = t * 1.1;
    }
    if (holoShellRef.current && !reducedMotion) {
      holoShellRef.current.rotation.y = t * 0.65;
    }
    if (waistScan1Ref.current && !reducedMotion) {
      waistScan1Ref.current.rotation.z = t * 1.4;
      waistScan1Ref.current.rotation.y = t * 0.7;
    }
    if (waistScan2Ref.current && !reducedMotion) {
      waistScan2Ref.current.rotation.z = -t * 1.1;
      waistScan2Ref.current.rotation.x = Math.PI * 0.44 + Math.sin(t * 1.2) * 0.14;
    }
  });

  const bodyOrangeMat = (
    <meshStandardMaterial
      color={isHolo ? '#ff9e00' : '#ff6b00'}
      emissive={isHolo ? '#ff6b00' : '#000000'}
      emissiveIntensity={isHolo ? 0.65 : 0}
      transparent={isHolo}
      opacity={isHolo ? 0.74 : 1}
      roughness={0.34}
    />
  );

  const rubberLimbMat = (
    <meshStandardMaterial
      color={isHolo ? '#ff9e00' : '#2b1d16'}
      emissive={isHolo ? '#ff6b00' : '#000000'}
      emissiveIntensity={isHolo ? 0.55 : 0}
      transparent={isHolo}
      opacity={isHolo ? 0.8 : 1}
      roughness={0.62}
    />
  );

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Hologram Mode Projector Pad & Vertical Light Beam */}
      {isHolo && (
        <group position={[0, 0.01, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.42, 0.54, 40]} />
            <meshBasicMaterial color="#ff9e00" transparent opacity={0.85} side={THREE.DoubleSide} />
          </mesh>
          <mesh ref={holoRingRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
            <ringGeometry args={[0.3, 0.35, 6]} />
            <meshBasicMaterial color="#ffb703" transparent opacity={0.9} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 1.05, 0]}>
            <cylinderGeometry args={[0.78, 0.48, 2.1, 24, 1, true]} />
            <meshBasicMaterial
              color="#ff9e00"
              transparent
              opacity={0.11}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        </group>
      )}

      <group ref={bodyRef}>
        {/* Subtle Glowing Wireframe Scan-Rings Orbiting Waist in Hologram Mode */}
        {isHolo && (
          <group position={[0, 0.68, 0]}>
            <mesh ref={waistScan1Ref} rotation={[Math.PI * 0.48, 0.18, 0]}>
              <torusGeometry args={[0.42, 0.008, 8, 36]} />
              <meshBasicMaterial color="#ff9e00" wireframe transparent opacity={0.62} />
            </mesh>
            <mesh ref={waistScan2Ref} rotation={[Math.PI * 0.44, -0.22, 0]}>
              <torusGeometry args={[0.5, 0.007, 8, 36]} />
              <meshBasicMaterial color="#ffb703" wireframe transparent opacity={0.48} />
            </mesh>
          </group>
        )}

        {/* Single Circular Flat-Faced Analog Clock Body (No separate torso) */}
        <group ref={faceRef} position={[0, 1.16, 0]}>
          {/* Vibrant TVA Orange Core Casing */}
          <mesh castShadow receiveShadow rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.57, 0.57, 0.19, 56]} />
            {bodyOrangeMat}
          </mesh>
          {/* Thick Outer TVA Orange Bezel */}
          <mesh castShadow>
            <torusGeometry args={[0.565, 0.095, 22, 56]} />
            {bodyOrangeMat}
          </mesh>
          {/* Vintage Espresso Outer Ink Outline */}
          <mesh position={[0, 0, 0]}>
            <torusGeometry args={[0.655, 0.014, 12, 56]} />
            <meshStandardMaterial color={isHolo ? '#ffb703' : '#2b1d16'} roughness={0.6} />
          </mesh>
          {/* Optional Hologram Wireframe Projection Shell */}
          {isHolo && (
            <mesh ref={holoShellRef} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.66, 0.66, 0.25, 16, 2, true]} />
              <meshBasicMaterial color="#ff9e00" wireframe transparent opacity={0.32} />
            </mesh>
          )}
          {/* Recessed Inner Warm Amber / Cream Clock Dial */}
          <mesh position={[0, 0, 0.094]}>
            <circleGeometry args={[0.505, 56]} />
            <meshStandardMaterial
              map={dialTexture}
              emissive={isHolo ? '#ff9e00' : '#000000'}
              emissiveIntensity={isHolo ? 0.35 : 0}
              transparent={isHolo}
              opacity={isHolo ? 0.85 : 1}
              roughness={0.42}
            />
          </mesh>

          {/* Central Clock Hands Doubling as Expressive Eyebrows / Pointers */}
          <group position={[0, 0.105, 0.132]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.028, 0.028, 0.025, 20]} />
              <meshStandardMaterial color="#ffb703" metalness={0.8} roughness={0.28} />
            </mesh>
            <group ref={hourHandRef} scale={[0.92, 0.72, 1]}>
              <mesh geometry={arrowGeo} position={[0, 0, -0.002]}>
                <meshStandardMaterial color="#2b1d16" roughness={0.4} />
              </mesh>
            </group>
            <group ref={minHandRef} scale={[0.84, 0.98, 1]}>
              <mesh geometry={arrowGeo} position={[0, 0, 0.004]}>
                <meshStandardMaterial color="#2b1d16" roughness={0.4} />
              </mesh>
            </group>
          </group>

          {/* Classic Pie-Cut Cartoon Eyes + Three Distinct Upper Eyelashes Each */}
          {([-1, 1] as const).map((dir) => (
            <group key={dir} position={[dir * 0.165, 0.135, 0.112]} rotation={[0, 0, dir * -0.06]}>
              <mesh scale={[0.96, 1.32, 0.38]}>
                <sphereGeometry args={[0.102, 20, 16]} />
                <meshStandardMaterial color="#ffffff" roughness={0.22} />
              </mesh>
              <mesh position={[0, 0, -0.008]} scale={[1.06, 1.42, 0.32]}>
                <sphereGeometry args={[0.102, 20, 16]} />
                <meshStandardMaterial color="#2b1d16" roughness={0.65} />
              </mesh>
              {/* 3 Distinct Upper Eyelashes */}
              {[0.48, 0.84, 1.18].map((ang, lashIdx) => (
                <mesh
                  key={lashIdx}
                  position={[dir * (0.055 + lashIdx * 0.025), 0.12 - lashIdx * 0.028, 0.016]}
                  rotation={[0, 0, dir * -ang]}
                >
                  <capsuleGeometry args={[0.0085, 0.044 - lashIdx * 0.005, 5, 8]} />
                  <meshStandardMaterial color="#2b1d16" roughness={0.55} />
                </mesh>
              ))}
              {/* Pie-Cut Pupil (Cylinder missing a classic triangular pie wedge) */}
              <group ref={dir === -1 ? lPupilRef : rPupilRef} position={[0, 0, 0.044]}>
                <mesh rotation={[Math.PI / 2, 0, 0.68]}>
                  <cylinderGeometry args={[0.049, 0.049, 0.018, 22, 1, false, 0.55, Math.PI * 1.56]} />
                  <meshStandardMaterial color="#2b1d16" roughness={0.2} />
                </mesh>
              </group>
              <mesh ref={dir === -1 ? lLidRef : rLidRef} position={[0, 0.042, 0.048]} scale={[1.02, 0.06, 0.4]}>
                <sphereGeometry args={[0.1, 16, 12]} />
                <meshStandardMaterial color="#ff6b00" roughness={0.4} />
              </mesh>
            </group>
          ))}

          {/* Expressive Mouth: Flat Tight Displeased Line vs Wide Smile with Teeth & Red Tongue */}
          {isStern ? (
            <mesh position={[0, -0.17, 0.118]}>
              <boxGeometry args={[0.26, 0.028, 0.018]} />
              <meshStandardMaterial color="#2b1d16" roughness={0.5} />
            </mesh>
          ) : (
            <mesh position={[0, -0.098, 0.118]} rotation={[0, 0, Math.PI * 1.12]}>
              <torusGeometry args={[0.175, 0.017, 12, 28, Math.PI * 0.76]} />
              <meshStandardMaterial color="#2b1d16" roughness={0.45} />
            </mesh>
          )}

          {/* Animated Open Talking Mouth with White Teeth + Visible Red Tongue */}
          <group ref={mouthOpenRef} position={[0, -0.175, 0.114]} visible={false}>
            <mesh scale={[1.42, 0.92, 0.34]}>
              <sphereGeometry args={[0.088, 16, 14]} />
              <meshStandardMaterial color="#2b1d16" roughness={0.7} />
            </mesh>
            {/* White upper teeth band */}
            <mesh position={[0, 0.036, 0.022]}>
              <boxGeometry args={[0.155, 0.028, 0.02]} />
              <meshStandardMaterial color="#ffffff" roughness={0.25} />
            </mesh>
            {/* Visible bright red tongue */}
            <mesh position={[0, -0.042, 0.024]} scale={[1.1, 0.68, 0.6]}>
              <sphereGeometry args={[0.048, 14, 12]} />
              <meshStandardMaterial color="#d62828" roughness={0.45} />
            </mesh>
          </group>

          {/* Held Sign Prop */}
          {target.showSign && (
            <group position={[0, -0.25, 0.56]}>
              <mesh castShadow>
                <boxGeometry args={[0.68, 0.36, 0.035]} />
                <meshStandardMaterial map={signTexture} roughness={0.5} />
              </mesh>
            </group>
          )}

          {/* Left Smooth Noodle Rubber-Hose Arm (directly attached to casing side) */}
          <group ref={lArmRef} position={[-0.6, -0.06, 0]}>
            <mesh geometry={leftArmGeo} castShadow>
              {rubberLimbMat}
            </mesh>
            <group position={[-0.02, -0.62, 0.04]} rotation={[Math.PI, 0, 0]}>
              <CartoonGlove style={target.lHand} side="left" isHolo={isHolo} />
            </group>
          </group>

          {/* Right Smooth Noodle Rubber-Hose Arm (directly attached to casing side) */}
          <group ref={rArmRef} position={[0.6, -0.06, 0]}>
            <mesh geometry={rightArmGeo} castShadow>
              {rubberLimbMat}
            </mesh>
            <group position={[0.02, -0.62, 0.04]} rotation={[Math.PI, 0, 0]}>
              <CartoonGlove
                style={target.rHand}
                side="right"
                showStamp={target.showStamp}
                isHolo={isHolo}
              />
            </group>
          </group>
        </group>

        {/* Smooth Noodle Rubber-Hose Legs & Chunky Retro Orange-Brown Heeled Shoes */}
        {([-1, 1] as const).map((dir) => (
          <group key={dir} ref={dir === -1 ? lLegRef : rLegRef} position={[dir * 0.21, 0.62, 0]}>
            <mesh geometry={legGeo} castShadow>
              {rubberLimbMat}
            </mesh>
            <group position={[0, -0.56, 0.05]}>
              {/* Cream retro spat collar */}
              <mesh position={[0, 0.032, -0.025]}>
                <cylinderGeometry args={[0.052, 0.058, 0.035, 16]} />
                <meshStandardMaterial color="#ffe5b4" roughness={0.45} />
              </mesh>
              {/* Chunky retro orange-brown shoe body */}
              <mesh castShadow scale={[0.98, 0.78, 1.56]}>
                <sphereGeometry args={[0.095, 18, 14]} />
                <meshStandardMaterial color={isHolo ? '#ff9e00' : '#c44d18'} roughness={0.42} />
              </mesh>
              {/* Vintage Espresso sole & chunky block heel */}
              <mesh position={[0, -0.056, 0.005]} scale={[1.02, 0.28, 1.62]}>
                <cylinderGeometry args={[0.092, 0.096, 0.08, 18]} />
                <meshStandardMaterial color="#2b1d16" roughness={0.75} />
              </mesh>
              <mesh position={[0, -0.075, -0.092]}>
                <boxGeometry args={[0.088, 0.065, 0.085]} />
                <meshStandardMaterial color="#2b1d16" roughness={0.72} />
              </mesh>
            </group>
          </group>
        ))}
      </group>
    </group>
  );
}
