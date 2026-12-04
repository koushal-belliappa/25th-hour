import { useEffect, useMemo, useRef, useState } from 'react';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  attachHologramScanlineEffect,
  createHoloFresnelShellMaterial,
} from './HologramShader';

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

export type MissMinutesProp = 'none' | 'glasses' | 'mug' | 'headphones' | 'paintbrush';

export interface MissMinutes3DProps {
  animationState: MissMinutesAnimationState;
  speaking?: boolean;
  signText?: string;
  reducedMotion?: boolean;
  displayMode?: 'physical' | 'hologram';
  stern?: boolean;
  prop?: MissMinutesProp;
  trackCursor?: boolean;
  onClockSpin?: () => void;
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
  browExpression: 'arched' | 'curious' | 'stern';
  eyesClosed?: boolean;
  displeased?: boolean;
  showSign?: boolean;
  showStamp?: boolean;
}

// Left hand rests comfortably on hip in Idle/Waving; right hand waves cheerfully!
const STATE_POSES: Record<MissMinutesAnimationState, StatePose> = {
  Idle: {
    offset: [0, 0, 0],
    rot: [0, 0.04, 0],
    squashY: 1,
    lShoulder: [0.05, 0.14, 0.06],
    rShoulder: [-0.08, -0.1, 0.12],
    lHand: 'open',
    rHand: 'wave',
    lLeg: [0, 0.04, -0.04],
    rLeg: [0, -0.04, 0.04],
    eyeLook: [0, 0.04],
    browExpression: 'arched',
  },
  Falling: {
    offset: [0, 0.08, 0],
    rot: [0.16, 0.22, -0.18],
    squashY: 1.08,
    lShoulder: [-0.25, 0, -1.35],
    rShoulder: [-0.25, 0, 0.95],
    lHand: 'open',
    rHand: 'open',
    lLeg: [-0.4, 0, -0.16],
    rLeg: [-0.2, 0, 0.16],
    eyeLook: [0, -0.45],
    browExpression: 'curious',
  },
  Landing: {
    offset: [0, -0.06, 0],
    rot: [0.1, 0.04, -0.03],
    squashY: 0.84,
    lShoulder: [0.1, 0.12, -0.22],
    rShoulder: [0.1, -0.12, -0.32],
    lHand: 'open',
    rHand: 'open',
    lLeg: [-0.24, 0, -0.09],
    rLeg: [-0.24, 0, 0.09],
    eyeLook: [0, 0.06],
    browExpression: 'stern',
    displeased: true,
  },
  Waving: {
    offset: [0, 0, 0],
    rot: [0, 0.05, -0.03],
    squashY: 1,
    lShoulder: [0.05, 0.14, 0.06],
    rShoulder: [-0.06, -0.12, 0.18],
    lHand: 'open',
    rHand: 'wave',
    lLeg: [0, 0.05, -0.03],
    rLeg: [0, -0.05, 0.04],
    eyeLook: [0, 0.05],
    browExpression: 'arched',
  },
  Walking: {
    offset: [0, 0, 0],
    rot: [0.05, 0.3, 0],
    squashY: 1,
    lShoulder: [0.22, 0, -0.2],
    rShoulder: [-0.22, 0, -0.2],
    lHand: 'relaxed',
    rHand: 'relaxed',
    lLeg: [-0.32, 0, -0.04],
    rLeg: [0.32, 0, 0.04],
    eyeLook: [0.25, 0.02],
    browExpression: 'arched',
  },
  Jumping: {
    offset: [0, 0.22, 0],
    rot: [-0.06, 0, 0.04],
    squashY: 1.07,
    lShoulder: [-0.2, 0, -1.25],
    rShoulder: [-0.2, 0, 0.9],
    lHand: 'open',
    rHand: 'open',
    lLeg: [-0.32, 0, -0.14],
    rLeg: [-0.32, 0, 0.14],
    eyeLook: [0, 0.2],
    browExpression: 'curious',
  },
  Speaking: {
    offset: [0, 0, 0.04],
    rot: [-0.02, -0.04, 0.02],
    squashY: 1,
    lShoulder: [0.04, 0.15, 0.04],
    rShoulder: [-0.14, -0.14, 0.24],
    lHand: 'open',
    rHand: 'open',
    lLeg: [0, 0.04, -0.04],
    rLeg: [0, -0.04, 0.04],
    eyeLook: [0, 0.04],
    browExpression: 'arched',
  },
  Pointing: {
    offset: [0, 0, 0],
    rot: [0, -0.24, 0.04],
    squashY: 1,
    lShoulder: [-0.35, 0.18, -0.95],
    rShoulder: [-0.05, -0.08, -0.22],
    lHand: 'point',
    rHand: 'relaxed',
    lLeg: [0, 0.06, -0.04],
    rLeg: [0, -0.06, 0.04],
    eyeLook: [-0.45, 0.02],
    browExpression: 'curious',
  },
  Thinking: {
    offset: [0, 0, 0],
    rot: [0.04, -0.12, -0.07],
    squashY: 1,
    lShoulder: [0.05, 0.14, 0.06],
    rShoulder: [-0.32, 0.12, 0.45],
    lHand: 'open',
    rHand: 'point',
    lLeg: [0, 0.04, -0.04],
    rLeg: [0, -0.04, 0.04],
    eyeLook: [0.35, 0.35],
    browExpression: 'stern',
    displeased: true,
  },
  Surprised: {
    offset: [0, 0.06, 0],
    rot: [-0.08, 0, 0],
    squashY: 1.06,
    lShoulder: [-0.35, 0.2, -0.85],
    rShoulder: [-0.35, -0.2, 0.45],
    lHand: 'open',
    rHand: 'open',
    lLeg: [0, 0.06, -0.05],
    rLeg: [0, -0.06, 0.05],
    eyeLook: [0, 0.08],
    browExpression: 'curious',
  },
  Laughing: {
    offset: [0, 0.04, 0],
    rot: [-0.12, 0.05, 0.05],
    squashY: 0.96,
    lShoulder: [0.04, 0.14, 0.06],
    rShoulder: [-0.2, -0.15, 0.35],
    lHand: 'open',
    rHand: 'open',
    lLeg: [0, 0.06, -0.04],
    rLeg: [0, -0.06, 0.04],
    eyeLook: [0, 0.14],
    browExpression: 'arched',
  },
  Excited: {
    offset: [0, 0.08, 0.04],
    rot: [-0.04, 0.05, -0.04],
    squashY: 1.04,
    lShoulder: [-0.2, 0.15, -0.85],
    rShoulder: [-0.2, -0.15, 0.55],
    lHand: 'open',
    rHand: 'wave',
    lLeg: [-0.12, 0.05, -0.05],
    rLeg: [0.12, -0.05, 0.05],
    eyeLook: [0, 0.1],
    browExpression: 'curious',
  },
  Sleeping: {
    offset: [0, -0.04, 0],
    rot: [0.14, 0, -0.12],
    squashY: 0.95,
    lShoulder: [0.1, 0.12, 0.04],
    rShoulder: [0.12, 0, -0.45],
    lHand: 'relaxed',
    rHand: 'relaxed',
    lLeg: [0, 0, -0.04],
    rLeg: [0, 0, 0.04],
    eyeLook: [0, -0.3],
    browExpression: 'arched',
    eyesClosed: true,
  },
  Peeking: {
    offset: [0.16, 0, 0],
    rot: [0.02, -0.32, 0.12],
    squashY: 1,
    lShoulder: [0.05, 0.14, 0.06],
    rShoulder: [-0.1, -0.12, 0.25],
    lHand: 'open',
    rHand: 'wave',
    lLeg: [0, 0, -0.04],
    rLeg: [0, 0, 0.04],
    eyeLook: [-0.48, 0],
    browExpression: 'curious',
  },
  Celebrating: {
    offset: [0, 0.1, 0],
    rot: [-0.06, 0, 0],
    squashY: 1.06,
    lShoulder: [-0.22, 0, -1.15],
    rShoulder: [-0.22, 0, 0.72],
    lHand: 'thumbsUp',
    rHand: 'thumbsUp',
    lLeg: [-0.2, 0.05, -0.07],
    rLeg: [-0.2, -0.05, 0.07],
    eyeLook: [0, 0.14],
    browExpression: 'arched',
  },
  'Holding a sign': {
    offset: [0, 0, 0],
    rot: [0, -0.05, 0],
    squashY: 1,
    lShoulder: [-0.45, 0.2, -0.35],
    rShoulder: [-0.45, -0.2, -0.25],
    lHand: 'grip',
    rHand: 'grip',
    lLeg: [0, 0.04, -0.04],
    rLeg: [0, -0.04, 0.04],
    eyeLook: [0, 0.05],
    browExpression: 'arched',
    showSign: true,
  },
  'Stamping a ticket': {
    offset: [0, 0, 0],
    rot: [0.06, 0, 0],
    squashY: 1,
    lShoulder: [0.05, 0.14, 0.06],
    rShoulder: [-0.75, 0, -0.15],
    lHand: 'open',
    rHand: 'grip',
    lLeg: [0, 0, -0.05],
    rLeg: [0, 0, 0.05],
    eyeLook: [0.18, -0.26],
    browExpression: 'arched',
    showStamp: true,
  },
  'Waving goodbye': {
    offset: [0, 0, 0],
    rot: [0, 0.28, -0.04],
    squashY: 1,
    lShoulder: [0.05, 0.14, 0.06],
    rShoulder: [-0.08, -0.15, 0.28],
    lHand: 'open',
    rHand: 'wave',
    lLeg: [0.12, 0.12, -0.04],
    rLeg: [-0.12, 0.12, 0.04],
    eyeLook: [-0.32, 0.06],
    browExpression: 'arched',
  },
};

/** Luminous warm amber-cream radial gradient (#FFB703 to #FFE5B4) with 12 clean dark-brown (#2B1D16) perimeter ticks */
function createLokiDialTexture(): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;
    const grad = ctx.createRadialGradient(cx, cy - 30, 40, cx, cy, size * 0.49);
    grad.addColorStop(0, '#ffe5b4');
    grad.addColorStop(0.7, '#ffd074');
    grad.addColorStop(1, '#ffb703');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Subtle recessed perimeter ring
    ctx.strokeStyle = 'rgba(43, 29, 22, 0.32)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, cy, 468, 0, Math.PI * 2);
    ctx.stroke();

    // 12 subtle dark-brown tick marks (#2B1D16) around inner dial perimeter
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2;
      const isCardinal = i % 3 === 0;
      ctx.strokeStyle = '#2b1d16';
      ctx.lineWidth = isCardinal ? 11 : 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(
        cx + Math.sin(a) * (isCardinal ? 406 : 420),
        cy - Math.cos(a) * (isCardinal ? 406 : 420)
      );
      ctx.lineTo(cx + Math.sin(a) * 458, cy - Math.cos(a) * 458);
      ctx.stroke();
    }

    // Subtle cartoon cheek blush
    ctx.fillStyle = 'rgba(217, 93, 0, 0.2)';
    ctx.beginPath();
    ctx.ellipse(cx - 215, cy + 56, 46, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + 215, cy + 56, 46, 26, 0, 0, Math.PI * 2);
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

/** Oversized puffy white cartoon glove with 4 rounded fingers and 3 black stitched darts on the back */
function CartoonGlove({
  style,
  side,
  showStamp,
  gloveMaterial,
}: {
  style: HandStyle;
  side: 'left' | 'right';
  showStamp?: boolean;
  gloveMaterial: THREE.MeshStandardMaterial;
}) {
  const mirror = side === 'left' ? -1 : 1;
  const isPoint = style === 'point';
  const isThumbsUp = style === 'thumbsUp';
  const isGrip = style === 'grip';

  const curlMiddle = isPoint || isThumbsUp || isGrip ? 1.25 : 0.12;
  const curlIndex = isPoint ? 0.04 : isThumbsUp || isGrip ? 1.25 : 0.1;
  const thumbAngle = isThumbsUp ? 1.35 : isPoint ? 0.55 : isGrip ? 0.72 : 0.34;

  return (
    <group rotation={[0, isThumbsUp ? Math.PI : 0, 0]} scale={1.18}>
      {/* Rolled puffy glove wrist cuff */}
      <mesh position={[0, -0.04, 0]} material={gloveMaterial}>
        <cylinderGeometry args={[0.072, 0.092, 0.075, 20]} />
      </mesh>
      <mesh position={[0, -0.072, 0]} rotation={[Math.PI / 2, 0, 0]} material={gloveMaterial}>
        <torusGeometry args={[0.084, 0.02, 10, 22]} />
      </mesh>
      {/* Plump palm */}
      <mesh position={[0, 0.055, 0]} scale={[1.15, 1.0, 0.72]} material={gloveMaterial}>
        <sphereGeometry args={[0.086, 20, 16]} />
      </mesh>

      {/* Three black stitched darts on the back (and front-facing turn) of each glove */}
      {([-0.032, 0, 0.032] as const).map((sx, idx) => (
        <group key={idx}>
          <mesh position={[sx, 0.06, -0.058]} rotation={[0, 0, sx * 1.4]}>
            <capsuleGeometry args={[0.0058, 0.052, 4, 6]} />
            <meshStandardMaterial color="#2b1d16" roughness={0.65} />
          </mesh>
          <mesh position={[sx, 0.06, 0.058]} rotation={[0, 0, sx * 1.4]}>
            <capsuleGeometry args={[0.0052, 0.048, 4, 6]} />
            <meshStandardMaterial color="#2b1d16" roughness={0.65} />
          </mesh>
        </group>
      ))}

      {/* 4 Puffy Fingers: Thumb + Index + Middle + Ring/Pinky */}
      <group position={[mirror * -0.084, 0.055, 0.015]} rotation={[0, 0, mirror * thumbAngle]}>
        <mesh position={[0, 0.052, 0]} material={gloveMaterial}>
          <capsuleGeometry args={[0.026, 0.068, 8, 12]} />
        </mesh>
      </group>
      <group position={[mirror * -0.042, 0.116, 0.01]} rotation={[curlIndex, 0, 0]}>
        <mesh position={[0, 0.065, 0]} material={gloveMaterial}>
          <capsuleGeometry args={[0.025, 0.095, 8, 12]} />
        </mesh>
      </group>
      <group position={[0, 0.128, 0.008]} rotation={[curlMiddle, 0, 0]}>
        <mesh position={[0, 0.068, 0]} material={gloveMaterial}>
          <capsuleGeometry args={[0.025, 0.1, 8, 12]} />
        </mesh>
      </group>
      <group position={[mirror * 0.044, 0.112, 0.004]} rotation={[curlMiddle * 1.05, 0, 0]}>
        <mesh position={[0, 0.056, 0]} material={gloveMaterial}>
          <capsuleGeometry args={[0.024, 0.082, 8, 12]} />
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
  prop = 'none',
  trackCursor = false,
  onClockSpin,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}: MissMinutes3DProps) {
  const isHolo = displayMode === 'hologram';
  const [hoveredBody, setHoveredBody] = useState(false);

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

  const clickSpinTargetRef = useRef<number>(0);
  const clickSpinCurrentRef = useRef<number>(0);
  const holoTimeUniform = useMemo(() => ({ value: 0 }), []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.body.style.cursor = hoveredBody ? 'pointer' : '';
    }
    return () => {
      if (typeof document !== 'undefined') {
        document.body.style.cursor = '';
      }
    };
  }, [hoveredBody]);

  const dialTexture = useMemo(() => createLokiDialTexture(), []);
  const signTexture = useMemo(() => createSignTexture(signText), [signText]);
  useEffect(() => () => dialTexture.dispose(), [dialTexture]);
  useEffect(() => () => signTexture.dispose(), [signTexture]);

  // Holo materials (amber Fresnel rim-glow #FF9E00 + horizontal scanlines) & physical materials
  const { bodyMat, limbMat, gloveMat, shoeMat, fresnelShellMat } = useMemo(() => {
    const bMat = new THREE.MeshStandardMaterial({
      color: '#ff6b00',
      emissive: isHolo ? '#ff6b00' : '#000000',
      emissiveIntensity: isHolo ? 0.35 : 0,
      transparent: isHolo,
      opacity: isHolo ? 0.86 : 1,
      roughness: 0.32,
      metalness: 0.06,
    });
    const lMat = new THREE.MeshStandardMaterial({
      color: isHolo ? '#5c2a0e' : '#2b1d16',
      emissive: isHolo ? '#ff6b00' : '#000000',
      emissiveIntensity: isHolo ? 0.28 : 0,
      transparent: isHolo,
      opacity: isHolo ? 0.88 : 1,
      roughness: 0.58,
    });
    const gMat = new THREE.MeshStandardMaterial({
      color: isHolo ? '#ffe5b4' : '#ffffff',
      emissive: isHolo ? '#ff9e00' : '#000000',
      emissiveIntensity: isHolo ? 0.28 : 0,
      transparent: isHolo,
      opacity: isHolo ? 0.9 : 1,
      roughness: 0.38,
    });
    const sMat = new THREE.MeshStandardMaterial({
      color: '#d95d00',
      emissive: isHolo ? '#ff6b00' : '#000000',
      emissiveIntensity: isHolo ? 0.25 : 0,
      transparent: isHolo,
      opacity: isHolo ? 0.9 : 1,
      roughness: 0.4,
    });

    if (isHolo) {
      attachHologramScanlineEffect(bMat, holoTimeUniform, 0.85);
      attachHologramScanlineEffect(lMat, holoTimeUniform, 0.68);
      attachHologramScanlineEffect(gMat, holoTimeUniform, 0.52);
      attachHologramScanlineEffect(sMat, holoTimeUniform, 0.62);
    }

    const fShell = createHoloFresnelShellMaterial();
    return {
      bodyMat: bMat,
      limbMat: lMat,
      gloveMat: gMat,
      shoeMat: sMat,
      fresnelShellMat: fShell,
    };
  }, [isHolo, holoTimeUniform]);

  useEffect(() => {
    return () => {
      bodyMat.dispose();
      limbMat.dispose();
      gloveMat.dispose();
      shoeMat.dispose();
      fresnelShellMat.dispose();
    };
  }, [bodyMat, limbMat, gloveMat, shoeMat, fresnelShellMat]);

  // Smooth spline rubber-hose geometries, beveled Lathe clock casing, and 3 curved eyelashes
  const {
    leftHipArmGeo,
    rightWaveArmGeo,
    legGeo,
    arrowGeo,
    bezelLatheGeo,
    lashCurveGeos,
  } = useMemo(() => {
    // Left arm curves smoothly out and rests glove neatly on lower-left hip
    const lHipCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(-0.22, -0.06, 0.08),
      new THREE.Vector3(-0.26, -0.24, 0.14),
      new THREE.Vector3(0.06, -0.34, 0.11),
    ]);
    // Right arm waves smoothly upward and outward at the viewer
    const rWaveCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.22, 0.08, 0.08),
      new THREE.Vector3(0.32, 0.34, 0.12),
      new THREE.Vector3(0.28, 0.56, 0.15),
    ]);
    // Smooth rubber-hose leg curve
    const lCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, -0.2, 0.06),
      new THREE.Vector3(0, -0.4, -0.02),
      new THREE.Vector3(0, -0.56, 0.02),
    ]);

    // Pointed clock-hand eyebrow geometry anchored at central brass pin
    const s = new THREE.Shape();
    s.moveTo(-0.016, 0);
    s.lineTo(-0.012, 0.25);
    s.lineTo(-0.03, 0.25);
    s.lineTo(0, 0.36);
    s.lineTo(0.03, 0.25);
    s.lineTo(0.012, 0.25);
    s.lineTo(0.016, 0);
    s.closePath();

    // Beveled circular clock outer bezel profile (rotated cylinder-like bevel via LatheGeometry)
    const lathePts = [
      new THREE.Vector2(0.5, 0.08),
      new THREE.Vector2(0.56, 0.125),
      new THREE.Vector2(0.64, 0.115),
      new THREE.Vector2(0.665, 0.05),
      new THREE.Vector2(0.665, -0.05),
      new THREE.Vector2(0.64, -0.115),
      new THREE.Vector2(0.55, -0.125),
      new THREE.Vector2(0.5, -0.09),
    ];
    const bLathe = new THREE.LatheGeometry(lathePts, 48);
    bLathe.rotateX(Math.PI / 2);

    // Three curved upper-outer eyelashes (curved cartoon strokes)
    const lash1 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.02, 0.04, 0.008),
      new THREE.Vector3(0.048, 0.055, 0.01),
    ]);
    const lash2 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.028, 0.03, 0.008),
      new THREE.Vector3(0.055, 0.038, 0.01),
    ]);
    const lash3 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.03, 0.016, 0.008),
      new THREE.Vector3(0.055, 0.018, 0.01),
    ]);

    return {
      leftHipArmGeo: new THREE.TubeGeometry(lHipCurve, 22, 0.031, 12, false),
      rightWaveArmGeo: new THREE.TubeGeometry(rWaveCurve, 24, 0.031, 12, false),
      legGeo: new THREE.TubeGeometry(lCurve, 18, 0.034, 12, false),
      arrowGeo: new THREE.ExtrudeGeometry(s, { depth: 0.014, bevelEnabled: false }),
      bezelLatheGeo: bLathe,
      lashCurveGeos: [
        new THREE.TubeGeometry(lash1, 8, 0.0072, 6, false),
        new THREE.TubeGeometry(lash2, 8, 0.0068, 6, false),
        new THREE.TubeGeometry(lash3, 8, 0.0064, 6, false),
      ],
    };
  }, []);

  useEffect(() => {
    return () => {
      leftHipArmGeo.dispose();
      rightWaveArmGeo.dispose();
      legGeo.dispose();
      arrowGeo.dispose();
      bezelLatheGeo.dispose();
      lashCurveGeos.forEach((g) => g.dispose());
    };
  }, [leftHipArmGeo, rightWaveArmGeo, legGeo, arrowGeo, bezelLatheGeo, lashCurveGeos]);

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
    hourZ: 0.85,
    minZ: -0.85,
    mouthOpen: 0.25,
  });

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    holoTimeUniform.value = t;
    fresnelShellMat.uniforms.uTime.value = t;

    const speed = reducedMotion ? 18 : 9;
    const s = smooth.current;

    const bob =
      reducedMotion
        ? 0
        : isHolo
          ? Math.sin(t * 2.2) * 0.048
          : animationState === 'Jumping' || animationState === 'Celebrating'
            ? Math.abs(Math.sin(t * 7.5)) * 0.14
            : animationState === 'Laughing'
              ? Math.sin(t * 14) * 0.035
              : Math.sin(t * 2.2) * 0.028;

    const walkSwing = !reducedMotion && animationState === 'Walking' ? Math.sin(t * 8) * 0.45 : 0;
    const isRightWaving =
      animationState === 'Idle' ||
      animationState === 'Waving' ||
      animationState === 'Waving goodbye' ||
      animationState === 'Peeking' ||
      animationState === 'Speaking' ||
      animationState === 'Excited';
    const waveOsc = !reducedMotion && isRightWaving ? Math.sin(t * 5.8) * 0.22 : 0;

    // Cursor proximity tracking + lerp body rotation & pupils
    const px = THREE.MathUtils.clamp(state.pointer.x, -1, 1);
    const py = THREE.MathUtils.clamp(state.pointer.y, -1, 1);
    let hoverNearFace = false;
    if (trackCursor && !reducedMotion && faceRef.current) {
      faceRef.current.getWorldPosition(headWorldVec).project(state.camera);
      hoverNearFace = Math.hypot(px - headWorldVec.x, py - headWorldVec.y) < 0.28;
    }

    const cursorRotX = trackCursor && !reducedMotion ? -py * 0.14 : 0;
    const cursorRotY = trackCursor && !reducedMotion ? px * 0.28 : 0;
    const cursorWinkTilt = hoverNearFace ? 0.15 : 0;

    s.off.x = THREE.MathUtils.lerp(s.off.x, target.offset[0], Math.min(1, dt * speed));
    s.off.y = THREE.MathUtils.lerp(s.off.y, target.offset[1] + bob, Math.min(1, dt * speed));
    s.off.z = THREE.MathUtils.lerp(s.off.z, target.offset[2], Math.min(1, dt * speed));

    s.rot.x = THREE.MathUtils.lerp(s.rot.x, target.rot[0] + cursorRotX, Math.min(1, dt * speed));
    s.rot.y = THREE.MathUtils.lerp(s.rot.y, target.rot[1] + cursorRotY, Math.min(1, dt * speed));
    s.rot.z = THREE.MathUtils.lerp(s.rot.z, target.rot[2] + cursorWinkTilt, Math.min(1, dt * speed));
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

    // Smooth lerp shift of pupils toward cursor
    const goalEyeX =
      trackCursor && !reducedMotion ? THREE.MathUtils.clamp(px * 0.9, -0.72, 0.72) : target.eyeLook[0];
    const goalEyeY =
      trackCursor && !reducedMotion ? THREE.MathUtils.clamp(py * 0.72, -0.56, 0.56) : target.eyeLook[1];
    s.eyeX = THREE.MathUtils.lerp(s.eyeX, goalEyeX, Math.min(1, dt * 11));
    s.eyeY = THREE.MathUtils.lerp(s.eyeY, goalEyeY, Math.min(1, dt * 11));
    if (lPupilRef.current) lPupilRef.current.position.set(s.eyeX * 0.036, s.eyeY * 0.036, 0.044);
    if (rPupilRef.current) rPupilRef.current.position.set(s.eyeX * 0.036, s.eyeY * 0.036, 0.044);

    // Periodic eye blinking every 3.6 seconds + playful hover wink
    const isBlinking = target.eyesClosed || (!reducedMotion && t % 3.6 > 3.44);
    const lLidTarget = isBlinking ? 1 : 0.06;
    const rLidTarget = isBlinking || hoverNearFace ? 1 : 0.06;
    if (lLidRef.current) lLidRef.current.scale.y = THREE.MathUtils.damp(lLidRef.current.scale.y, lLidTarget, 24, dt);
    if (rLidRef.current) rLidRef.current.scale.y = THREE.MathUtils.damp(rLidRef.current.scale.y, rLidTarget, 24, dt);

    // Expressive Clock-Hand Eyebrows + Click 360-Degree Spin!
    clickSpinCurrentRef.current = THREE.MathUtils.damp(
      clickSpinCurrentRef.current,
      clickSpinTargetRef.current,
      7.5,
      dt
    );

    if (hourHandRef.current && minHandRef.current) {
      const expr = stern ? 'stern' : target.browExpression;
      const goalH =
        expr === 'stern'
          ? 1.18
          : expr === 'curious'
            ? 1.38
            : 0.72 + (reducedMotion ? 0 : Math.sin(t * 0.85) * 0.08);
      const goalM =
        expr === 'stern'
          ? -1.18
          : expr === 'curious'
            ? -0.52
            : -0.72 + (reducedMotion ? 0 : Math.cos(t * 0.95) * 0.08);
      s.hourZ = THREE.MathUtils.damp(s.hourZ, goalH, 10, dt);
      s.minZ = THREE.MathUtils.damp(s.minZ, goalM, 10, dt);

      hourHandRef.current.rotation.z = s.hourZ + clickSpinCurrentRef.current;
      minHandRef.current.rotation.z = s.minZ - clickSpinCurrentRef.current;
    }

    // Wide cheerful smile showing white upper teeth + red tongue cleanly (more open when talking)
    const activeSpeaking = speaking || animationState === 'Speaking' || animationState === 'Laughing';
    const targetOpen = isStern
      ? 0.001
      : activeSpeaking && !reducedMotion
        ? 0.62 + Math.abs(Math.sin(t * 14.5)) * 0.52
        : 0.52;
    s.mouthOpen = THREE.MathUtils.damp(s.mouthOpen, targetOpen, 16, dt);
    if (mouthOpenRef.current) {
      mouthOpenRef.current.visible = s.mouthOpen > 0.05;
      mouthOpenRef.current.scale.set(1, s.mouthOpen, 1);
    }

    if (holoRingRef.current && !reducedMotion) {
      holoRingRef.current.rotation.z = t * 1.1;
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

  const handleClockClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    clickSpinTargetRef.current += Math.PI * 2;
    onClockSpin?.();
  };

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Brass Emitter Ring & Glowing Volumetric Orange Light Cone projecting upward from beneath feet */}
      {isHolo && (
        <group position={[0, 0.01, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.48, 0.032, 12, 44]} />
            <meshStandardMaterial color="#d4a64e" metalness={0.9} roughness={0.22} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
            <ringGeometry args={[0.38, 0.46, 40]} />
            <meshBasicMaterial color="#ff9e00" transparent opacity={0.9} side={THREE.DoubleSide} />
          </mesh>
          <mesh ref={holoRingRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.022, 0]}>
            <ringGeometry args={[0.26, 0.32, 6]} />
            <meshBasicMaterial color="#ffb703" transparent opacity={0.92} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 1.05, 0]}>
            <cylinderGeometry args={[0.84, 0.44, 2.1, 28, 1, true]} />
            <meshBasicMaterial
              color="#ff9e00"
              transparent
              opacity={0.14}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        </group>
      )}

      <group
        ref={bodyRef}
        onClick={handleClockClick}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredBody(true);
        }}
        onPointerOut={() => setHoveredBody(false)}
      >
        {/* Subtle Glowing Wireframe Scan-Rings Orbiting Waist */}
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

        {/* Single Circular Beveled Retro Analog Clock Casing (#FF6B00) */}
        <group ref={faceRef} position={[0, 1.16, 0]}>
          {/* Solid Clock Core Disk */}
          <mesh castShadow receiveShadow rotation={[Math.PI / 2, 0, 0]} material={bodyMat}>
            <cylinderGeometry args={[0.56, 0.56, 0.17, 56]} />
          </mesh>
          {/* Beveled Outer Casing Ring */}
          <mesh castShadow geometry={bezelLatheGeo} material={bodyMat} />
          {/* Dark Espresso Ink Outer Outline Ring */}
          <mesh position={[0, 0, 0]}>
            <torusGeometry args={[0.665, 0.013, 12, 56]} />
            <meshStandardMaterial color="#2b1d16" roughness={0.6} />
          </mesh>
          {/* Hologram Fresnel Outer Aura Shell (#FF9E00 + scanline shader) */}
          {isHolo && (
            <mesh rotation={[Math.PI / 2, 0, 0]} material={fresnelShellMat}>
              <cylinderGeometry args={[0.685, 0.685, 0.24, 40]} />
            </mesh>
          )}
          {/* Slightly Recessed Inner Luminous Dial (#FFB703 -> #FFE5B4 + 12 ticks) */}
          <mesh position={[0, 0, 0.088]}>
            <circleGeometry args={[0.51, 56]} />
            <meshStandardMaterial
              map={dialTexture}
              emissive={isHolo ? '#ff9e00' : '#000000'}
              emissiveIntensity={isHolo ? 0.28 : 0}
              transparent={isHolo}
              opacity={isHolo ? 0.9 : 1}
              roughness={0.38}
            />
          </mesh>

          {/* Central Brass Pin + Pointed Black Clock-Hand Eyebrows (between/above eyes) */}
          <group position={[0, isStern ? 0.145 : 0.165, 0.138]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.029, 0.029, 0.028, 20]} />
              <meshStandardMaterial color="#ffb703" metalness={0.86} roughness={0.22} />
            </mesh>
            <group ref={hourHandRef} scale={[0.92, 0.72, 1]}>
              <mesh geometry={arrowGeo} position={[0, 0, -0.002]}>
                <meshStandardMaterial color="#2b1d16" roughness={0.4} />
              </mesh>
            </group>
            <group ref={minHandRef} scale={[0.84, 0.98, 1]}>
              <mesh geometry={arrowGeo} position={[0, 0, 0.005]}>
                <meshStandardMaterial color="#2b1d16" roughness={0.4} />
              </mesh>
            </group>
          </group>

          {/* Outfit / Category Prop: Tiny Reading Glasses */}
          {prop === 'glasses' && (
            <group position={[0, 0.11, 0.166]}>
              {([-0.17, 0.17] as const).map((gx) => (
                <group key={gx} position={[gx, 0, 0]}>
                  <mesh>
                    <torusGeometry args={[0.118, 0.011, 10, 28]} />
                    <meshStandardMaterial color="#d4a64e" metalness={0.86} roughness={0.22} />
                  </mesh>
                  <mesh>
                    <circleGeometry args={[0.108, 24]} />
                    <meshPhysicalMaterial
                      color="#ffe5b4"
                      transparent
                      opacity={0.24}
                      roughness={0.08}
                      transmission={0.6}
                    />
                  </mesh>
                </group>
              ))}
              {/* Nose bridge & temples */}
              <mesh position={[0, 0.02, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.009, 0.009, 0.12, 8]} />
                <meshStandardMaterial color="#d4a64e" metalness={0.86} roughness={0.22} />
              </mesh>
            </group>
          )}

          {/* Outfit / Category Prop: Retro TVA Brass Headphones */}
          {prop === 'headphones' && (
            <group position={[0, 0.03, 0]}>
              <mesh rotation={[0, 0, -0.05]}>
                <torusGeometry args={[0.69, 0.026, 12, 44, Math.PI * 1.1]} />
                <meshStandardMaterial color="#2b1d16" roughness={0.45} metalness={0.35} />
              </mesh>
              {([-1, 1] as const).map((dir) => (
                <group key={dir} position={[dir * 0.68, 0.02, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <mesh>
                    <cylinderGeometry args={[0.135, 0.135, 0.09, 20]} />
                    <meshStandardMaterial color="#d4a64e" metalness={0.82} roughness={0.25} />
                  </mesh>
                  <mesh position={[0, dir * 0.045, 0]}>
                    <cylinderGeometry args={[0.11, 0.11, 0.04, 20]} />
                    <meshStandardMaterial color="#2b1d16" roughness={0.65} />
                  </mesh>
                </group>
              ))}
            </group>
          )}

          {/* Pie-Cut Cartoon Eyes (upper-right wedge missing on BOTH pupils) + 3 Curved Eyelashes */}
          {([-1, 1] as const).map((dir) => (
            <group key={dir} position={[dir * 0.17, 0.115, 0.106]} rotation={[0, 0, dir * -0.05]}>
              <mesh scale={[0.98, 1.34, 0.36]}>
                <sphereGeometry args={[0.102, 20, 16]} />
                <meshStandardMaterial color="#ffffff" roughness={0.22} />
              </mesh>
              <mesh position={[0, 0, -0.008]} scale={[1.08, 1.44, 0.3]}>
                <sphereGeometry args={[0.102, 20, 16]} />
                <meshStandardMaterial color="#2b1d16" roughness={0.65} />
              </mesh>
              {/* Three curved black eyelashes extending from top-outer edge */}
              {lashCurveGeos.map((geo, lashIdx) => (
                <mesh
                  key={lashIdx}
                  geometry={geo}
                  position={[dir * (0.048 + lashIdx * 0.018), 0.11 - lashIdx * 0.025, 0.015]}
                  scale={[dir, 1, 1]}
                >
                  <meshStandardMaterial color="#2b1d16" roughness={0.55} />
                </mesh>
              ))}
              {/* Black Pie-Cut Pupil (triangular wedge cleanly omitted at upper-right) */}
              <group ref={dir === -1 ? lPupilRef : rPupilRef} position={[0, 0, 0.044]}>
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.052, 0.052, 0.018, 24, 1, false, 2.75, Math.PI * 1.66]} />
                  <meshStandardMaterial color="#2b1d16" roughness={0.2} />
                </mesh>
              </group>
              <mesh ref={dir === -1 ? lLidRef : rLidRef} position={[0, 0.042, 0.048]} scale={[1.02, 0.06, 0.4]}>
                <sphereGeometry args={[0.1, 16, 12]} />
                <meshStandardMaterial color="#ff6b00" roughness={0.4} />
              </mesh>
            </group>
          ))}

          {/* Wide Cheerful Cartoon Smile (#2B1D16 outline) with White Teeth & Visible Red Tongue */}
          {isStern ? (
            <mesh position={[0, -0.175, 0.114]}>
              <boxGeometry args={[0.26, 0.028, 0.018]} />
              <meshStandardMaterial color="#2b1d16" roughness={0.5} />
            </mesh>
          ) : (
            <mesh position={[0, -0.1, 0.114]} rotation={[0, 0, Math.PI * 1.1]}>
              <torusGeometry args={[0.185, 0.017, 12, 28, Math.PI * 0.8]} />
              <meshStandardMaterial color="#2b1d16" roughness={0.45} />
            </mesh>
          )}

          {/* Open Smile Pocket with Gleaming White Upper Teeth & Visible Red Tongue */}
          <group ref={mouthOpenRef} position={[0, -0.182, 0.11]}>
            <mesh scale={[1.48, 0.96, 0.34]}>
              <sphereGeometry args={[0.09, 16, 14]} />
              <meshStandardMaterial color="#2b1d16" roughness={0.7} />
            </mesh>
            {/* White upper teeth */}
            <mesh position={[0, 0.042, 0.024]}>
              <boxGeometry args={[0.165, 0.032, 0.02]} />
              <meshStandardMaterial color="#ffffff" roughness={0.22} />
            </mesh>
            {/* Red cartoon tongue */}
            <mesh position={[0, -0.045, 0.026]} scale={[1.15, 0.72, 0.6]}>
              <sphereGeometry args={[0.052, 14, 12]} />
              <meshStandardMaterial color="#d62828" roughness={0.42} />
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

          {/* Left Rubber-Hose Arm Curved Resting Hand on Hip (directly attached to casing left side) */}
          <group ref={lArmRef} position={[-0.6, -0.06, 0]}>
            <mesh geometry={leftHipArmGeo} castShadow material={limbMat} />
            <group position={[0.06, -0.34, 0.11]} rotation={[0, 0.25, 1.35]}>
              <CartoonGlove style={target.lHand} side="left" gloveMaterial={gloveMat} />
            </group>
          </group>

          {/* Right Rubber-Hose Arm Waving Cheerfully at User (directly attached to casing right side) */}
          <group ref={rArmRef} position={[0.6, -0.06, 0]}>
            <mesh geometry={rightWaveArmGeo} castShadow material={limbMat} />
            <group position={[0.28, 0.56, 0.15]} rotation={[0, 0, -0.22]}>
              <CartoonGlove
                style={prop === 'mug' || prop === 'paintbrush' ? 'grip' : target.rHand}
                side="right"
                showStamp={target.showStamp}
                gloveMaterial={gloveMat}
              />

              {/* Held Prop: Warm Steaming Coffee Mug */}
              {prop === 'mug' && (
                <group position={[0.04, 0.09, 0.09]} rotation={[0.15, 0.25, -0.18]}>
                  <mesh castShadow>
                    <cylinderGeometry args={[0.115, 0.1, 0.21, 22]} />
                    <meshStandardMaterial color="#ffe5b4" roughness={0.35} />
                  </mesh>
                  <mesh position={[0, 0.095, 0]} rotation={[Math.PI / 2, 0, 0]}>
                    <torusGeometry args={[0.112, 0.012, 8, 24]} />
                    <meshStandardMaterial color="#ffb703" metalness={0.78} roughness={0.25} />
                  </mesh>
                  <mesh position={[0.115, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
                    <torusGeometry args={[0.055, 0.016, 8, 18, Math.PI]} />
                    <meshStandardMaterial color="#ffe5b4" roughness={0.38} />
                  </mesh>
                  <mesh position={[0, 0.088, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                    <circleGeometry args={[0.098, 18]} />
                    <meshStandardMaterial color="#2b1d16" roughness={0.25} />
                  </mesh>
                  {/* Warm rising steam puffs */}
                  {([-0.03, 0.03] as const).map((sx, idx) => (
                    <mesh key={idx} position={[sx, 0.2 + idx * 0.06, 0]}>
                      <sphereGeometry args={[0.03, 10, 10]} />
                      <meshBasicMaterial color="#ffe5b4" transparent opacity={0.42} />
                    </mesh>
                  ))}
                </group>
              )}

              {/* Held Prop: Artist Paintbrush */}
              {prop === 'paintbrush' && (
                <group position={[0.02, 0.1, 0.08]} rotation={[0.12, 0.18, -0.35]}>
                  <mesh>
                    <cylinderGeometry args={[0.018, 0.012, 0.44, 12]} />
                    <meshStandardMaterial color="#b87333" roughness={0.48} />
                  </mesh>
                  <mesh position={[0, 0.23, 0]}>
                    <cylinderGeometry args={[0.022, 0.02, 0.07, 12]} />
                    <meshStandardMaterial color="#d4a64e" metalness={0.88} roughness={0.2} />
                  </mesh>
                  <mesh position={[0, 0.3, 0]}>
                    <coneGeometry args={[0.032, 0.11, 14]} />
                    <meshStandardMaterial color="#ff6b00" emissive="#ff9e00" emissiveIntensity={0.45} roughness={0.45} />
                  </mesh>
                </group>
              )}
            </group>
          </group>
        </group>

        {/* Smooth Noodle Rubber-Hose Legs & Chunky Retro Rounded Orange-Brown Heeled Shoes (#D95D00) */}
        {([-1, 1] as const).map((dir) => (
          <group key={dir} ref={dir === -1 ? lLegRef : rLegRef} position={[dir * 0.21, 0.62, 0]}>
            <mesh geometry={legGeo} castShadow material={limbMat} />
            <group position={[0, -0.56, 0.05]}>
              {/* Cream ankle cuff */}
              <mesh position={[0, 0.032, -0.025]}>
                <cylinderGeometry args={[0.052, 0.058, 0.035, 16]} />
                <meshStandardMaterial color="#ffe5b4" roughness={0.45} />
              </mesh>
              {/* Chunky retro rounded #D95D00 orange-brown shoe */}
              <mesh castShadow scale={[1.02, 0.82, 1.62]} material={shoeMat}>
                <sphereGeometry args={[0.095, 18, 14]} />
              </mesh>
              {/* Dark espresso sole + chunky heel block */}
              <mesh position={[0, -0.056, 0.005]} scale={[1.05, 0.28, 1.66]}>
                <cylinderGeometry args={[0.092, 0.096, 0.08, 18]} />
                <meshStandardMaterial color="#2b1d16" roughness={0.75} />
              </mesh>
              <mesh position={[0, -0.075, -0.092]}>
                <boxGeometry args={[0.092, 0.068, 0.09]} />
                <meshStandardMaterial color="#2b1d16" roughness={0.72} />
              </mesh>
            </group>
          </group>
        ))}
      </group>
    </group>
  );
}
