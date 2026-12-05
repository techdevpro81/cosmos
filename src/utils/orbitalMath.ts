import type {
  ConstellationStar,
  CosmicEventData,
  EventStage,
  GalaxyOutcome,
  LifecycleStage,
  LifecycleTrack,
  ScaleMode,
  SolarBody,
} from '../types/cosmos';

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

function hashBodyPhase(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i += 1) {
    h = (h * 31 + id.charCodeAt(i)) % 360;
  }
  return (h * Math.PI) / 180;
}

export function getScaledRadiusAndDistance(
  body: SolarBody,
  mode: ScaleMode,
): { radius: number; distance: number } {
  if (mode === 'discovery') {
    return {
      radius: body.discoveryRadius,
      distance: body.discoveryDistance,
    };
  }

  // True proportional orbital AU scale (1 AU = 18 scene units) with proportional radii
  if (body.id === 'sun') {
    return { radius: 3.4, distance: 0 };
  }
  const earthRatio = body.diameterKm / 12_756;
  const radius = Math.max(0.06, Math.min(1.6, earthRatio * 0.11));
  return {
    radius,
    distance: body.distanceAu * 18,
  };
}

export function computeOrbitalPosition3D(
  body: SolarBody,
  simDays: number,
  mode: ScaleMode,
  useInitialPhase = true,
  overrideAngleRad?: number,
): [number, number, number] {
  if (body.orbitalPeriodDays <= 0 || body.distanceAu <= 0) {
    return [0, 0, 0];
  }

  const safeDays = Number.isFinite(simDays) ? simDays : 0;
  const phase0 = useInitialPhase ? hashBodyPhase(body.id) : 0;
  const theta =
    overrideAngleRad !== undefined
      ? overrideAngleRad
      : phase0 + (safeDays / body.orbitalPeriodDays) * Math.PI * 2;

  const { distance: a } = getScaledRadiusAndDistance(body, mode);
  const e = Math.min(0.82, Math.max(0, body.eccentricity));
  const r = (a * (1 - e * e)) / (1 + e * Math.cos(theta - phase0));

  const xOrb = r * Math.cos(theta);
  const zOrb = r * Math.sin(theta);

  const incRad = (body.inclinationDeg * Math.PI) / 180;
  const x = xOrb;
  const y = zOrb * Math.sin(incRad);
  const z = zOrb * Math.cos(incRad);

  return [x, y, z];
}

export function computeOrbitPathPoints(
  body: SolarBody,
  mode: ScaleMode,
  segments = 128,
): [number, number, number][] {
  if (body.orbitalPeriodDays <= 0 || body.distanceAu <= 0) {
    return [];
  }
  const pts: [number, number, number][] = [];
  for (let i = 0; i <= segments; i += 1) {
    const frac = i / segments;
    pts.push(computeOrbitalPosition3D(body, frac * body.orbitalPeriodDays, mode, true));
  }
  return pts;
}

export function computeCometTailVectors(cometPos: [number, number, number]): {
  ionDir: [number, number, number];
  dustDir: [number, number, number];
  intensity: number;
} {
  const [x, y, z] = cometPos;
  const dist = Math.hypot(x, y, z);
  if (!Number.isFinite(dist) || dist < 1e-5) {
    return {
      ionDir: [1, 0, 0],
      dustDir: [0.95, 0, 0.31],
      intensity: 1,
    };
  }

  // Anti-solar unit vector (solar wind blows straight away from Sun at [0,0,0])
  const ionDir: [number, number, number] = [x / dist, y / dist, z / dist];

  // Dust tail lags slightly along orbital tangent due to radiation pressure + orbital inertia
  const tanX = z / dist;
  const tanZ = -x / dist;
  const rawDustX = ionDir[0] + tanX * 0.38;
  const rawDustY = ionDir[1] * 0.92;
  const rawDustZ = ionDir[2] + tanZ * 0.38;
  const dustLen = Math.hypot(rawDustX, rawDustY, rawDustZ) || 1;

  const dustDir: [number, number, number] = [
    rawDustX / dustLen,
    rawDustY / dustLen,
    rawDustZ / dustLen,
  ];

  const intensity = clamp01(20 / Math.max(6.5, dist));
  return { ionDir, dustDir, intensity };
}

export function computeConstellationStarPosition3D(
  star: ConstellationStar,
  yearsOffset: number,
  depthFactor: number,
): [number, number, number] {
  const clampedYears = Number.isFinite(yearsOffset)
    ? Math.max(-100_000, Math.min(100_000, yearsOffset))
    : 0;
  const tDepth = clamp01(depthFactor);
  const centuryStep = clampedYears / 100_000;

  const raRad = ((star.raDeg + star.driftPer100kYr[0] * centuryStep) * Math.PI) / 180;
  const decRad = ((star.decDeg + star.driftPer100kYr[1] * centuryStep) * Math.PI) / 180;

  const sphereRadius = 26;
  const rawLy = Math.max(10, star.distanceLy + star.driftPer100kYr[2] * centuryStep);
  const trueDepthRadius = Math.max(8, 7 + Math.sqrt(rawLy) * 1.05);
  const r = sphereRadius * (1 - tDepth) + trueDepthRadius * tDepth;

  const x = r * Math.cos(decRad) * Math.cos(raRad);
  const y = r * Math.sin(decRad);
  const z = -r * Math.cos(decRad) * Math.sin(raRad);

  return [x, y, z];
}

export function projectConstellationStarToLocalView(
  star: ConstellationStar,
  centroidRaDeg: number,
  centroidDecDeg: number,
  yearsOffset: number,
  depthFactor: number,
): [number, number, number] {
  const pos = computeConstellationStarPosition3D(star, yearsOffset, depthFactor);
  const ra0 = (centroidRaDeg * Math.PI) / 180;
  const dec0 = (centroidDecDeg * Math.PI) / 180;

  // Forward unit vector from Earth [0,0,0] toward constellation center
  const fwd: [number, number, number] = [
    Math.cos(dec0) * Math.cos(ra0),
    Math.sin(dec0),
    -Math.cos(dec0) * Math.sin(ra0),
  ];

  // Local sky right = normalize(cross(fwd, celestialNorth=[0,1,0])) = [fwd.z, 0, -fwd.x] / len
  // Wait: cross(fwd, [0,1,0]) = (-fwd.z, 0, fwd.x). Looking along fwd, East/left-right on sky:
  let rx = -fwd[2];
  let ry = 0;
  let rz = fwd[0];
  const rLen = Math.hypot(rx, ry, rz) || 1;
  rx /= rLen;
  rz /= rLen;

  // Local sky up = cross(right, fwd) -> points toward Celestial North (+Y)
  const ux = ry * fwd[2] - rz * fwd[1];
  const uy = rz * fwd[0] - rx * fwd[2];
  const uz = rx * fwd[1] - ry * fwd[0];

  const dotRight = pos[0] * rx + pos[1] * ry + pos[2] * rz;
  const dotUp = pos[0] * ux + pos[1] * uy + pos[2] * uz;
  const dotFwd = pos[0] * fwd[0] + pos[1] * fwd[1] + pos[2] * fwd[2];

  const angularMagnification = 2.2;
  const localX = dotRight * angularMagnification;
  const localY = dotUp * angularMagnification;
  // At depthFactor=0, dotFwd ≈ 26 so localZ ≈ 0 (flat face-on sky plane); at depthFactor=1, stars spread along -Z by light-year distance
  const localZ = -(dotFwd - 26) * 1.55;

  return [localX, localY, localZ];
}

export function getEventStageAtProgress(
  event: CosmicEventData,
  progress: number,
): EventStage {
  const t = clamp01(progress);
  for (const stage of event.stages) {
    if (t >= stage.startProgress && t <= stage.endProgress) {
      return stage;
    }
  }
  return event.stages[event.stages.length - 1];
}

export function getLifecycleStageAtProgress(
  track: LifecycleTrack,
  progress: number,
): LifecycleStage {
  const t = clamp01(progress);
  for (const stage of track.stages) {
    if (t >= stage.startProgress && t <= stage.endProgress) {
      return stage;
    }
  }
  return track.stages[track.stages.length - 1];
}

export function computeSolarStormTelemetry(
  progress: number,
  cmeSpeedKmS: number,
): {
  cmeRadiusScene: number;
  cmeFrontX: number;
  magnetosphereCompression: number;
  auroraIntensity: number;
  elapsedHours: number;
} {
  const t = clamp01(progress);
  const safeSpeed = Number.isFinite(cmeSpeedKmS)
    ? Math.max(350, Math.min(2000, cmeSpeedKmS))
    : 800;

  // Transit across 1 AU (~149.6M km): ~41.5 hours at 1000 km/s
  const totalTransitHours = (149_600_000 / safeSpeed) / 3600;
  const elapsedHours = t * totalTransitHours * 1.25;

  // Sun sits at x = -14, Earth sits at x = +12 in EventsLabScene
  const cmeTransitT = clamp01((t - 0.08) / 0.56);
  const cmeFrontX = -12 + cmeTransitT * 24;
  const cmeRadiusScene = 1.2 + cmeTransitT * 5.2;

  const impactPhase = clamp01((t - 0.56) / 0.25);
  const speedBoost = (safeSpeed - 350) / 1150;
  const magnetosphereCompression = impactPhase * (0.3 + 0.4 * clamp01(speedBoost));

  const auroraPhase = clamp01((t - 0.68) / 0.28);
  const auroraIntensity = auroraPhase * (0.65 + 0.35 * clamp01(speedBoost));

  return {
    cmeRadiusScene,
    cmeFrontX,
    magnetosphereCompression,
    auroraIntensity,
    elapsedHours,
  };
}

export function computeGalacticEncounterState(
  progress: number,
  outcome: GalaxyOutcome,
): {
  mwCenter: [number, number, number];
  m31Center: [number, number, number];
  tidalDistortion: number;
  starFormationBurst: number;
  mergedEllipticalMix: number;
  billionYears: number;
} {
  const t = clamp01(progress);
  const billionYears = t * 10;

  if (outcome === 'merger') {
    // Approach (0..0.42), first pericenter oscillation (0.42..0.75), coalescence into elliptical (0.75..1.0)
    const decay = Math.pow(1 - t, 1.65);
    const angle = t * Math.PI * 2.4;
    const sep = 15 * decay;
    const mwCenter: [number, number, number] = [
      -Math.cos(angle) * sep * 0.45,
      Math.sin(angle * 0.5) * sep * 0.12,
      -Math.sin(angle) * sep * 0.45,
    ];
    const m31Center: [number, number, number] = [
      Math.cos(angle) * sep * 0.55,
      -Math.sin(angle * 0.5) * sep * 0.12,
      Math.sin(angle) * sep * 0.55,
    ];
    const tidalDistortion = Math.sin(clamp01((t - 0.25) / 0.6) * Math.PI) * 0.95;
    const starFormationBurst = Math.sin(clamp01((t - 0.32) / 0.5) * Math.PI);
    const mergedEllipticalMix = clamp01((t - 0.72) / 0.26);

    return {
      mwCenter,
      m31Center,
      tidalDistortion,
      starFormationBurst,
      mergedEllipticalMix,
      billionYears,
    };
  }

  // LMC-perturbed Close Flyby (~50% Hubble + Gaia scenario): grazing hyperbolic-like passage around t = 0.48, then receding
  const sweep = (t - 0.48) * 24;
  const mwCenter: [number, number, number] = [sweep * 0.45, -1.4, -2.2];
  const m31Center: [number, number, number] = [-sweep * 0.55, 1.4, 2.2];
  const closestFactor = Math.exp(-Math.pow((t - 0.48) / 0.18, 2));

  return {
    mwCenter,
    m31Center,
    tidalDistortion: closestFactor * 0.55,
    starFormationBurst: closestFactor * 0.6,
    mergedEllipticalMix: 0,
    billionYears,
  };
}
