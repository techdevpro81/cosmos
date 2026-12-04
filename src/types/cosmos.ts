export type RealmId =
  | 'solar-system'
  | 'stars'
  | 'constellations'
  | 'galaxies'
  | 'events-lab';

export type AudienceLevel = 'kid' | 'adult';

export type ScaleMode = 'discovery' | 'true';

export type GalaxyOutcome = 'merger' | 'flyby';

export type EventId =
  | 'solar-storm'
  | 'supernova'
  | 'galaxy-collision'
  | 'black-hole';

export type StarsSubMode = 'spectral' | 'lifecycle';

export interface AgeCopy {
  kid: string;
  adult: string;
  analogy: string;
}

export interface MoonData {
  name: string;
  diameterKm: number;
  orbitPeriodDays: number;
  orbitRadiusScene: number;
  color: string;
  highlight: AgeCopy;
}

export type BodySurfaceKind =
  | 'star'
  | 'rocky-cratered'
  | 'venus-clouds'
  | 'earth'
  | 'mars'
  | 'gas-jupiter'
  | 'gas-saturn'
  | 'ice-uranus'
  | 'ice-neptune'
  | 'dwarf-icy'
  | 'comet';

export interface SolarBody {
  id: string;
  name: string;
  category: 'star' | 'terrestrial' | 'gas-giant' | 'ice-giant' | 'dwarf-planet' | 'comet';
  surfaceKind: BodySurfaceKind;
  diameterKm: number;
  distanceAu: number;
  discoveryDistance: number;
  discoveryRadius: number;
  orbitalPeriodDays: number;
  rotationPeriodHours: number;
  eccentricity: number;
  inclinationDeg: number;
  axialTiltDeg: number;
  meanTempC: number;
  gravityMS2: number;
  moonsCount: number;
  hasRings: boolean;
  hasGlobalMagneticField: boolean;
  primaryColor: string;
  secondaryColor: string;
  atmosphereSummary: string;
  notableMoons: MoonData[];
  copy: AgeCopy;
}

export interface SpectralStarClass {
  letter: 'O' | 'B' | 'A' | 'F' | 'G' | 'K' | 'M';
  label: string;
  colorHex: string;
  tempRangeK: string;
  typicalTempK: number;
  solarMasses: number;
  solarRadii: number;
  solarLuminosity: number;
  mainSequencePrevalence: string;
  lifespanSummary: string;
  exampleStar: string;
  spectralLines: string;
  copy: AgeCopy;
}

export interface LifecycleStage {
  id: string;
  title: string;
  startProgress: number;
  endProgress: number;
  durationLabel: string;
  tempK: number;
  visualRadius: number;
  coreColor: string;
  shellColor: string;
  shellExpansion: number;
  isRemnant?: 'white-dwarf' | 'pulsar' | 'black-hole';
  copy: AgeCopy;
}

export interface LifecycleTrack {
  id: 'sun-like' | 'massive';
  name: string;
  initialMassLabel: string;
  summary: AgeCopy;
  stages: LifecycleStage[];
}

export interface ConstellationStar {
  id: string;
  name: string;
  raDeg: number;
  decDeg: number;
  distanceLy: number;
  magnitude: number;
  spectralType: string;
  colorHex: string;
  /** Proper motion in 3D scene/ly space per 100,000 years [dRaDeg, dDecDeg, dDistLy] */
  driftPer100kYr: [number, number, number];
  role: string;
}

export interface ZodiacFacts {
  /** Classical (triplicity) element of the tropical sign */
  element: 'Fire' | 'Earth' | 'Air' | 'Water';
  /** Quadruplicity: cardinal, fixed or mutable */
  modality: 'Cardinal' | 'Fixed' | 'Mutable';
  /** Traditional ruling planet, plus the modern ruler where it differs */
  ruler: string;
  /** IAU constellation area in square degrees */
  areaSqDeg: number;
  /** IAU three-letter abbreviation */
  iauAbbrev: string;
  /** id of this constellation's brightest star */
  brightestStarId: string;
  /** Real deep-sky objects that lie inside the constellation */
  deepSky: { name: string; note: string }[];
  /** The classical myth behind the figure */
  myth: string;
}

export interface ConstellationData {
  id: string;
  name: string;
  nickname: string;
  /** Zodiac glyph, e.g. ♈ — only set for the twelve zodiac signs */
  symbol?: string;
  /** Conventional tropical date range, e.g. 'Mar 21 – Apr 19' */
  dateRange?: string;
  /** Midpoint of the sign's 30° ecliptic sector, in degrees */
  eclipticLonDeg?: number;
  /** Sign profile shown in the inspector drill-down; only set for the zodiac */
  zodiacFacts?: ZodiacFacts;
  hemisphere: string;
  bestSeason: string;
  stars: ConstellationStar[];
  /** Pairs of star IDs forming the classic stick pattern */
  lines: [string, string][];
  copy: AgeCopy;
}

export interface GalaxyClassData {
  id: string;
  hubbleCode: string;
  name: string;
  family: 'Elliptical' | 'Lenticular' | 'Spiral' | 'Barred Spiral' | 'Irregular';
  exampleName: string;
  distanceMly: number;
  starFormationRate: 'Very Low' | 'Low' | 'Moderate' | 'High' | 'Bursting';
  armCount: number;
  armTightness: number;
  barLength: number;
  bulgeRatio: number;
  ellipticity: number;
  diskThickness: number;
  irregularChaos: number;
  coreColor: string;
  armColor: string;
  dustColor: string;
  copy: AgeCopy;
}

export interface EventStage {
  id: string;
  title: string;
  startProgress: number;
  endProgress: number;
  timeLabel: string;
  copy: AgeCopy;
}

export interface CosmicEventData {
  id: EventId;
  name: string;
  subtitle: string;
  timescaleLabel: string;
  accentColor: string;
  copy: AgeCopy;
  stages: EventStage[];
}

export interface FieldTripMission {
  id: string;
  title: string;
  badgeEmoji: string;
  badgeName: string;
  targetRealm: RealmId;
  targetSelectionId: string;
  promptKid: string;
  promptAdult: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface InteriorLayer {
  id: string;
  name: string;
  /** Outer radius of this layer as a fraction of the body's mean radius (0–1). */
  outerRadiusFraction: number;
  state: 'solid' | 'liquid' | 'plastic' | 'gas' | 'plasma' | 'supercritical';
  tempLabel: string;
  composition: string;
  color: string;
  copy: {
    kid: string;
    adult: string;
  };
}

export interface PlanetInterior {
  /** One-line framing of how well constrained this interior is. */
  summary: string;
  /** Ordered innermost → outermost; the final layer's fraction is 1. */
  layers: InteriorLayer[];
}
