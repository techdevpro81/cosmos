import * as THREE from 'three';

const shellTextureCache = new Map<string, THREE.CanvasTexture>();
const sliceTextureCache = new Map<string, THREE.CanvasTexture>();

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function isJsdomEnv(): boolean {
  return typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent);
}

/**
 * Mottled, white-lit grain used on the curved layer shells. Multiplied by the
 * layer colour in the material so one texture serves every body.
 */
export function getInteriorShellTexture(): THREE.CanvasTexture {
  const key = 'shell';
  const cached = shellTextureCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;

  if (!isJsdomEnv()) {
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const rand = seededRand(48151623);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, 512, 256);

      // Broad temperature mottling
      for (let i = 0; i < 260; i += 1) {
        const x = rand() * 512;
        const y = rand() * 256;
        const r = 18 + rand() * 62;
        const shade = 205 + Math.floor(rand() * 50);
        const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
        grad.addColorStop(0, `rgba(${shade},${shade},${shade},0.5)`);
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Fine mineral speckle
      for (let i = 0; i < 5200; i += 1) {
        const shade = 180 + Math.floor(rand() * 75);
        ctx.fillStyle = `rgba(${shade},${shade},${shade},0.35)`;
        ctx.fillRect(rand() * 512, rand() * 256, 1.4, 1.4);
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.needsUpdate = true;
  shellTextureCache.set(key, texture);
  return texture;
}

/**
 * Radial shading + grain for the flat cut faces. Darkens toward the outer rim so
 * adjacent layers separate visually without needing outline geometry.
 */
export function getInteriorSliceTexture(): THREE.CanvasTexture {
  const key = 'slice';
  const cached = sliceTextureCache.get(key);
  if (cached) return cached;

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;

  if (!isJsdomEnv()) {
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const rand = seededRand(90210);
      const half = size / 2;

      const radial = ctx.createRadialGradient(half, half, 0, half, half, half);
      radial.addColorStop(0, '#ffffff');
      radial.addColorStop(0.55, '#e2e2e2');
      radial.addColorStop(1, '#9a9a9a');
      ctx.fillStyle = radial;
      ctx.fillRect(0, 0, size, size);

      // Faint broken strata — irregular arcs rather than perfect contour rings
      for (let i = 0; i < 55; i += 1) {
        const r = rand() * half;
        const start = rand() * Math.PI * 2;
        const sweep = 0.35 + rand() * 1.9;
        ctx.strokeStyle = `rgba(0,0,0,${(0.01 + rand() * 0.028).toFixed(3)})`;
        ctx.lineWidth = 1 + rand() * 3;
        ctx.beginPath();
        ctx.arc(half, half, r, start, start + sweep);
        ctx.stroke();
      }

      // Grain
      for (let i = 0; i < 6000; i += 1) {
        const shade = 150 + Math.floor(rand() * 105);
        ctx.fillStyle = `rgba(${shade},${shade},${shade},0.28)`;
        ctx.fillRect(rand() * size, rand() * size, 1.6, 1.6);
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  sliceTextureCache.set(key, texture);
  return texture;
}
