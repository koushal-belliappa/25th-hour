/**
 * Detects whether WebGL is supported and enabled so we can show
 * the 3D Miss Minutes scene or fall back cleanly to our illustrated SVG rig.
 */
export function isWebGLAvailable(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl');
    return Boolean(gl && typeof WebGLRenderingContext !== 'undefined');
  } catch {
    return false;
  }
}

/**
 * Caps pixel ratio slightly lower on coarse touch devices (Android/iOS)
 * to preserve battery life, thermals, and smooth 60 FPS WebGL performance.
 */
export function getPreferredCanvasDpr(): [number, number] {
  if (typeof window === 'undefined') return [1, 1.5];
  const isCoarseOrNarrow =
    window.matchMedia?.('(pointer: coarse)').matches ||
    window.innerWidth <= 899;
  return isCoarseOrNarrow ? [1, 1.25] : [1, 1.5];
}
