import * as THREE from 'three';

/**
 * Attaches lightweight GPU-accelerated Loki-style TVA hologram effects
 * (amber Fresnel rim-glow #FF9E00 + faint horizontal scanlines) to any
 * standard material without duplicating geometry or shaders across meshes.
 */
export function attachHologramScanlineEffect(
  material: THREE.MeshStandardMaterial,
  timeUniform: { value: number },
  rimIntensity = 0.72
): void {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uHoloTime = timeUniform;
    shader.uniforms.uRimIntensity = { value: rimIntensity };

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vHoloWorldPos;
        varying vec3 vHoloViewNormal;`
      )
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
        vHoloWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
        vHoloViewNormal = normalize(normalMatrix * objectNormal);`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uHoloTime;
        uniform float uRimIntensity;
        varying vec3 vHoloWorldPos;
        varying vec3 vHoloViewNormal;`
      )
      .replace(
        '#include <dithering_fragment>',
        `
        vec3 holoViewDir = normalize(vViewPosition);
        float fresnel = pow(1.0 - abs(dot(normalize(vHoloViewNormal), holoViewDir)), 2.3);
        float scan = 0.86 + 0.14 * sin(vHoloWorldPos.y * 74.0 + uHoloTime * 4.2);
        vec3 amberRim = vec3(1.0, 0.62, 0.0) * fresnel * uRimIntensity;
        gl_FragColor.rgb += amberRim;
        gl_FragColor.a *= scan;
        #include <dithering_fragment>`
      );
  };
  material.customProgramCacheKey = () => `tva-holo-scanline-${rimIntensity.toFixed(2)}`;
}

/**
 * Creates a standalone ShaderMaterial for volumetric hologram aura / light cone shells.
 */
export function createHoloFresnelShellMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color('#ff9e00') },
    },
    vertexShader: `
      varying vec3 vNormalDir;
      varying vec3 vViewPos;
      varying vec3 vWorldY;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldY = worldPos.xyz;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        vNormalDir = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uColor;
      varying vec3 vNormalDir;
      varying vec3 vViewPos;
      varying vec3 vWorldY;
      void main() {
        vec3 n = normalize(vNormalDir);
        vec3 v = normalize(vViewPos);
        float fresnel = pow(1.0 - abs(dot(n, v)), 2.6);
        float scanline = 0.68 + 0.32 * sin(vWorldY.y * 82.0 - uTime * 5.0);
        float alpha = clamp(fresnel * 0.55 * scanline, 0.0, 0.65);
        gl_FragColor = vec4(uColor * (0.9 + fresnel * 0.7), alpha);
      }
    `,
  });
}
