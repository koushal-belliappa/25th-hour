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
  lElbow: [number, number, number];
  rShoulder: [number, number, number];
  rElbow: [number, number, number];
  lHand: HandStyle;
  rHand: HandStyle;
  lLeg: [number, number, number];
  rLeg: [number, number, number];
  eyeLook: [number, number];
  browLift: number;
  browTilt: number;
  eyesClosed?: boolean;
  confused?: boolean;
  showSign?: boolean;
  showStamp?: boolean;
}

const STATE_POSES: Record<MissMinutesAnimationState, StatePose> = {
  Idle: {
    offset: [0, 0, 0],
    rot: [0, 0.05, 0],
    squashY: 1,
    lShoulder: [0.06, 0, -0.36],
    lElbow: [-0.35, 0, 0.12],
    rShoulder: [0.06, 0, 0.36],
    rElbow: [-0.35, 0, -0.12],
    lHand: 'relaxed',
    rHand: 'relaxed',
    lLeg: [0, 0.05, -0.04],
    rLeg: [0, -0.05, 0.04],
    eyeLook: [0, 0.04],
    browLift: 0.02,
    browTilt: 0.08,
  },
  Falling: {
    offset: [0, 0.08, 0],
    rot: [0.18, 0.25, -0.22],
    squashY: 1.09,
    lShoulder: [-0.25, 0, -2.15],
    lElbow: [-0.25, 0, 0],
    rShoulder: [-0.25, 0, 2.15],
    rElbow: [-0.25, 0, 0],
    lHand: 'open',
    rHand: 'open',
    lLeg: [-0.45, 0, -0.18],
    rLeg: [-0.22, 0, 0.18],
    eyeLook: [0, -0.45],
    browLift: 0.055,
    browTilt: -0.18,
  },
  Landing: {
    offset: [0, -0.07, 0],
    rot: [0.12, 0.04, -0.04],
    squashY: 0.82,
    lShoulder: [0.15, 0, -1.05],
    lElbow: [-0.7, 0, 0.15],
    rShoulder: [0.15, 0, 1.05],
    rElbow: [-0.7, 0, -0.15],
    lHand: 'open',
    rHand: 'open',
    lLeg: [-0.28, 0, -0.1],
    rLeg: [-0.28, 0, 0.1],
    eyeLook: [0, 0.06],
    browLift: 0.04,
    browTilt: -0.12,
    confused: true,
  },
  Waving: {
    offset: [0, 0, 0],
    rot: [0, 0.06, -0.04],
    squashY: 1,
    lShoulder: [0.08, 0, -0.35],
    lElbow: [-0.35, 0, 0.15],
    rShoulder: [-0.24, 0.15, 2.25],
    rElbow: [-0.35, 0, -0.42],
    lHand: 'relaxed',
    rHand: 'wave',
    lLeg: [0, 0.06, -0.03],
    rLeg: [0, -0.06, 0.04],
    eyeLook: [0, 0.05],
    browLift: 0.032,
    browTilt: 0.08,
  },
  Walking: {
    offset: [0, 0, 0],
    rot: [0.05, 0.35, 0],
    squashY: 1,
    lShoulder: [0.35, 0, -0.35],
    lElbow: [-0.45, 0, 0],
    rShoulder: [-0.35, 0, 0.35],
    rElbow: [-0.45, 0, 0],
    lHand: 'relaxed',
    rHand: 'relaxed',
    lLeg: [-0.32, 0, -0.04],
    rLeg: [0.32, 0, 0.04],
    eyeLook: [0.28, 0.02],
    browLift: 0.022,
    browTilt: 0.06,
  },
  Jumping: {
    offset: [0, 0.24, 0],
    rot: [-0.08, 0, 0.04],
    squashY: 1.07,
    lShoulder: [-0.25, 0, -2.35],
    lElbow: [-0.25, 0, 0],
    rShoulder: [-0.25, 0, 2.35],
    rElbow: [-0.25, 0, 0],
    lHand: 'open',
    rHand: 'open',
    lLeg: [-0.35, 0, -0.15],
    rLeg: [-0.35, 0, 0.15],
    eyeLook: [0, 0.22],
    browLift: 0.05,
    browTilt: 0.14,
  },
  Speaking: {
    offset: [0, 0, 0.05],
    rot: [-0.02, -0.04, 0.03],
    squashY: 1,
    lShoulder: [-0.32, -0.15, -0.92],
    lElbow: [-0.52, 0, 0.22],
    rShoulder: [-0.32, 0.15, 0.92],
    rElbow: [-0.52, 0, -0.22],
    lHand: 'open',
    rHand: 'open',
    lLeg: [0, 0.05, -0.04],
    rLeg: [0, -0.05, 0.04],
    eyeLook: [0, 0.04],
    browLift: 0.035,
    browTilt: 0.1,
  },
  Pointing: {
    offset: [0, 0, 0],
    rot: [0, -0.28, 0.06],
    squashY: 1,
    lShoulder: [-0.45, 0.15, -1.28],
    lElbow: [-0.15, 0, 0.1],
    rShoulder: [0.1, 0, 0.36],
    rElbow: [-0.45, 0, 0],
    lHand: 'point',
    rHand: 'relaxed',
    lLeg: [0, 0.08, -0.04],
    rLeg: [0, -0.08, 0.04],
    eyeLook: [-0.52, 0.02],
    browLift: 0.03,
    browTilt: 0.12,
  },
  Thinking: {
    offset: [0, 0, 0],
    rot: [0.04, -0.14, -0.09],
    squashY: 1,
    lShoulder: [0.08, 0, -0.35],
    lElbow: [-0.4, 0, 0],
    rShoulder: [-0.75, -0.35, 0.38],
    rElbow: [-1.42, -0.15, -0.15],
    lHand: 'relaxed',
    rHand: 'point',
    lLeg: [0, 0.04, -0.04],
    rLeg: [0, -0.04, 0.04],
    eyeLook: [0.42, 0.38],
    browLift: 0.045,
    browTilt: -0.22,
    confused: true,
  },
  Surprised: {
    offset: [0, 0.06, 0],
    rot: [-0.08, 0, 0],
    squashY: 1.06,
    lShoulder: [-0.55, 0.25, -0.9],
    lElbow: [-1.15, 0, 0.25],
    rShoulder: [-0.55, -0.25, 0.9],
    rElbow: [-1.15, 0, -0.25],
    lHand: 'open',
    rHand: 'open',
    lLeg: [0, 0.06, -0.05],
    rLeg: [0, -0.06, 0.05],
    eyeLook: [0, 0.08],
    browLift: 0.06,
    browTilt: 0.16,
  },
  Laughing: {
    offset: [0, 0.04, 0],
    rot: [-0.14, 0.06, 0.06],
    squashY: 0.96,
    lShoulder: [-0.45, 0.2, -0.75],
    lElbow: [-1.2, 0, 0.2],
    rShoulder: [-0.45, -0.2, 0.75],
    rElbow: [-1.2, 0, -0.2],
    lHand: 'open',
    rHand: 'open',
    lLeg: [0, 0.06, -0.04],
    rLeg: [0, -0.06, 0.04],
    eyeLook: [0, 0.15],
    browLift: 0.05,
    browTilt: 0.14,
  },
  Excited: {
    offset: [0, 0.08, 0.04],
    rot: [-0.04, 0.05, -0.05],
    squashY: 1.04,
    lShoulder: [-0.25, 0, -2.05],
    lElbow: [-0.45, 0, 0.2],
    rShoulder: [-0.25, 0, 2.05],
    rElbow: [-0.45, 0, -0.2],
    lHand: 'open',
    rHand: 'open',
    lLeg: [-0.15, 0.05, -0.06],
    rLeg: [0.15, -0.05, 0.06],
    eyeLook: [0, 0.1],
    browLift: 0.055,
    browTilt: 0.16,
  },
  Sleeping: {
    offset: [0, -0.04, 0],
    rot: [0.16, 0, -0.14],
    squashY: 0.95,
    lShoulder: [0.15, 0, -0.28],
    lElbow: [-0.5, 0, 0],
    rShoulder: [0.15, 0, 0.28],
    rElbow: [-0.5, 0, 0],
    lHand: 'relaxed',
    rHand: 'relaxed',
    lLeg: [0, 0, -0.04],
    rLeg: [0, 0, 0.04],
    eyeLook: [0, -0.3],
    browLift: -0.015,
    browTilt: -0.06,
    eyesClosed: true,
  },
  Peeking: {
    offset: [0.18, 0, 0],
    rot: [0.02, -0.38, 0.16],
    squashY: 1,
    lShoulder: [-0.45, 0.15, -1.25],
    lElbow: [-0.15, 0, 0.12],
    rShoulder: [0.12, 0, 0.38],
    rElbow: [-0.5, 0, 0],
    lHand: 'point',
    rHand: 'relaxed',
    lLeg: [0, 0, -0.04],
    rLeg: [0, 0, 0.04],
    eyeLook: [-0.56, 0],
    browLift: 0.032,
    browTilt: 0.14,
  },
  Celebrating: {
    offset: [0, 0.12, 0],
    rot: [-0.06, 0, 0],
    squashY: 1.06,
    lShoulder: [-0.3, 0, -2.4],
    lElbow: [-0.25, 0, 0],
    rShoulder: [-0.3, 0, 2.4],
    rElbow: [-0.25, 0, 0],
    lHand: 'thumbsUp',
    rHand: 'thumbsUp',
    lLeg: [-0.22, 0.06, -0.08],
    rLeg: [-0.22, -0.06, 0.08],
    eyeLook: [0, 0.14],
    browLift: 0.055,
    browTilt: 0.18,
  },
  'Holding a sign': {
    offset: [0, 0, 0],
    rot: [0, -0.05, 0],
    squashY: 1,
    lShoulder: [-0.55, 0.2, -0.58],
    lElbow: [-0.95, 0, 0.2],
    rShoulder: [-0.55, -0.2, 0.58],
    rElbow: [-0.95, 0, -0.2],
    lHand: 'grip',
    rHand: 'grip',
    lLeg: [0, 0.04, -0.04],
    rLeg: [0, -0.04, 0.04],
    eyeLook: [0, 0.05],
    browLift: 0.03,
    browTilt: 0.1,
    showSign: true,
  },
  'Stamping a ticket': {
    offset: [0, 0, 0],
    rot: [0.08, -0.1, 0],
    squashY: 0.95,
    lShoulder: [0.05, 0, -0.48],
    lElbow: [-0.55, 0, 0.15],
    rShoulder: [-0.88, 0.18, 0.72],
    rElbow: [-0.55, 0, -0.15],
    lHand: 'relaxed',
    rHand: 'grip',
    lLeg: [0, 0, -0.05],
    rLeg: [0, 0, 0.05],
    eyeLook: [0.18, -0.26],
    browLift: 0.035,
    browTilt: 0.06,
    showStamp: true,
  },
  'Waving goodbye': {
    offset: [0, 0, 0],
    rot: [0, 0.35, -0.05],
    squashY: 1,
    lShoulder: [0.08, 0, -0.35],
    lElbow: [-0.35, 0, 0.15],
    rShoulder: [-0.25, 0.2, 2.32],
    rElbow: [-0.35, 0, -0.45],
    lHand: 'relaxed',
    rHand: 'wave',
    lLeg: [0.15, 0.15, -0.04],
    rLeg: [-0.15, 0.15, 0.04],
    eyeLook: [-0.35, 0.06],
    browLift: 0.035,
    browTilt: 0.12,
  },
};

function createVintageDialTexture(): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;
    const grad = ctx.createRadialGradient(cx, cy - 60, 40, cx, cy, size * 0.49);
    grad.addColorStop(0, '#f4e7ce');
    grad.addColorStop(0.68, '#ffd49b');
    grad.addColorStop(1, '#ff9635');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = '#3b1706';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(cx, cy, 466, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 60; i += 1) {
      const a = (i / 60) * Math.PI * 2;
      const isHour = i % 5 === 0;
      ctx.strokeStyle = '#241005';
      ctx.lineWidth = isHour ? 9 : 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx + Math.sin(a) * (isHour ? 420 : 440), cy - Math.cos(a) * (isHour ? 420 : 440));
      ctx.lineTo(cx + Math.sin(a) * 456, cy - Math.cos(a) * 456);
      ctx.stroke();
    }

    ctx.fillStyle = '#241005';
    ctx.font = '700 64px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let h = 1; h <= 12; h += 1) {
      const a = (h / 12) * Math.PI * 2;
      ctx.fillText(String(h), cx + Math.sin(a) * 366, cy - Math.cos(a) * 366);
    }

    // Rosy vintage cheeks
    ctx.fillStyle = 'rgba(184, 72, 42, 0.28)';
    ctx.beginPath();
    ctx.ellipse(cx - 210, cy + 48, 46, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + 210, cy + 48, 46, 26, 0, 0, Math.PI * 2);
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
    ctx.fillStyle = '#f4e7ce';
    ctx.fillRect(0, 0, 512, 256);
    ctx.strokeStyle = '#d4a64e';
    ctx.lineWidth = 14;
    ctx.strokeRect(10, 10, 492, 236);
    ctx.fillStyle = '#091c17';
    ctx.font = '700 68px Georgia, serif';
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
}: {
  style: HandStyle;
  side: 'left' | 'right';
  showStamp?: boolean;
}) {
  const mirror = side === 'left' ? -1 : 1;
  const isPoint = style === 'point';
  const isThumbsUp = style === 'thumbsUp';
  const isGrip = style === 'grip';

  const curlMiddle = isPoint || isThumbsUp || isGrip ? 1.35 : 0.14;
  const curlIndex = isPoint ? 0.04 : isThumbsUp || isGrip ? 1.35 : 0.12;
  const thumbAngle = isThumbsUp ? 1.38 : isPoint ? 0.55 : isGrip ? 0.75 : 0.28;

  return (
    <group rotation={[0, isThumbsUp ? Math.PI : 0, 0]}>
      <mesh position={[0, -0.04, 0]}>
        <cylinderGeometry args={[0.068, 0.086, 0.075, 20]} />
        <meshStandardMaterial color="#f4e7ce" roughness={0.48} />
      </mesh>
      <mesh position={[0, -0.07, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.078, 0.017, 10, 22]} />
        <meshStandardMaterial color="#e3d2b1" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.055, 0]} scale={[1.08, 0.96, 0.65]}>
        <sphereGeometry args={[0.084, 20, 16]} />
        <meshStandardMaterial color="#f4e7ce" roughness={0.48} />
      </mesh>
      {([-0.028, 0, 0.028] as const).map((sx, idx) => (
        <mesh key={idx} position={[sx, 0.06, -0.048]} rotation={[0, 0, sx * 1.4]}>
          <capsuleGeometry args={[0.0045, 0.042, 4, 6]} />
          <meshStandardMaterial color="#1d140e" roughness={0.7} />
        </mesh>
      ))}
      <group position={[mirror * -0.078, 0.055, 0.015]} rotation={[0, 0, mirror * thumbAngle]}>
        <mesh position={[0, 0.055, 0]}>
          <capsuleGeometry args={[0.023, 0.068, 8, 12]} />
          <meshStandardMaterial color="#f4e7ce" roughness={0.48} />
        </mesh>
      </group>
      <group position={[mirror * -0.036, 0.115, 0.01]} rotation={[curlIndex, 0, 0]}>
        <mesh position={[0, 0.065, 0]}>
          <capsuleGeometry args={[0.022, 0.095, 8, 12]} />
          <meshStandardMaterial color="#f4e7ce" roughness={0.48} />
        </mesh>
      </group>
      <group position={[0, 0.125, 0.008]} rotation={[curlMiddle, 0, 0]}>
        <mesh position={[0, 0.065, 0]}>
          <capsuleGeometry args={[0.022, 0.098, 8, 12]} />
          <meshStandardMaterial color="#f4e7ce" roughness={0.48} />
        </mesh>
      </group>
      <group position={[mirror * 0.038, 0.112, 0.004]} rotation={[curlMiddle * 1.05, 0, 0]}>
        <mesh position={[0, 0.055, 0]}>
          <capsuleGeometry args={[0.021, 0.082, 8, 12]} />
          <meshStandardMaterial color="#f4e7ce" roughness={0.48} />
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
            <meshStandardMaterial color="#d4a64e" metalness={0.85} roughness={0.22} />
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
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}: MissMinutes3DProps) {
  const bodyRef = useRef<THREE.Group>(null);
  const lShoulderRef = useRef<THREE.Group>(null);
  const lElbowRef = useRef<THREE.Group>(null);
  const rShoulderRef = useRef<THREE.Group>(null);
  const rElbowRef = useRef<THREE.Group>(null);
  const lLegRef = useRef<THREE.Group>(null);
  const rLegRef = useRef<THREE.Group>(null);
  const lPupilRef = useRef<THREE.Group>(null);
  const rPupilRef = useRef<THREE.Group>(null);
  const lLidRef = useRef<THREE.Mesh>(null);
  const rLidRef = useRef<THREE.Mesh>(null);
  const lBrowRef = useRef<THREE.Mesh>(null);
  const rBrowRef = useRef<THREE.Mesh>(null);
  const mouthOpenRef = useRef<THREE.Group>(null);
  const minHandRef = useRef<THREE.Group>(null);
  const hourHandRef = useRef<THREE.Group>(null);

  const dialTexture = useMemo(() => createVintageDialTexture(), []);
  const signTexture = useMemo(() => createSignTexture(signText), [signText]);
  useEffect(() => () => dialTexture.dispose(), [dialTexture]);
  useEffect(() => () => signTexture.dispose(), [signTexture]);

  const arrowGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.014, 0);
    s.lineTo(-0.01, 0.22);
    s.lineTo(-0.026, 0.22);
    s.lineTo(0, 0.31);
    s.lineTo(0.026, 0.22);
    s.lineTo(0.01, 0.22);
    s.lineTo(0.014, 0);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.01, bevelEnabled: false });
  }, []);
  useEffect(() => () => arrowGeo.dispose(), [arrowGeo]);

  const target = STATE_POSES[animationState] ?? STATE_POSES.Idle;

  const smooth = useRef({
    off: new THREE.Vector3(...target.offset),
    rot: new THREE.Euler(...target.rot),
    squashY: target.squashY,
    lS: new THREE.Euler(...target.lShoulder),
    lE: new THREE.Euler(...target.lElbow),
    rS: new THREE.Euler(...target.rShoulder),
    rE: new THREE.Euler(...target.rElbow),
    lL: new THREE.Euler(...target.lLeg),
    rL: new THREE.Euler(...target.rLeg),
    eyeX: target.eyeLook[0],
    eyeY: target.eyeLook[1],
    browLift: target.browLift,
    browTilt: target.browTilt,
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
        : animationState === 'Jumping' || animationState === 'Celebrating'
          ? Math.abs(Math.sin(t * 7.5)) * 0.14
          : animationState === 'Laughing'
            ? Math.sin(t * 14) * 0.035
            : Math.sin(t * 2.4) * 0.018;

    const walkSwing = !reducedMotion && animationState === 'Walking' ? Math.sin(t * 8) * 0.45 : 0;
    const waveOsc =
      !reducedMotion && (animationState === 'Waving' || animationState === 'Waving goodbye')
        ? Math.sin(t * 9.5) * 0.28
        : 0;

    s.off.x = THREE.MathUtils.damp(s.off.x, target.offset[0], speed, dt);
    s.off.y = THREE.MathUtils.damp(s.off.y, target.offset[1] + bob, speed, dt);
    s.off.z = THREE.MathUtils.damp(s.off.z, target.offset[2], speed, dt);

    s.rot.x = THREE.MathUtils.damp(s.rot.x, target.rot[0], speed, dt);
    s.rot.y = THREE.MathUtils.damp(s.rot.y, target.rot[1], speed, dt);
    s.rot.z = THREE.MathUtils.damp(s.rot.z, target.rot[2], speed, dt);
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
    s.lE.x = THREE.MathUtils.damp(s.lE.x, target.lElbow[0], speed, dt);
    s.lE.y = THREE.MathUtils.damp(s.lE.y, target.lElbow[1], speed, dt);
    s.lE.z = THREE.MathUtils.damp(s.lE.z, target.lElbow[2], speed, dt);

    s.rS.x = THREE.MathUtils.damp(s.rS.x, target.rShoulder[0] - walkSwing, speed, dt);
    s.rS.y = THREE.MathUtils.damp(s.rS.y, target.rShoulder[1], speed, dt);
    s.rS.z = THREE.MathUtils.damp(s.rS.z, target.rShoulder[2] + waveOsc, speed, dt);
    s.rE.x = THREE.MathUtils.damp(s.rE.x, target.rElbow[0], speed, dt);
    s.rE.y = THREE.MathUtils.damp(s.rE.y, target.rElbow[1], speed, dt);
    s.rE.z = THREE.MathUtils.damp(s.rE.z, target.rElbow[2] + waveOsc * 0.65, speed, dt);

    if (lShoulderRef.current) lShoulderRef.current.rotation.copy(s.lS);
    if (lElbowRef.current) lElbowRef.current.rotation.copy(s.lE);
    if (rShoulderRef.current) rShoulderRef.current.rotation.copy(s.rS);
    if (rElbowRef.current) rElbowRef.current.rotation.copy(s.rE);

    s.lL.x = THREE.MathUtils.damp(s.lL.x, target.lLeg[0] - walkSwing, speed, dt);
    s.lL.y = THREE.MathUtils.damp(s.lL.y, target.lLeg[1], speed, dt);
    s.lL.z = THREE.MathUtils.damp(s.lL.z, target.lLeg[2], speed, dt);
    s.rL.x = THREE.MathUtils.damp(s.rL.x, target.rLeg[0] + walkSwing, speed, dt);
    s.rL.y = THREE.MathUtils.damp(s.rL.y, target.rLeg[1], speed, dt);
    s.rL.z = THREE.MathUtils.damp(s.rL.z, target.rLeg[2], speed, dt);
    if (lLegRef.current) lLegRef.current.rotation.copy(s.lL);
    if (rLegRef.current) rLegRef.current.rotation.copy(s.rL);

    s.eyeX = THREE.MathUtils.damp(s.eyeX, target.eyeLook[0], 11, dt);
    s.eyeY = THREE.MathUtils.damp(s.eyeY, target.eyeLook[1], 11, dt);
    if (lPupilRef.current) lPupilRef.current.position.set(s.eyeX * 0.036, s.eyeY * 0.036, 0.044);
    if (rPupilRef.current) rPupilRef.current.position.set(s.eyeX * 0.036, s.eyeY * 0.036, 0.044);

    const isBlinking = target.eyesClosed || (!reducedMotion && t % 3.5 > 3.33);
    const lidTarget = isBlinking ? 1 : 0.06;
    if (lLidRef.current) lLidRef.current.scale.y = THREE.MathUtils.damp(lLidRef.current.scale.y, lidTarget, 24, dt);
    if (rLidRef.current) rLidRef.current.scale.y = THREE.MathUtils.damp(rLidRef.current.scale.y, lidTarget, 24, dt);

    s.browLift = THREE.MathUtils.damp(s.browLift, target.browLift, 10, dt);
    s.browTilt = THREE.MathUtils.damp(s.browTilt, target.browTilt, 10, dt);
    if (lBrowRef.current) {
      lBrowRef.current.position.y = 0.275 + s.browLift;
      lBrowRef.current.rotation.z = Math.PI * 0.14 + s.browTilt;
    }
    if (rBrowRef.current) {
      rBrowRef.current.position.y = 0.275 + s.browLift + (target.confused ? 0.03 : 0);
      rBrowRef.current.rotation.z = Math.PI * 0.14 - (target.confused ? -0.18 : s.browTilt);
    }

    const activeSpeaking = speaking || animationState === 'Speaking' || animationState === 'Laughing';
    const targetOpen =
      activeSpeaking && !reducedMotion
        ? 0.35 + Math.abs(Math.sin(t * 14.5)) * 0.65
        : activeSpeaking
          ? 0.45
          : 0.001;
    s.mouthOpen = THREE.MathUtils.damp(s.mouthOpen, targetOpen, 18, dt);
    if (mouthOpenRef.current) {
      mouthOpenRef.current.visible = s.mouthOpen > 0.05;
      mouthOpenRef.current.scale.set(1, s.mouthOpen, 1);
    }

    if (minHandRef.current && !reducedMotion) {
      minHandRef.current.rotation.z = -Math.PI * 0.22 + Math.sin(t * 0.9) * 0.08;
    }
    if (hourHandRef.current && !reducedMotion) {
      hourHandRef.current.rotation.z = Math.PI * 0.32;
    }
  });

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <group ref={bodyRef}>
        <group position={[0, 1.16, 0]}>
          {/* Clockwork Orange Rounded Clock Body */}
          <mesh castShadow receiveShadow rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.585, 0.585, 0.21, 56]} />
            <meshStandardMaterial color="#ff9635" roughness={0.36} metalness={0.05} />
          </mesh>
          <mesh castShadow>
            <torusGeometry args={[0.575, 0.095, 22, 56]} />
            <meshStandardMaterial color="#e67617" roughness={0.34} metalness={0.08} />
          </mesh>
          {/* Antique Gold Bevel Trim */}
          <mesh position={[0, 0, 0.114]}>
            <torusGeometry args={[0.515, 0.016, 14, 56]} />
            <meshStandardMaterial color="#d4a64e" metalness={0.82} roughness={0.25} />
          </mesh>
          {/* Vintage Cream Clock Face */}
          <mesh position={[0, 0, 0.107]}>
            <circleGeometry args={[0.505, 56]} />
            <meshStandardMaterial map={dialTexture} roughness={0.44} />
          </mesh>

          {/* Movable Clock Hands */}
          <group position={[0, 0.01, 0.128]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.026, 0.026, 0.025, 20]} />
              <meshStandardMaterial color="#d4a64e" metalness={0.85} roughness={0.25} />
            </mesh>
            <group ref={hourHandRef} scale={[0.9, 0.72, 1]}>
              <mesh geometry={arrowGeo} position={[0, 0, -0.002]}>
                <meshStandardMaterial color="#1f1208" roughness={0.42} />
              </mesh>
            </group>
            <group ref={minHandRef} scale={[0.82, 1.04, 1]}>
              <mesh geometry={arrowGeo} position={[0, 0, 0.004]}>
                <meshStandardMaterial color="#1f1208" roughness={0.42} />
              </mesh>
            </group>
          </group>

          {/* Expressive Eyes & Eyelashes */}
          {([-1, 1] as const).map((dir) => (
            <group key={dir} position={[dir * 0.155, 0.138, 0.122]} rotation={[0, 0, dir * -0.08]}>
              <mesh scale={[0.94, 1.32, 0.42]}>
                <sphereGeometry args={[0.102, 20, 16]} />
                <meshStandardMaterial color="#f4e7ce" roughness={0.22} />
              </mesh>
              <mesh position={[0, 0, -0.008]} scale={[1.03, 1.4, 0.35]}>
                <sphereGeometry args={[0.102, 20, 16]} />
                <meshStandardMaterial color="#1f1208" roughness={0.6} />
              </mesh>
              <mesh position={[dir * 0.086, 0.095, 0.018]} rotation={[0, 0, dir * -0.68]}>
                <capsuleGeometry args={[0.009, 0.044, 6, 8]} />
                <meshStandardMaterial color="#1f1208" roughness={0.5} />
              </mesh>
              <mesh position={[dir * 0.102, 0.056, 0.016]} rotation={[0, 0, dir * -1.02]}>
                <capsuleGeometry args={[0.008, 0.036, 6, 8]} />
                <meshStandardMaterial color="#1f1208" roughness={0.5} />
              </mesh>
              <group ref={dir === -1 ? lPupilRef : rPupilRef} position={[0, 0, 0.044]}>
                <mesh scale={[0.92, 1.22, 0.42]}>
                  <sphereGeometry args={[0.046, 16, 14]} />
                  <meshStandardMaterial color="#080d0b" roughness={0.16} />
                </mesh>
                <mesh position={[0.017, 0.024, 0.016]}>
                  <sphereGeometry args={[0.014, 10, 10]} />
                  <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.4} />
                </mesh>
              </group>
              <mesh ref={dir === -1 ? lLidRef : rLidRef} position={[0, 0.042, 0.048]} scale={[1.02, 0.06, 0.4]}>
                <sphereGeometry args={[0.1, 16, 12]} />
                <meshStandardMaterial color="#ff9635" roughness={0.4} />
              </mesh>
            </group>
          ))}

          {/* Brows */}
          <mesh ref={lBrowRef} position={[-0.165, 0.295, 0.138]} rotation={[0, 0, Math.PI * 0.14]}>
            <torusGeometry args={[0.084, 0.013, 10, 20, Math.PI * 0.72]} />
            <meshStandardMaterial color="#1f1208" roughness={0.5} />
          </mesh>
          <mesh ref={rBrowRef} position={[0.165, 0.295, 0.138]} rotation={[0, 0, Math.PI * 0.14]}>
            <torusGeometry args={[0.084, 0.013, 10, 20, Math.PI * 0.72]} />
            <meshStandardMaterial color="#1f1208" roughness={0.5} />
          </mesh>

          {/* Smile & Synchronized Mouth */}
          <mesh position={[0, -0.098, 0.128]} rotation={[0, 0, Math.PI * 1.12]}>
            <torusGeometry args={[0.175, 0.016, 12, 28, Math.PI * 0.76]} />
            <meshStandardMaterial color="#1f1208" roughness={0.45} />
          </mesh>
          <group ref={mouthOpenRef} position={[0, -0.175, 0.122]} visible={false}>
            <mesh scale={[1.38, 0.85, 0.32]}>
              <sphereGeometry args={[0.085, 16, 14]} />
              <meshStandardMaterial color="#642c38" roughness={0.7} />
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

          {/* Left Arm */}
          <group ref={lShoulderRef} position={[-0.58, -0.05, 0]}>
            <mesh>
              <sphereGeometry args={[0.048, 12, 12]} />
              <meshStandardMaterial color="#0d1714" roughness={0.65} />
            </mesh>
            <mesh position={[0, -0.17, 0]} castShadow>
              <capsuleGeometry args={[0.036, 0.28, 8, 14]} />
              <meshStandardMaterial color="#0d1714" roughness={0.65} />
            </mesh>
            <group ref={lElbowRef} position={[0, -0.34, 0]}>
              <mesh position={[0, -0.15, 0]} castShadow>
                <capsuleGeometry args={[0.034, 0.24, 8, 14]} />
                <meshStandardMaterial color="#0d1714" roughness={0.65} />
              </mesh>
              <group position={[0, -0.31, 0]} rotation={[Math.PI, 0, 0]}>
                <CartoonGlove style={target.lHand} side="left" />
              </group>
            </group>
          </group>

          {/* Right Arm */}
          <group ref={rShoulderRef} position={[0.58, -0.05, 0]}>
            <mesh>
              <sphereGeometry args={[0.048, 12, 12]} />
              <meshStandardMaterial color="#0d1714" roughness={0.65} />
            </mesh>
            <mesh position={[0, -0.17, 0]} castShadow>
              <capsuleGeometry args={[0.036, 0.28, 8, 14]} />
              <meshStandardMaterial color="#0d1714" roughness={0.65} />
            </mesh>
            <group ref={rElbowRef} position={[0, -0.34, 0]}>
              <mesh position={[0, -0.15, 0]} castShadow>
                <capsuleGeometry args={[0.034, 0.24, 8, 14]} />
                <meshStandardMaterial color="#0d1714" roughness={0.65} />
              </mesh>
              <group position={[0, -0.31, 0]} rotation={[Math.PI, 0, 0]}>
                <CartoonGlove style={target.rHand} side="right" showStamp={target.showStamp} />
              </group>
            </group>
          </group>
        </group>

        {/* Cartoon Legs & Shoes */}
        {([-1, 1] as const).map((dir) => (
          <group key={dir} ref={dir === -1 ? lLegRef : rLegRef} position={[dir * 0.21, 0.62, 0]}>
            <mesh position={[0, -0.25, 0]} castShadow>
              <capsuleGeometry args={[0.038, 0.42, 8, 14]} />
              <meshStandardMaterial color="#0d1714" roughness={0.65} />
            </mesh>
            <group position={[0, -0.54, 0.06]}>
              <mesh castShadow scale={[0.92, 0.72, 1.52]}>
                <sphereGeometry args={[0.095, 18, 14]} />
                <meshStandardMaterial color="#f4e7ce" roughness={0.38} />
              </mesh>
              <mesh position={[0, -0.052, 0]} scale={[0.96, 0.28, 1.56]}>
                <cylinderGeometry args={[0.092, 0.096, 0.08, 18]} />
                <meshStandardMaterial color="#1f1208" roughness={0.75} />
              </mesh>
              <mesh position={[0, 0.04, -0.022]}>
                <boxGeometry args={[0.075, 0.025, 0.03]} />
                <meshStandardMaterial color="#d4a64e" metalness={0.82} roughness={0.25} />
              </mesh>
            </group>
          </group>
        ))}
      </group>
    </group>
  );
}
