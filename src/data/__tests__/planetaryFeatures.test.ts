import { describe, expect, it } from 'vitest';
import {
  JUPITER_BANDS,
  JUPITER_GRS,
  MARS_CANYON,
  MARS_FEATURES,
  MERCURY_FEATURES,
  NEPTUNE_BANDS,
  PLUTO_FEATURES,
  SATURN_BANDS,
  URANUS_BANDS,
  type CloudBand,
} from '../planetaryFeatures';

const FEATURE_SETS = [
  ['Mars', MARS_FEATURES],
  ['Mercury', MERCURY_FEATURES],
  ['Pluto', PLUTO_FEATURES],
] as const;

const BAND_TABLES: [string, CloudBand[]][] = [
  ['Jupiter', JUPITER_BANDS],
  ['Saturn', SATURN_BANDS],
  ['Uranus', URANUS_BANDS],
  ['Neptune', NEPTUNE_BANDS],
];

describe('planetary feature coordinates', () => {
  it('all features sit at valid planetographic coordinates', () => {
    for (const [body, features] of FEATURE_SETS) {
      for (const f of features) {
        expect(f.lat, `${body}/${f.name} latitude`).toBeGreaterThanOrEqual(-90);
        expect(f.lat, `${body}/${f.name} latitude`).toBeLessThanOrEqual(90);
        expect(f.lon, `${body}/${f.name} longitude`).toBeGreaterThanOrEqual(0);
        expect(f.lon, `${body}/${f.name} longitude`).toBeLessThan(360);
        expect(f.rx, `${body}/${f.name} size`).toBeGreaterThan(0);
      }
    }
  });

  it('uses published coordinates for well-known features', () => {
    const olympus = MARS_FEATURES.find((f) => f.name === 'Olympus Mons');
    expect(olympus?.lat).toBeCloseTo(18.65, 1);
    expect(olympus?.lon).toBeCloseTo(226.2, 1);

    const hellas = MARS_FEATURES.find((f) => f.name === 'Hellas Planitia');
    expect(hellas?.lat).toBeCloseTo(-42.4, 1);

    const caloris = MERCURY_FEATURES.find((f) => f.name === 'Caloris Basin');
    expect(caloris?.lat).toBeCloseTo(30.5, 1);
    expect(caloris?.lon).toBeCloseTo(189.8, 1);

    const sputnik = PLUTO_FEATURES.find((f) => f.name.startsWith('Sputnik'));
    expect(sputnik?.lat).toBeGreaterThan(10);
    expect(sputnik?.lon).toBeGreaterThan(150);
    expect(sputnik?.lon).toBeLessThan(200);
  });

  it('places Valles Marineris along the equator with a realistic length', () => {
    const lats = MARS_CANYON.points.map(([, lat]) => lat);
    expect(Math.max(...lats.map(Math.abs))).toBeLessThan(20);

    const lons = MARS_CANYON.points.map(([lon]) => lon);
    const spanDeg = Math.max(...lons) - Math.min(...lons);
    // Mars circumference 21,339 km → 4,000 km is ~67° of longitude
    const km = (spanDeg / 360) * 21339;
    expect(km).toBeGreaterThan(3000);
    expect(km).toBeLessThan(5000);
  });
});

describe('giant planet band structure', () => {
  it.each(BAND_TABLES)('%s bands tile the globe without gaps', (_body, bands) => {
    const sorted = [...bands].sort((a, b) => a.lat0 - b.lat0);
    expect(sorted[0].lat0).toBe(-90);
    expect(sorted[sorted.length - 1].lat1).toBe(90);
    for (let i = 1; i < sorted.length; i += 1) {
      expect(sorted[i].lat0).toBe(sorted[i - 1].lat1);
    }
  });

  it('keeps the Great Red Spot in the southern tropics where it is observed', () => {
    expect(JUPITER_GRS.lat).toBeCloseTo(-22, 0);
    expect(JUPITER_GRS.rx).toBeGreaterThan(JUPITER_GRS.ry);
  });
});
