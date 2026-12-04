import * as THREE from 'three';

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
  canvas.width = 512;
  canvas.height = 256;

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
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#ff7b00');
    grad.addColorStop(0.5, '#ffbe2e');
    grad.addColorStop(1, '#ff6a00');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Solar granulation cells
    for (let i = 0; i < 420; i += 1) {
      const x = rand() * w;
      const y = rand() * h;
      const r = 3 + rand() * 14;
      ctx.fillStyle =
        rand() > 0.45 ? 'rgba(255, 244, 180, 0.28)' : 'rgba(220, 68, 5, 0.25)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    // Active sunspot groups near solar mid-latitudes
    for (let i = 0; i < 8; i += 1) {
      const sx = rand() * w;
      const sy = h * (0.3 + rand() * 0.4);
      ctx.fillStyle = 'rgba(255, 250, 210, 0.55)';
      ctx.beginPath();
      ctx.arc(sx, sy, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(65, 18, 0, 0.85)';
      ctx.beginPath();
      ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (bodyId === 'earth') {
    const ocean = ctx.createLinearGradient(0, 0, 0, h);
    ocean.addColorStop(0, '#1e3a8a');
    ocean.addColorStop(0.5, '#1d4ed8');
    ocean.addColorStop(1, '#172554');
    ctx.fillStyle = ocean;
    ctx.fillRect(0, 0, w, h);

    // Continents
    const continents = [
      [110, 88, 58, 42],
      [155, 155, 36, 54],
      [265, 82, 50, 34],
      [275, 138, 44, 48],
      [355, 86, 72, 44],
      [415, 172, 34, 24],
    ];
    continents.forEach(([cx, cy, rx, ry]) => {
      for (let blob = 0; blob < 18; blob += 1) {
        const bx = cx + (rand() - 0.5) * rx;
        const by = cy + (rand() - 0.5) * ry;
        const br = 10 + rand() * 22;
        ctx.fillStyle = rand() > 0.3 ? '#16a34a' : '#ca8a04';
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Polar ice caps
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, w, 16);
    ctx.fillRect(0, h - 18, w, 18);

    // Swirling clouds
    ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
    for (let i = 0; i < 65; i += 1) {
      ctx.beginPath();
      ctx.ellipse(
        rand() * w,
        20 + rand() * (h - 40),
        18 + rand() * 38,
        3 + rand() * 6,
        (rand() - 0.5) * 0.4,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
    return;
  }

  if (bodyId === 'mars') {
    ctx.fillStyle = '#c2410c';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 140; i += 1) {
      ctx.fillStyle =
        rand() > 0.5 ? 'rgba(251, 146, 60, 0.32)' : 'rgba(124, 45, 18, 0.38)';
      ctx.beginPath();
      ctx.arc(rand() * w, rand() * h, 6 + rand() * 26, 0, Math.PI * 2);
      ctx.fill();
    }
    // Valles Marineris canyon scar
    ctx.strokeStyle = 'rgba(67, 20, 7, 0.7)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(w * 0.35, h * 0.52);
    ctx.bezierCurveTo(w * 0.45, h * 0.49, w * 0.56, h * 0.55, w * 0.66, h * 0.51);
    ctx.stroke();
    // Polar caps
    ctx.fillStyle = 'rgba(255, 250, 245, 0.9)';
    ctx.fillRect(0, 0, w, 11);
    ctx.fillRect(0, h - 11, w, 11);
    return;
  }

  if (bodyId === 'jupiter') {
    const bands = [
      '#78350f',
      '#fde68a',
      '#b45309',
      '#fef3c7',
      '#9a3412',
      '#fcd34d',
      '#c2410c',
      '#fef3c7',
      '#92400e',
      '#d97706',
      '#78350f',
    ];
    const bh = h / bands.length;
    bands.forEach((color, idx) => {
      ctx.fillStyle = color;
      ctx.fillRect(0, idx * bh, w, bh + 1);
    });
    // Turbulent eddies
    for (let i = 0; i < 90; i += 1) {
      ctx.fillStyle =
        rand() > 0.5 ? 'rgba(255,255,255,0.18)' : 'rgba(120,53,15,0.22)';
      ctx.beginPath();
      ctx.ellipse(rand() * w, rand() * h, 24 + rand() * 45, 3 + rand() * 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Great Red Spot
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.ellipse(w * 0.62, h * 0.63, 30, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fca5a5';
    ctx.lineWidth = 3;
    ctx.stroke();
    return;
  }

  if (bodyId === 'saturn') {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#a16207');
    grad.addColorStop(0.25, '#fde047');
    grad.addColorStop(0.5, '#fef9c3');
    grad.addColorStop(0.75, '#eab308');
    grad.addColorStop(1, '#854d0e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 6) {
      ctx.fillStyle =
        y % 12 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(113,63,18,0.12)';
      ctx.fillRect(0, y, w, 3);
    }
    return;
  }

  if (bodyId === 'uranus' || bodyId === 'neptune') {
    const isUranus = bodyId === 'uranus';
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, isUranus ? '#0ea5e9' : '#1e3a8a');
    grad.addColorStop(0.5, isUranus ? '#7dd3fc' : '#2563eb');
    grad.addColorStop(1, isUranus ? '#0284c7' : '#172554');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 45; i += 1) {
      ctx.fillStyle = 'rgba(224, 242, 254, 0.2)';
      ctx.beginPath();
      ctx.ellipse(rand() * w, rand() * h, 35 + rand() * 50, 2 + rand() * 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!isUranus) {
      // Great Dark Spot analog
      ctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
      ctx.beginPath();
      ctx.ellipse(w * 0.4, h * 0.58, 22, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (bodyId === 'venus') {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#ca8a04');
    grad.addColorStop(0.5, '#fef08a');
    grad.addColorStop(1, '#a16207');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i += 1) {
      ctx.fillStyle = 'rgba(202, 138, 4, 0.22)';
      ctx.beginPath();
      ctx.ellipse(rand() * w, rand() * h, 40 + rand() * 60, 5 + rand() * 8, 0.12, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (bodyId === 'pluto') {
    ctx.fillStyle = '#a8a29e';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 80; i += 1) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(127, 29, 29, 0.35)' : 'rgba(231, 229, 228, 0.35)';
      ctx.beginPath();
      ctx.arc(rand() * w, rand() * h, 8 + rand() * 20, 0, Math.PI * 2);
      ctx.fill();
    }
    // Bright Tombaugh Regio heart feature
    ctx.fillStyle = '#fafaf9';
    ctx.beginPath();
    ctx.arc(w * 0.48, h * 0.52, 26, 0, Math.PI * 2);
    ctx.arc(w * 0.56, h * 0.52, 24, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  // Mercury / Comet / cratered rocky worlds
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
