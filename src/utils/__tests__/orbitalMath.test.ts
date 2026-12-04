import { describe, expect, it } from 'vitest';
import { SOLAR_BODIES } from '../../data/solarSystemData';
import { CONSTELLATIONS } from '../../data/constellationsData';
import { COSMIC_EVENTS } from '../../data/eventsData';
import {
  clamp01,
  computeCometTailVectors,
  computeConstellationStarPosition3D,
  computeGalacticEncounterState,
  computeOrbitalPosition3D,
  computeSolarStormTelemetry,
  getEventStageAtProgress,
  getScaledRadiusAndDistance,
  projectConstellationStarToLocalView,
} from '../orbitalMath';

describe('4D Orbital, Constellation & Cosmic Event Math', () => {
  it('handles central Sun orbitalPeriodDays === 0 without NaN and repeats Earth orbit after 365.2 days', () => {
    const sun = SOLAR_BODIES.find((b) => b.id === 'sun')!;
    const earth = SOLAR_BODIES.find((b) => b.id === 'earth')!;

    expect(computeOrbitalPosition3D(sun, 1234, 'discovery')).toEqual([0, 0, 0]);

    const start = computeOrbitalPosition3D(earth, 0, 'discovery');
    const fullYear = computeOrbitalPosition3D(earth, earth.orbitalPeriodDays, 'discovery');
    expect(fullYear[0]).toBeCloseTo(start[0], 4);
    expect(fullYear[1]).toBeCloseTo(start[1], 4);
    expect(fullYear[2]).toBeCloseTo(start[2], 4);
  });

  it('contrasts Discovery Scale readability against True Scale >25x Earth-to-Neptune distance ratio', () => {
    const earth = SOLAR_BODIES.find((b) => b.id === 'earth')!;
    const neptune = SOLAR_BODIES.find((b) => b.id === 'neptune')!;

    const discNeptune = getScaledRadiusAndDistance(neptune, 'discovery');
    expect(discNeptune.distance).toBeLessThan(80);
    expect(discNeptune.radius).toBeGreaterThan(0.5);

    const trueEarth = getScaledRadiusAndDistance(earth, 'true');
    const trueNeptune = getScaledRadiusAndDistance(neptune, 'true');
    expect(trueNeptune.distance / trueEarth.distance).toBeGreaterThan(29);
  });

  it('points comet ion tail radially away from the Sun and boosts intensity near perihelion', () => {
    const nearPos: [number, number, number] = [8, 1, 0];
    const farPos: [number, number, number] = [45, 0, 0];

    const nearTails = computeCometTailVectors(nearPos);
    const farTails = computeCometTailVectors(farPos);

    const dotAwayFromSun =
      nearTails.ionDir[0] * nearPos[0] +
      nearTails.ionDir[1] * nearPos[1] +
      nearTails.ionDir[2] * nearPos[2];

    expect(dotAwayFromSun).toBeGreaterThan(0);
    expect(nearTails.intensity).toBeGreaterThan(farTails.intensity);
  });

  it('clamps constellation proper-motion offsets to ±100,000 years and distorts Dubhe vs Merak', () => {
    const ursa = CONSTELLATIONS.find((c) => c.id === 'ursa-major')!;
    const dubhe = ursa.stars.find((s) => s.name === 'Dubhe')!;
    const merak = ursa.stars.find((s) => s.name === 'Merak')!;

    const clamped = computeConstellationStarPosition3D(dubhe, 500_000, 1);
    const maxBound = computeConstellationStarPosition3D(dubhe, 100_000, 1);
    expect(clamped).toEqual(maxBound);

    const dubheNow = computeConstellationStarPosition3D(dubhe, 0, 0);
    const merakNow = computeConstellationStarPosition3D(merak, 0, 0);
    const sepNow = Math.hypot(
      dubheNow[0] - merakNow[0],
      dubheNow[1] - merakNow[1],
      dubheNow[2] - merakNow[2],
    );

    const dubheFuture = computeConstellationStarPosition3D(dubhe, 100_000, 0);
    const merakFuture = computeConstellationStarPosition3D(merak, 100_000, 0);
    const sepFuture = Math.hypot(
      dubheFuture[0] - merakFuture[0],
      dubheFuture[1] - merakFuture[1],
      dubheFuture[2] - merakFuture[2],
    );

    expect(Math.abs(sepFuture - sepNow)).toBeGreaterThan(0.5);

    // Every constellation (including high-declination Ursa Major and Crux) must face the +Z camera squarely in Earth 2D Sky
    CONSTELLATIONS.forEach((c) => {
      const meanRa = c.stars.reduce((s, st) => s + st.raDeg, 0) / c.stars.length;
      const meanDec = c.stars.reduce((s, st) => s + st.decDeg, 0) / c.stars.length;
      const pts2d = c.stars.map((st) =>
        projectConstellationStarToLocalView(st, meanRa, meanDec, 0, 0),
      );
      const xs = pts2d.map((p) => p[0]);
      const ys = pts2d.map((p) => p[1]);
      const zs = pts2d.map((p) => p[2]);
      const skySpan = Math.hypot(
        Math.max(...xs) - Math.min(...xs),
        Math.max(...ys) - Math.min(...ys),
      );
      const zSpread2d = Math.max(...zs) - Math.min(...zs);
      expect(skySpan).toBeGreaterThan(4);
      expect(zSpread2d).toBeLessThan(skySpan * 0.35);

      const pts3d = c.stars.map((st) =>
        projectConstellationStarToLocalView(st, meanRa, meanDec, 0, 1),
      );
      const zs3d = pts3d.map((p) => p[2]);
      expect(Math.max(...zs3d) - Math.min(...zs3d)).toBeGreaterThan(zSpread2d + 2);
    });
  });

  it('clamps out-of-bounds or NaN event progress and distinguishes galactic merger vs flyby', () => {
    expect(clamp01(Number.NaN)).toBe(0);
    expect(clamp01(-10)).toBe(0);
    expect(clamp01(42)).toBe(1);

    const storm = COSMIC_EVENTS.find((e) => e.id === 'solar-storm')!;
    expect(getEventStageAtProgress(storm, -5).id).toBe(storm.stages[0].id);
    expect(getEventStageAtProgress(storm, 99).id).toBe(storm.stages[storm.stages.length - 1].id);
    expect(getEventStageAtProgress(storm, Number.NaN).id).toBe(storm.stages[0].id);

    const stormPeak = computeSolarStormTelemetry(0.9, 1000);
    expect(stormPeak.auroraIntensity).toBeGreaterThan(0.6);
    expect(stormPeak.magnetosphereCompression).toBeGreaterThan(0.2);

    const mergerEnd = computeGalacticEncounterState(1, 'merger');
    const flybyEnd = computeGalacticEncounterState(1, 'flyby');
    expect(mergerEnd.mergedEllipticalMix).toBeGreaterThan(0.8);
    expect(flybyEnd.mergedEllipticalMix).toBe(0);

    const flybySep = Math.hypot(
      flybyEnd.mwCenter[0] - flybyEnd.m31Center[0],
      flybyEnd.mwCenter[1] - flybyEnd.m31Center[1],
      flybyEnd.mwCenter[2] - flybyEnd.m31Center[2],
    );
    expect(flybySep).toBeGreaterThan(8);
  });
});
