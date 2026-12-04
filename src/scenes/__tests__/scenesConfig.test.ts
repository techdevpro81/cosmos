import { describe, expect, it } from 'vitest';
import { GALAXY_CLASSES } from '../../data/galaxiesData';
import { generateGalaxyParticles } from '../GalaxiesScene';
import { GALACTIC_COLLISION_PARTICLE_COUNTS } from '../EventsLabScene';

describe('3D/4D Scene Particle & Geometry Generators', () => {
  it('enforces the <= 12,000 GPU particle budget cap and produces finite coordinates across all Hubble classes', () => {
    const capped = generateGalaxyParticles(GALAXY_CLASSES[0], 50_000);
    expect(capped.positions.length / 3).toBeLessThanOrEqual(12_000);
    expect(capped.colors.length).toBe(capped.positions.length);

    GALAXY_CLASSES.forEach((galaxy) => {
      const { positions, colors } = generateGalaxyParticles(galaxy, 4000);
      for (let i = 0; i < positions.length; i += 1) {
        expect(Number.isFinite(positions[i])).toBe(true);
        expect(Number.isFinite(colors[i])).toBe(true);
      }
    });
  });

  it('produces flatter vertical disk dispersion for spiral galaxies (Sb) than spherical ellipticals (E0)', () => {
    const e0 = GALAXY_CLASSES.find((g) => g.id === 'elliptical-e0')!;
    const sb = GALAXY_CLASSES.find((g) => g.id === 'spiral-sb')!;

    const e0Pts = generateGalaxyParticles(e0, 4000).positions;
    const sbPts = generateGalaxyParticles(sb, 4000).positions;

    let e0AbsY = 0;
    let sbAbsY = 0;
    const count = 4000;
    for (let i = 0; i < count; i += 1) {
      e0AbsY += Math.abs(e0Pts[i * 3 + 1]);
      sbAbsY += Math.abs(sbPts[i * 3 + 1]);
    }

    expect(sbAbsY / count).toBeLessThan((e0AbsY / count) * 0.45);

    const totalMergerPoints =
      GALACTIC_COLLISION_PARTICLE_COUNTS.milkyWay +
      GALACTIC_COLLISION_PARTICLE_COUNTS.andromeda +
      GALACTIC_COLLISION_PARTICLE_COUNTS.mergedElliptical;
    expect(totalMergerPoints).toBeLessThanOrEqual(12_000);
  });
});
