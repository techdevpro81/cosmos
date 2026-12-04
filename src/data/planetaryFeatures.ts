/**
 * Real planetary surface features and measured atmospheric band structure.
 *
 * Coordinates are planetographic: longitude 0–360°E, latitude −90…+90°N.
 * Sizes are angular extents in degrees of the body's circumference.
 *
 * Sources: NASA/JPL planetary fact sheets, USGS Gazetteer of Planetary
 * Nomenclature, MOLA/MESSENGER/New Horizons mission mapping, and published
 * zonal wind/band latitudes for the giant planets.
 */

export type FeatureKind =
  | 'crater'
  | 'basin'
  | 'volcano'
  | 'dark'
  | 'bright'
  | 'ice'
  | 'storm';

export interface SurfaceFeature {
  name: string;
  lat: number;
  lon: number;
  /** Half-width in degrees of longitude */
  rx: number;
  /** Half-height in degrees of latitude */
  ry: number;
  kind: FeatureKind;
  color: string;
}

export interface CloudBand {
  /** Southern latitude boundary */
  lat0: number;
  /** Northern latitude boundary */
  lat1: number;
  color: string;
  /** Relative turbulence inside the band, 0–1 */
  turbulence?: number;
}

export const MARS_FEATURES: SurfaceFeature[] = [
  // Tharsis volcanoes (real positions, USGS gazetteer)
  { name: 'Olympus Mons', lat: 18.65, lon: 226.2, rx: 5.4, ry: 4.6, kind: 'volcano', color: '#b45c33' },
  { name: 'Ascraeus Mons', lat: 11.3, lon: 255.5, rx: 2.6, ry: 2.2, kind: 'volcano', color: '#a9552f' },
  { name: 'Pavonis Mons', lat: 1.5, lon: 247.0, rx: 2.2, ry: 1.9, kind: 'volcano', color: '#a9552f' },
  { name: 'Arsia Mons', lat: -8.9, lon: 239.9, rx: 2.4, ry: 2.0, kind: 'volcano', color: '#a9552f' },
  { name: 'Elysium Mons', lat: 25.0, lon: 147.2, rx: 2.4, ry: 2.0, kind: 'volcano', color: '#b4603a' },
  // Giant impact basins
  { name: 'Hellas Planitia', lat: -42.4, lon: 70.5, rx: 18.0, ry: 14.0, kind: 'basin', color: '#c98d5f' },
  { name: 'Argyre Planitia', lat: -49.7, lon: 316.0, rx: 9.0, ry: 7.0, kind: 'basin', color: '#c08558' },
  { name: 'Isidis Planitia', lat: 12.9, lon: 87.0, rx: 10.0, ry: 7.5, kind: 'basin', color: '#b5734a' },
  // Dark albedo regions (classical telescopic features)
  { name: 'Syrtis Major', lat: 8.4, lon: 69.5, rx: 22.0, ry: 8.0, kind: 'dark', color: '#7c4a2d' },
  { name: 'Acidalia Planitia', lat: 46.0, lon: 338.0, rx: 26.0, ry: 9.0, kind: 'dark', color: '#8a5433' },
  { name: 'Utopia Planitia', lat: 46.7, lon: 117.5, rx: 24.0, ry: 11.0, kind: 'dark', color: '#8f5b39' },
  { name: 'Solis Lacus', lat: -26.0, lon: 85.0, rx: 6.0, ry: 4.0, kind: 'dark', color: '#7a4529' },
  { name: 'Sinus Sabaeus', lat: -8.0, lon: 343.0, rx: 10.0, ry: 5.0, kind: 'dark', color: '#80492c' },
  // Bright dust highs
  { name: 'Tharsis Bulge', lat: 0.0, lon: 250.0, rx: 30.0, ry: 12.0, kind: 'bright', color: '#d9a074' },
  { name: 'Arabia Terra', lat: 21.0, lon: 6.0, rx: 26.0, ry: 12.0, kind: 'bright', color: '#d29a6c' },
];

/** Valles Marineris runs ~4,000 km east–west along the equator. */
export const MARS_CANYON = {
  points: [
    [258, -7],
    [272, -9],
    [286, -11],
    [300, -12],
    [314, -13],
    [324, -14],
  ] as [number, number][],
  width: 2.6,
  color: '#6d3a20',
};

export const MERCURY_FEATURES: SurfaceFeature[] = [
  { name: 'Caloris Basin', lat: 30.5, lon: 189.8, rx: 17.0, ry: 15.0, kind: 'basin', color: '#8f8b86' },
  { name: 'Rachmaninoff', lat: 27.6, lon: 302.4, rx: 4.0, ry: 3.6, kind: 'crater', color: '#7d7a76' },
  { name: 'Beethoven', lat: -20.8, lon: 236.1, rx: 7.2, ry: 6.4, kind: 'crater', color: '#7d7a76' },
  { name: 'Tolstoj', lat: -16.2, lon: 196.8, rx: 4.6, ry: 4.2, kind: 'crater', color: '#807d78' },
  { name: 'Mozart', lat: 7.8, lon: 190.5, rx: 2.8, ry: 2.5, kind: 'crater', color: '#807d78' },
  { name: 'Rembrandt', lat: 33.2, lon: 271.8, rx: 8.4, ry: 7.6, kind: 'crater', color: '#7a7773' },
  { name: 'Borealis Planitia', lat: 73.0, lon: 280.0, rx: 40.0, ry: 12.0, kind: 'bright', color: '#a5a19b' },
  { name: 'Caloris Antipode', lat: -30.0, lon: 10.0, rx: 18.0, ry: 12.0, kind: 'bright', color: '#9d9993' },
];

export const PLUTO_FEATURES: SurfaceFeature[] = [
  // Tombaugh Regio ("the heart"), centred near 25°N 175°E
  { name: 'Sputnik Planitia (west lobe)', lat: 20.0, lon: 178.0, rx: 38.0, ry: 29.0, kind: 'ice', color: '#f7f9fb' },
  { name: 'Tombaugh Regio (east lobe)', lat: 27.0, lon: 143.0, rx: 34.0, ry: 31.0, kind: 'ice', color: '#eff3f7' },
  // Dark equatorial maculae
  { name: 'Cthulhu Macula', lat: -8.0, lon: 70.0, rx: 36.0, ry: 11.0, kind: 'dark', color: '#4a3129' },
  { name: 'Krun Macula', lat: -12.0, lon: 195.0, rx: 8.0, ry: 5.0, kind: 'dark', color: '#64473d' },
  { name: 'Al-Idrisi Montes', lat: 32.0, lon: 155.0, rx: 9.0, ry: 4.0, kind: 'bright', color: '#cfd6dd' },
  { name: 'Viking Terra', lat: 18.0, lon: 195.0, rx: 10.0, ry: 5.0, kind: 'bright', color: '#c9cfd6' },
  { name: 'Hayabusa Terra', lat: 38.0, lon: 168.0, rx: 8.0, ry: 5.0, kind: 'bright', color: '#d3d9df' },
];

/** Jupiter: measured belt/zone latitudes (planetographic). */
export const JUPITER_BANDS: CloudBand[] = [
  { lat0: -90, lat1: -60, color: '#9b948a', turbulence: 0.2 },
  { lat0: -60, lat1: -46, color: '#b6ab9c', turbulence: 0.35 },
  { lat0: -46, lat1: -38, color: '#8c7f70', turbulence: 0.4 },
  { lat0: -38, lat1: -30, color: '#cbbda6', turbulence: 0.35 },
  { lat0: -30, lat1: -20, color: '#8f5f3d', turbulence: 0.5 },
  { lat0: -20, lat1: -17, color: '#e3d3b4', turbulence: 0.3 },
  { lat0: -17, lat1: -7, color: '#7d4526', turbulence: 0.7 },
  { lat0: -7, lat1: 7, color: '#f2e6c9', turbulence: 0.6 },
  { lat0: 7, lat1: 17, color: '#875838', turbulence: 0.7 },
  { lat0: 17, lat1: 20, color: '#e6d6b8', turbulence: 0.35 },
  { lat0: 20, lat1: 28, color: '#8a6242', turbulence: 0.5 },
  { lat0: 28, lat1: 38, color: '#c8b79c', turbulence: 0.4 },
  { lat0: 38, lat1: 46, color: '#a89a86', turbulence: 0.35 },
  { lat0: 46, lat1: 60, color: '#b3a998', turbulence: 0.3 },
  { lat0: 60, lat1: 90, color: '#9a938a', turbulence: 0.2 },
];

/** Great Red Spot: ~22°S, roughly 16,000 km across in 2026. */
export const JUPITER_GRS = {
  lat: -22,
  lon: 300,
  rx: 8,
  ry: 4.2,
  color: '#a83722',
};

export const SATURN_BANDS: CloudBand[] = [
  { lat0: -90, lat1: -62, color: '#b8a887', turbulence: 0.15 },
  { lat0: -62, lat1: -40, color: '#cdbd97', turbulence: 0.2 },
  { lat0: -40, lat1: -28, color: '#c2b18d', turbulence: 0.25 },
  { lat0: -28, lat1: -18, color: '#ab9a78', turbulence: 0.3 },
  { lat0: -18, lat1: -6, color: '#d9cba7', turbulence: 0.25 },
  { lat0: -6, lat1: 6, color: '#eee2c0', turbulence: 0.2 },
  { lat0: 6, lat1: 18, color: '#dfd2ae', turbulence: 0.25 },
  { lat0: 18, lat1: 30, color: '#c5b491', turbulence: 0.3 },
  { lat0: 30, lat1: 44, color: '#d3c6a2', turbulence: 0.25 },
  { lat0: 44, lat1: 62, color: '#c0b28f', turbulence: 0.2 },
  { lat0: 62, lat1: 90, color: '#a89b82', turbulence: 0.15 },
];

export const URANUS_BANDS: CloudBand[] = [
  { lat0: -90, lat1: -50, color: '#8fd3de', turbulence: 0.08 },
  { lat0: -50, lat1: -20, color: '#9adbe4', turbulence: 0.08 },
  { lat0: -20, lat1: 20, color: '#a5e2ea', turbulence: 0.06 },
  { lat0: 20, lat1: 50, color: '#9adbe4', turbulence: 0.08 },
  { lat0: 50, lat1: 90, color: '#8fd3de', turbulence: 0.08 },
];

export const NEPTUNE_BANDS: CloudBand[] = [
  { lat0: -90, lat1: -50, color: '#2b5cad', turbulence: 0.12 },
  { lat0: -50, lat1: -20, color: '#3568bc', turbulence: 0.14 },
  { lat0: -20, lat1: 20, color: '#3f74c8', turbulence: 0.12 },
  { lat0: 20, lat1: 50, color: '#3568bc', turbulence: 0.14 },
  { lat0: 50, lat1: 90, color: '#2b5cad', turbulence: 0.12 },
];

/** 1989 Voyager 2 Great Dark Spot, ~22°S. */
export const NEPTUNE_DARK_SPOT = {
  lat: -22,
  lon: 300,
  rx: 9,
  ry: 5,
  color: '#0f2a5c',
};

/** Sunspot belts are observed between roughly 5° and 30° latitude. */
export const SUN_ACTIVITY = {
  spotBeltMinLat: 5,
  spotBeltMaxLat: 30,
  /** Fraction of spots in each hemisphere; the rest sit near the equator */
  hemisphereBias: 0.9,
};
