import { describe, expect, it } from 'vitest';
import { PLANET_INTERIORS, getInterior } from '../interiorsData';
import { SOLAR_BODIES } from '../solarSystemData';

describe('Cosmos 4D planetary interior models', () => {
  it('covers every selectable Solar System body', () => {
    for (const body of SOLAR_BODIES) {
      expect(getInterior(body.id), `missing interior for ${body.id}`).toBeDefined();
    }
  });

  it('orders layers innermost → outermost at true radius fractions ending at the surface', () => {
    for (const [bodyId, interior] of Object.entries(PLANET_INTERIORS)) {
      expect(interior.layers.length, `${bodyId} layer count`).toBeGreaterThanOrEqual(2);

      let previous = 0;
      for (const layer of interior.layers) {
        expect(
          layer.outerRadiusFraction,
          `${bodyId}/${layer.id} fraction must increase`,
        ).toBeGreaterThan(previous);
        expect(layer.outerRadiusFraction).toBeLessThanOrEqual(1);
        expect(layer.color).toMatch(/^#[0-9a-f]{6}$/i);
        expect(layer.tempLabel.length).toBeGreaterThan(0);
        expect(layer.composition.length).toBeGreaterThan(0);
        expect(layer.copy.kid.length).toBeGreaterThan(0);
        expect(layer.copy.adult.length).toBeGreaterThan(0);
        previous = layer.outerRadiusFraction;
      }

      expect(
        interior.layers[interior.layers.length - 1].outerRadiusFraction,
        `${bodyId} outermost layer must reach the surface`,
      ).toBe(1);
    }
  });
});
