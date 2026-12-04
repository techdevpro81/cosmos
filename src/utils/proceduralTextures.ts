import * as THREE from 'three';
import { EARTH_LAKE_RINGS, EARTH_LAND_RINGS } from '../data/earthLand';
import {
  paintComet,
  paintJupiter,
  paintMars,
  paintMercury,
  paintNeptune,
  paintPluto,
  paintSaturn,
  paintSun,
  paintUranus,
  paintVenus,
} from './planetPainters';

const bodyTextureCache = new Map<string, THREE.CanvasTexture>();
const ringTextureCache = new Map<string, THREE.CanvasTexture>();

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

export function getProceduralBodyTexture(bodyId: string): THREE.CanvasTexture {
  const cached = bodyTextureCache.get(bodyId);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  // Detailed surfaces (real coastlines, banding, granulation) get 4x the texels
  const hiRes = new Set([
    'earth',
    'mars',
    'mercury',
    'jupiter',
    'saturn',
    'pluto',
    'sun',
  ]);
  const detailed = hiRes.has(bodyId);
  canvas.width = detailed ? 1024 : 512;
  canvas.height = detailed ? 512 : 256;

  if (!isJsdomEnv()) {
    const ctx = canvas.getContext('2d');
    if (ctx) {
      paintBodySurface(ctx, bodyId, canvas.width, canvas.height);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.needsUpdate = true;

  bodyTextureCache.set(bodyId, texture);
  return texture;
}

export function getProceduralRingTexture(bodyId: string): THREE.CanvasTexture {
  const cached = ringTextureCache.get(bodyId);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;

  if (!isJsdomEnv()) {
    const ctx = canvas.getContext('2d');
    if (ctx) {
      paintPlanarRings(ctx, bodyId, 512);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;

  ringTextureCache.set(bodyId, texture);
  return texture;
}

function paintBodySurface(
  ctx: CanvasRenderingContext2D,
  bodyId: string,
  w: number,
  h: number,
): void {
  const rand = seededRand(
    bodyId.split('').reduce((acc, ch) => acc * 33 + ch.charCodeAt(0), 7),
  );

  if (bodyId === 'sun') {
    paintSun(ctx, w, h);
    return;
  }

  if (bodyId === 'earth') {
    // Equirectangular projection of real Natural Earth coastlines
    const projectX = (lon: number) => ((lon + 180) / 360) * w;
    const projectY = (lat: number) => ((90 - lat) / 180) * h;

    const buildPath = (rings: number[][]) => {
      const path = new Path2D();
      for (const ring of rings) {
        for (let i = 0; i < ring.length; i += 2) {
          const x = projectX(ring[i]);
          const y = projectY(ring[i + 1]);
          if (i === 0) path.moveTo(x, y);
          else path.lineTo(x, y);
        }
        path.closePath();
      }
      return path;
    };

    // Ocean: darker toward the poles
    const ocean = ctx.createLinearGradient(0, 0, 0, h);
    ocean.addColorStop(0, '#0f2f57');
    ocean.addColorStop(0.5, '#1b4f96');
    ocean.addColorStop(1, '#0f2f57');
    ctx.fillStyle = ocean;
    ctx.fillRect(0, 0, w, h);

    // Land, tinted by latitude: ice → tundra → boreal → temperate → desert → tropics
    const biome = ctx.createLinearGradient(0, 0, 0, h);
    biome.addColorStop(0.0, '#eef4f8');
    biome.addColorStop(0.1, '#b9c4bd');
    biome.addColorStop(0.2, '#4b6b3a');
    biome.addColorStop(0.3, '#5d7d42');
    biome.addColorStop(0.36, '#c9ae6a');
    biome.addColorStop(0.45, '#3f6b33');
    biome.addColorStop(0.55, '#3f6b33');
    biome.addColorStop(0.64, '#b9a165');
    biome.addColorStop(0.7, '#5d7d42');
    biome.addColorStop(0.8, '#4b6b3a');
    biome.addColorStop(0.9, '#b9c4bd');
    biome.addColorStop(1.0, '#eef4f8');

    ctx.fillStyle = biome;
    ctx.fill(buildPath(EARTH_LAND_RINGS));

    // Inland seas (Caspian, Great Lakes basins) back to water
    if (EARTH_LAKE_RINGS.length > 0) {
      ctx.fillStyle = '#1b4f96';
      ctx.fill(buildPath(EARTH_LAKE_RINGS));
    }

    // Sea ice / permanent caps, faded in over a few degrees of latitude
    const northIce = ctx.createLinearGradient(0, 0, 0, projectY(66));
    northIce.addColorStop(0, 'rgba(246,250,253,0.98)');
    northIce.addColorStop(1, 'rgba(246,250,253,0)');
    ctx.fillStyle = northIce;
    ctx.fillRect(0, 0, w, projectY(66));

    const southIce = ctx.createLinearGradient(0, projectY(-58), 0, h);
    southIce.addColorStop(0, 'rgba(246,250,253,0)');
    southIce.addColorStop(1, 'rgba(246,250,253,0.98)');
    ctx.fillStyle = southIce;
    ctx.fillRect(0, projectY(-58), w, h - projectY(-58));

    // A light cloud veil, kept faint so the geography stays readable
    ctx.fillStyle = 'rgba(255, 255, 255, 0.10)';
    for (let i = 0; i < 46; i += 1) {
      ctx.beginPath();
      ctx.ellipse(
        rand() * w,
        h * 0.1 + rand() * h * 0.8,
        26 + rand() * 62,
        4 + rand() * 10,
        (rand() - 0.5) * 0.25,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
    return;
  }

  if (bodyId === 'mars') {
    paintMars(ctx, w, h);
    return;
  }

  if (bodyId === 'jupiter') {
    paintJupiter(ctx, w, h);
    return;
  }

  if (bodyId === 'saturn') {
    paintSaturn(ctx, w, h);
    return;
  }

  if (bodyId === 'uranus') {
    paintUranus(ctx, w, h);
    return;
  }

  if (bodyId === 'neptune') {
    paintNeptune(ctx, w, h);
    return;
  }

  if (bodyId === 'venus') {
    paintVenus(ctx, w, h);
    return;
  }

  if (bodyId === 'pluto') {
    paintPluto(ctx, w, h);
    return;
  }

  if (bodyId === 'mercury') {
    paintMercury(ctx, w, h);
    return;
  }

  if (bodyId === 'comet') {
    paintComet(ctx, w, h);
    return;
  }

  // Comet nucleus / unknown cratered worlds
  ctx.fillStyle = bodyId === 'comet' ? '#334155' : '#9ca3af';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 160; i += 1) {
    const cx = rand() * w;
    const cy = rand() * h;
    const cr = 3 + rand() * 14;
    ctx.fillStyle = bodyId === 'comet' ? 'rgba(103, 232, 249, 0.25)' : 'rgba(75, 85, 99, 0.45)';
    ctx.beginPath();
    ctx.arc(cx, cy, cr, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(229, 231, 235, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

function paintPlanarRings(
  ctx: CanvasRenderingContext2D,
  bodyId: string,
  size: number,
): void {
  const half = size / 2;
  ctx.clearRect(0, 0, size, size);

  const isSaturn = bodyId === 'saturn';
  for (let r = Math.floor(half * 0.42); r < half * 0.98; r += 1) {
    const norm = (r - half * 0.42) / (half * 0.56);
    // Cassini division gap around norm ~ 0.65..0.71 for Saturn
    if (isSaturn && norm > 0.64 && norm < 0.71) {
      continue;
    }
    const alpha = isSaturn
      ? 0.25 + 0.55 * Math.abs(Math.sin(norm * Math.PI * 9))
      : 0.08 + 0.16 * Math.abs(Math.sin(norm * Math.PI * 6));
    ctx.strokeStyle = isSaturn
      ? `rgba(253, 230, 138, ${alpha.toFixed(3)})`
      : `rgba(186, 230, 253, ${alpha.toFixed(3)})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(half, half, r, 0, Math.PI * 2);
    ctx.stroke();
  }
}
