import { describe, expect, it } from 'vitest';
import { SOLAR_BODIES } from '../solarSystemData';
import { SPECTRAL_CLASSES, LIFECYCLE_TRACKS } from '../starsData';
import { CONSTELLATIONS } from '../constellationsData';
import { GALAXY_CLASSES } from '../galaxiesData';
import { COSMIC_EVENTS } from '../eventsData';
import { FIELD_TRIP_MISSIONS } from '../missionsData';

describe('Verified Astrophysical Datasets', () => {
  it('contains Sun, all 8 planets, Pluto, and Halley-type comet with 2026 NASA moon counts', () => {
    const byId = Object.fromEntries(SOLAR_BODIES.map((b) => [b.id, b]));
    expect(byId.sun).toBeDefined();
    expect(byId.mercury.moonsCount).toBe(0);
    expect(byId.venus.moonsCount).toBe(0);
    expect(byId.earth.moonsCount).toBe(1);
    expect(byId.mars.moonsCount).toBe(2);
    expect(byId.jupiter.moonsCount).toBe(115);
    expect(byId.saturn.moonsCount).toBe(293);
    expect(byId.uranus.moonsCount).toBe(29);
    expect(byId.neptune.moonsCount).toBe(16);
    expect(byId.uranus.axialTiltDeg).toBeCloseTo(97.8, 1);
    expect(byId.venus.axialTiltDeg).toBeCloseTo(177.4, 1);
    expect(byId.pluto).toBeDefined();
    expect(byId.comet).toBeDefined();

    const allNotableMoonNames = SOLAR_BODIES.flatMap((b) =>
      b.notableMoons.map((m) => m.name),
    );
    expect(allNotableMoonNames).toEqual(
      expect.arrayContaining([
        'The Moon',
        'Io',
        'Europa',
        'Ganymede',
        'Callisto',
        'Titan',
        'Enceladus',
        'Triton',
      ]),
    );

    SOLAR_BODIES.forEach((b) => {
      expect(b.copy.kid.length).toBeGreaterThan(20);
      expect(b.copy.adult.length).toBeGreaterThan(20);
      expect(b.copy.analogy.length).toBeGreaterThan(10);
    });
  });

  it('covers Harvard OBAFGKM spectral sequence and both Sun-like and Massive stellar lifecycles', () => {
    expect(SPECTRAL_CLASSES.map((s) => s.letter)).toEqual(['O', 'B', 'A', 'F', 'G', 'K', 'M']);
    expect(LIFECYCLE_TRACKS.map((t) => t.id)).toEqual(['sun-like', 'massive']);
    LIFECYCLE_TRACKS.forEach((track) => {
      expect(track.stages.length).toBeGreaterThanOrEqual(5);
    });
  });

  it('includes 6 constellations with verified 3D distances in Orion and Ursa Major', () => {
    expect(CONSTELLATIONS).toHaveLength(6);
    const orion = CONSTELLATIONS.find((c) => c.id === 'orion')!;
    const bellatrix = orion.stars.find((s) => s.name === 'Bellatrix')!;
    const alnilam = orion.stars.find((s) => s.name === 'Alnilam')!;
    expect(alnilam.distanceLy).toBeGreaterThan(bellatrix.distanceLy * 4);

    const ursaMajor = CONSTELLATIONS.find((c) => c.id === 'ursa-major')!;
    const dubhe = ursaMajor.stars.find((s) => s.name === 'Dubhe')!;
    const merak = ursaMajor.stars.find((s) => s.name === 'Merak')!;
    expect(dubhe.distanceLy).toBeGreaterThan(merak.distanceLy);
  });

  it('covers Hubble tuning fork galaxy morphologies, 4 Event Lab events, and 5 Field Trips', () => {
    expect(GALAXY_CLASSES.length).toBeGreaterThanOrEqual(6);
    expect(COSMIC_EVENTS.map((e) => e.id)).toEqual([
      'solar-storm',
      'supernova',
      'galaxy-collision',
      'black-hole',
    ]);
    expect(FIELD_TRIP_MISSIONS).toHaveLength(5);
  });
});
