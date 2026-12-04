import {
  JUPITER_BANDS,
  JUPITER_GRS,
  MARS_CANYON,
  MARS_FEATURES,
  MERCURY_FEATURES,
  NEPTUNE_BANDS,
  NEPTUNE_DARK_SPOT,
  PLUTO_FEATURES,
  SATURN_BANDS,
  SUN_ACTIVITY,
  URANUS_BANDS,
  type CloudBand,
  type SurfaceFeature,
} from '../data/planetaryFeatures';

type Ctx = CanvasRenderingContext2D;

export function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const toX = (lon: number, w: number) => ((lon % 360) + 360) % 360 / 360 * w;
const toY = (lat: number, h: number) => ((90 - lat) / 180) * h;

/** Draws an ellipse, repeating it across the seam so features wrap correctly. */
function ellipseWrapped(
  lon: number,
  lat: number,
  rxDeg: number,
  ryDeg: number,
  w: number,
  h: number,
  paint: (x: number, y: number, rx: number, ry: number) => void,
) {
  const x = toX(lon, w);
  const y = toY(lat, h);
  const rx = (rxDeg / 360) * w;
  const ry = (ryDeg / 180) * h;
  for (const dx of [-w, 0, w]) {
    if (x + dx + rx < 0 || x + dx - rx > w) continue;
    paint(x + dx, y, rx, ry);
  }
}

function softEllipse(
  ctx: Ctx,
  x: number,
  y: number,
  rx: number,
  ry: number,
  color: string,
  alpha = 1,
) {
  const c = color.replace('#', '');
  const r = parseInt(c.slice(0, 2), 16);
  const g = parseInt(c.slice(2, 4), 16);
  const b = parseInt(c.slice(4, 6), 16);
  const radius = Math.max(rx, 1e-6);

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, Math.max(ry / radius, 1e-6));
  // The gradient must be created *after* the transform, otherwise its centre
  // stays in untransformed space and the fill lands off-centre.
  const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
  grad.addColorStop(0, `rgba(${r},${g},${b},${alpha})`);
  grad.addColorStop(0.72, `rgba(${r},${g},${b},${alpha * 0.82})`);
  grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.restore();
}

function crater(ctx: Ctx, f: SurfaceFeature, w: number, h: number) {
  ellipseWrapped(f.lon, f.lat, f.rx, f.ry, w, h, (x, y, rx, ry) => {
    // Ejecta blanket
    softEllipse(ctx, x, y, rx * 1.35, ry * 1.35, '#b9b5af', 0.35);
    // Rim
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, ry / Math.max(rx, 1e-6));
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(232,229,224,0.55)';
    ctx.lineWidth = Math.max(1.2, rx * 0.12);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, rx * 0.92, 0, Math.PI * 2);
    ctx.fillStyle = f.color;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-rx * 0.12, -ry * 0.18, rx * 0.62, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(60,58,56,0.28)';
    ctx.fill();
    ctx.restore();
  });
}

function volcanic(ctx: Ctx, f: SurfaceFeature, w: number, h: number) {
  ellipseWrapped(f.lon, f.lat, f.rx, f.ry, w, h, (x, y, rx, ry) => {
    softEllipse(ctx, x, y, rx * 1.5, ry * 1.5, '#c98a5c', 0.4);
    softEllipse(ctx, x, y, rx, ry, f.color, 0.95);
    // Summit caldera
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, ry / Math.max(rx, 1e-6));
    ctx.beginPath();
    ctx.arc(0, 0, rx * 0.26, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(58,30,18,0.6)';
    ctx.fill();
    ctx.restore();
  });
}

function genericFeature(ctx: Ctx, f: SurfaceFeature, w: number, h: number) {
  const alpha = f.kind === 'dark' ? 0.82 : f.kind === 'ice' ? 0.94 : 0.6;
  ellipseWrapped(f.lon, f.lat, f.rx, f.ry, w, h, (x, y, rx, ry) => {
    softEllipse(ctx, x, y, rx, ry, f.color, alpha);
  });
}

function paintFeatures(
  ctx: Ctx,
  features: SurfaceFeature[],
  w: number,
  h: number,
) {
  for (const f of features) {
    if (f.kind === 'crater' || f.kind === 'basin') crater(ctx, f, w, h);
    else if (f.kind === 'volcano') volcanic(ctx, f, w, h);
    else genericFeature(ctx, f, w, h);
  }
}

function polarCaps(
  ctx: Ctx,
  w: number,
  h: number,
  northLat: number,
  southLat: number,
  color = '#f4f7fa',
) {
  const nc = ctx.createLinearGradient(0, 0, 0, toY(northLat, h));
  nc.addColorStop(0, color);
  nc.addColorStop(1, 'rgba(244,247,250,0)');
  ctx.fillStyle = nc;
  ctx.fillRect(0, 0, w, toY(northLat, h));

  const sc = ctx.createLinearGradient(0, toY(southLat, h), 0, h);
  sc.addColorStop(0, 'rgba(244,247,250,0)');
  sc.addColorStop(1, color);
  ctx.fillStyle = sc;
  ctx.fillRect(0, toY(southLat, h), w, h - toY(southLat, h));
}

/* ------------------------------------------------------------------ Mars */

export function paintMars(ctx: Ctx, w: number, h: number): void {
  const rand = seededRand(424242);

  const base = ctx.createLinearGradient(0, 0, 0, h);
  base.addColorStop(0, '#b26a44');
  base.addColorStop(0.35, '#c1754a');
  base.addColorStop(0.6, '#b86b42');
  base.addColorStop(1, '#a85f3c');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);

  // Global dust mottling
  for (let i = 0; i < 220; i += 1) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 20 + rand() * 90;
    const light = rand() > 0.5;
    softEllipse(
      ctx,
      x,
      y,
      r,
      r * 0.7,
      light ? '#d29a6c' : '#8f5230',
      0.16,
    );
  }

  paintFeatures(ctx, MARS_FEATURES, w, h);

  // Valles Marineris: real east–west path along the equator
  ctx.strokeStyle = MARS_CANYON.color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(2, (MARS_CANYON.width / 360) * w);
  ctx.beginPath();
  MARS_CANYON.points.forEach(([lon, lat], i) => {
    const x = toX(lon, w);
    const y = toY(lat, h);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();

  polarCaps(ctx, w, h, 80, -78);
}

/* --------------------------------------------------------------- Mercury */

export function paintMercury(ctx: Ctx, w: number, h: number): void {
  const rand = seededRand(773311);

  ctx.fillStyle = '#8f8b85';
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 240; i += 1) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 12 + rand() * 70;
    softEllipse(ctx, x, y, r, r * 0.85, rand() > 0.5 ? '#9d9993' : '#7b7771', 0.2);
  }

  // Impact basin and large craters at their real coordinates
  paintFeatures(ctx, MERCURY_FEATURES, w, h);

  // Background crater population (small, uncatalogued)
  for (let i = 0; i < 320; i += 1) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 1.5 + rand() * 7;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(104,101,96,0.5)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(214,211,206,0.35)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

/* ----------------------------------------------------------------- Venus */

export function paintVenus(ctx: Ctx, w: number, h: number): void {
  const rand = seededRand(131313);

  // Venus is completely cloud-covered: no surface features are visible at all.
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#c9a45a');
  grad.addColorStop(0.3, '#e8cf8d');
  grad.addColorStop(0.5, '#f2e0a8');
  grad.addColorStop(0.7, '#e6cc89');
  grad.addColorStop(1, '#c39c52');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Super-rotating sulfuric-acid haze: long, stretched streaks
  for (let i = 0; i < 90; i += 1) {
    const y = rand() * h;
    const len = 60 + rand() * 220;
    const x = rand() * w;
    softEllipse(ctx, x, y, len, 4 + rand() * 9, '#fdf2c4', 0.14);
  }

  // Polar vortex collars
  for (const pole of [0, h]) {
    const v = ctx.createRadialGradient(w / 2, pole, 0, w / 2, pole, h * 0.22);
    v.addColorStop(0, 'rgba(150,116,58,0.55)');
    v.addColorStop(1, 'rgba(150,116,58,0)');
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, w, h);
  }
}

/* -------------------------------------------------------- Giant planets */

interface GiantOptions {
  feature?: { lat: number; lon: number; rx: number; ry: number; color: string };
  /** Extra storms expressed in band-local colours */
  spotCount?: number;
  hexagon?: boolean;
}

function paintBands(
  ctx: Ctx,
  w: number,
  h: number,
  bands: CloudBand[],
  seed: number,
  options: GiantOptions = {},
) {
  const rand = seededRand(seed);

  for (const band of bands) {
    const y0 = toY(band.lat1, h);
    const y1 = toY(band.lat0, h);
    ctx.fillStyle = band.color;
    ctx.fillRect(0, y0, w, y1 - y0);
  }

  // Turbulent shear along each boundary — real banding is ragged, not striped
  for (const band of bands) {
    const turbulence = band.turbulence ?? 0.2;
    if (turbulence < 0.05) continue;
    const y = toY(band.lat1, h);
    const strokes = Math.round(26 + turbulence * 90);
    for (let i = 0; i < strokes; i += 1) {
      const x = rand() * w;
      const len = 20 + rand() * 130;
      const amp = (rand() - 0.5) * 14 * turbulence;
      ctx.strokeStyle = `rgba(255,255,255,${(0.04 + rand() * 0.09 * turbulence).toFixed(3)})`;
      ctx.lineWidth = 1 + rand() * 3;
      ctx.beginPath();
      ctx.moveTo(x, y + amp);
      ctx.quadraticCurveTo(
        x + len / 2,
        y + amp + (rand() - 0.5) * 16 * turbulence,
        x + len,
        y + (rand() - 0.5) * 10 * turbulence,
      );
      ctx.stroke();
    }
  }

  // Embedded vortices within the belts
  const spots = options.spotCount ?? 14;
  for (let i = 0; i < spots; i += 1) {
    const band = bands[Math.floor(rand() * bands.length)];
    const lat = band.lat0 + (band.lat1 - band.lat0) * (0.25 + rand() * 0.5);
    const lon = rand() * 360;
    const rx = 2 + rand() * 5;
    softEllipse(
      ctx,
      toX(lon, w),
      toY(lat, h),
      (rx / 360) * w,
      (rx * 0.55 / 180) * h,
      '#ffffff',
      0.1,
    );
  }

  if (options.hexagon) {
    // Saturn's north polar hexagon, ~78°N
    const cx = w * 0.5;
    const cy = toY(78, h);
    const r = (14 / 360) * w;
    ctx.strokeStyle = 'rgba(120,104,74,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r * 0.6;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  if (options.feature) {
    const f = options.feature;
    ellipseWrapped(f.lon, f.lat, f.rx, f.ry, w, h, (x, y, rx, ry) => {
      softEllipse(ctx, x, y, rx * 1.15, ry * 1.15, '#f3e9dd', 0.25);
      softEllipse(ctx, x, y, rx, ry, f.color, 0.92);
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(1, ry / Math.max(rx, 1e-6));
      ctx.beginPath();
      ctx.arc(0, 0, rx * 0.55, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.fill();
      ctx.restore();
    });
  }
}

export function paintJupiter(ctx: Ctx, w: number, h: number): void {
  paintBands(ctx, w, h, JUPITER_BANDS, 5150, {
    feature: JUPITER_GRS,
    spotCount: 20,
  });
}

export function paintSaturn(ctx: Ctx, w: number, h: number): void {
  paintBands(ctx, w, h, SATURN_BANDS, 2718, { spotCount: 8, hexagon: true });
}

export function paintUranus(ctx: Ctx, w: number, h: number): void {
  paintBands(ctx, w, h, URANUS_BANDS, 1781, { spotCount: 3 });
}

export function paintNeptune(ctx: Ctx, w: number, h: number): void {
  paintBands(ctx, w, h, NEPTUNE_BANDS, 1846, {
    feature: NEPTUNE_DARK_SPOT,
    spotCount: 6,
  });
}

/* ------------------------------------------------------------------ Pluto */

export function paintPluto(ctx: Ctx, w: number, h: number): void {
  const rand = seededRand(1930);

  ctx.fillStyle = '#a5947f';
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 160; i += 1) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 16 + rand() * 70;
    softEllipse(ctx, x, y, r, r * 0.8, rand() > 0.45 ? '#b9a893' : '#7d6a5c', 0.22);
  }

  paintFeatures(ctx, PLUTO_FEATURES, w, h);

  // Nitrogen-ice convection cells inside Sputnik Planitia (~20 km across)
  for (let i = 0; i < 90; i += 1) {
    const x = toX(178 + (rand() - 0.5) * 40, w);
    const y = toY(22 + (rand() - 0.5) * 26, h);
    ctx.beginPath();
    ctx.arc(x, y, 2 + rand() * 6, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(190,203,214,0.28)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

/* ------------------------------------------------------------------ Comet */

export function paintComet(ctx: Ctx, w: number, h: number): void {
  const rand = seededRand(67);

  // Nucleus: very dark, dust-covered ice — albedo ~0.04, like 67P
  ctx.fillStyle = '#38332d';
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 220; i += 1) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 8 + rand() * 46;
    softEllipse(ctx, x, y, r, r * 0.8, rand() > 0.5 ? '#3b3631' : '#1e1c1a', 0.3);
  }

  // Exposed water-ice patches on the sunlit side
  for (let i = 0; i < 26; i += 1) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 4 + rand() * 16;
    softEllipse(ctx, x, y, r, r * 0.7, '#cfd6d8', 0.22);
  }

  // Sublimating jets from the neck region
  for (let i = 0; i < 16; i += 1) {
    const x = w * (0.3 + rand() * 0.4);
    const y = h * (0.25 + rand() * 0.5);
    ctx.strokeStyle = `rgba(196,225,230,${(0.05 + rand() * 0.1).toFixed(3)})`;
    ctx.lineWidth = 1 + rand() * 2.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (rand() - 0.5) * 40, y + (rand() - 0.5) * 90);
    ctx.stroke();
  }
}

/* -------------------------------------------------------------------- Sun */

export function paintSun(ctx: Ctx, w: number, h: number): void {
  const rand = seededRand(5772);

  const base = ctx.createLinearGradient(0, 0, 0, h);
  base.addColorStop(0, '#ff8b1f');
  base.addColorStop(0.35, '#ffb52e');
  base.addColorStop(0.5, '#ffc848');
  base.addColorStop(0.65, '#ffb32c');
  base.addColorStop(1, '#ff8a1c');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);

  // Granulation: convection cells ~1,000 km across → ~0.8° on the solar disk
  const cells = 1400;
  for (let i = 0; i < cells; i += 1) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 2 + rand() * 9;
    softEllipse(
      ctx,
      x,
      y,
      r,
      r,
      rand() > 0.45 ? '#fff0a8' : '#e8720c',
      0.22,
    );
  }

  // Faculae: bright magnetic regions, biased to the activity belts
  for (let i = 0; i < 140; i += 1) {
    const lat =
      (SUN_ACTIVITY.spotBeltMinLat +
        rand() * (SUN_ACTIVITY.spotBeltMaxLat - SUN_ACTIVITY.spotBeltMinLat)) *
      (rand() > 0.5 ? 1 : -1);
    softEllipse(ctx, rand() * w, toY(lat, h), 10 + rand() * 18, 7 + rand() * 12, '#fffbe0', 0.2);
  }

  // Sunspots: dark umbra inside a lighter penumbra, confined to the spot belts
  for (let i = 0; i < 11; i += 1) {
    const lat =
      (SUN_ACTIVITY.spotBeltMinLat +
        rand() * (SUN_ACTIVITY.spotBeltMaxLat - SUN_ACTIVITY.spotBeltMinLat)) *
      (rand() > 0.5 ? 1 : -1);
    const x = rand() * w;
    const y = toY(lat, h);
    const r = 5 + rand() * 7;
    // Facular brightening around the active region
    softEllipse(ctx, x, y, r * 2.8, r * 2.0, '#ffcf5c', 0.3);
    // Penumbra fades out rather than ending in a hard disc
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, 0.7);
    const pen = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 1.5);
    pen.addColorStop(0, 'rgba(132,52,6,0.88)');
    pen.addColorStop(0.55, 'rgba(158,74,10,0.55)');
    pen.addColorStop(1, 'rgba(178,96,22,0)');
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.5, 0, Math.PI * 2);
    ctx.fillStyle = pen;
    ctx.fill();
    ctx.restore();
    // Umbra
    ctx.beginPath();
    ctx.ellipse(x, y, r * 0.6, r * 0.4, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(58,20,2,0.8)';
    ctx.fill();
  }
}
