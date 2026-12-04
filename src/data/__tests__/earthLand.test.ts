import { describe, expect, it } from 'vitest';
import { EARTH_LAND_RINGS } from '../earthLand';

/** Ray-casting point-in-ring test in lon/lat degrees. */
function insideRing(lon: number, lat: number, ring: number[]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
    const xi = ring[i];
    const yi = ring[i + 1];
    const xj = ring[j];
    const yj = ring[j + 1];
    if (
      yi > lat !== yj > lat &&
      lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi
    ) {
      inside = !inside;
    }
  }
  return inside;
}

function isLand(lon: number, lat: number): boolean {
  return EARTH_LAND_RINGS.reduce(
    (acc, ring) => acc !== insideRing(lon, lat, ring),
    false,
  );
}

describe('Earth coastline data (Natural Earth, public domain)', () => {
  it('has a plausible number of rings and points', () => {
    expect(EARTH_LAND_RINGS.length).toBeGreaterThan(100);
    const points = EARTH_LAND_RINGS.reduce((acc, r) => acc + r.length / 2, 0);
    expect(points).toBeGreaterThan(2000);
  });

  it('places known landmasses on land', () => {
    // Sahara, Brazil/Amazon, central Australia, Siberia, Greenland, Antarctica
    expect(isLand(10, 25), 'Sahara').toBe(true);
    expect(isLand(-60, -5), 'Amazon basin').toBe(true);
    expect(isLand(134, -25), 'Australian outback').toBe(true);
    expect(isLand(100, 62), 'Siberia').toBe(true);
    expect(isLand(-42, 72), 'Greenland').toBe(true);
    expect(isLand(0, -80), 'Antarctica').toBe(true);
  });

  it('places known oceans on water', () => {
    // Mid-Pacific, mid-Atlantic, Indian Ocean, Southern Ocean
    expect(isLand(-150, 0), 'mid-Pacific').toBe(false);
    expect(isLand(-30, 20), 'mid-Atlantic').toBe(false);
    expect(isLand(80, -20), 'Indian Ocean').toBe(false);
    expect(isLand(0, -55), 'Southern Ocean').toBe(false);
  });

  it('no longer uses the old random-blob continent placement', () => {
    // The hand-drawn version scattered a blob cluster through the open Pacific.
    // Real coastlines must report water there, and land at the Mexican coast.
    expect(isLand(-120, 25), 'Pacific off Baja').toBe(false);
    expect(isLand(-103, 25), 'northern Mexico').toBe(true);
  });
});
