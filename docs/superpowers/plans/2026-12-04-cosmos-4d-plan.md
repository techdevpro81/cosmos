# Cosmos 4D Observatory Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build Cosmos 4D Observatory, an interactive 4D WebGL astronomy and astrophysics web app for school children and adults covering our Solar System, Stars & Lifecycles, 3D/4D Constellations, Hubble Galaxy Types, and Live 4D Cosmic Events (Solar Storms, Supernovae, Galactic Collisions, Black Holes, and Comets).

**Architecture:** Client-side Vite + React 19 + TypeScript single-page application structured around a shared 4D Observatory context (`useObservatory`), a verified astrophysical knowledge base (`src/data/`), pure unit-tested physics/time math (`src/utils/orbitalMath.ts`), clean-room procedural Canvas textures and Web Audio synthesis, and five React Three Fiber (`@react-three/fiber`) 3D/4D scenes overlaid with a responsive glassmorphic HUD.

**Tech Stack:** `react@^19.3.1`, `three@^0.187.0`, `@react-three/fiber@^9.8.2`, `@react-three/drei@^10.7.9`, `@react-three/postprocessing@^3.2.2`, `postprocessing@^6.39.6`, `lucide-react@^1.87.0`, `tailwindcss@^4.3.5`, `vite@^8.4.1`, `vitest@^5.1.2`.

**Spec:** `C:\Users\s_wri\.gemini\antigravity\scratch\cosmos-4d\docs\superpowers\specs\2026-12-03-cosmos-4d-design.md`

## Global Constraints

- Zero DRM & Zero Copyrighted Assets: permissive open-source packages only (MIT, ISC, Zlib, Apache-2.0) and SIL Open Font License typography (`Space Grotesk`, `Plus Jakarta Sans`, `JetBrains Mono` with system fallbacks); 100% procedural Canvas/GLSL visuals and Web Audio API sound synthesis.
- Verified 2026 Astronomical Metrics: Saturn `293` moons, Jupiter `115`, Uranus `29`, Neptune `16`, Mars `2`, Earth `1`, Mercury `0`, Venus `0`; Milky Way–Andromeda encounter includes both `merger` and `flyby` (~50–50 Hubble/Gaia probability) trajectories.
- Dual-Age Pedagogy: every inspectable object and 4D event stage provides distinct `kid` (grades 2–8) and `adult` (astrophysicist/educator) explanations switchable instantaneously without resetting camera or 4D clock state.
- Performance & Ergonomics: cap active GPU particle systems at `<= 12,000` points per scene; keep side panels collapsible and mobile-responsive (`>= 360px`); audio starts muted/standby until explicit user click.

## Review Focus

- Out-of-bounds or `NaN` 4D progress (`t < 0`, `t > 1`, or `NaN` during rapid scrubbing) must clamp cleanly to `[0, 1]` and never return `undefined` stages or `NaN` coordinates.
- Zero orbital period on central bodies (`orbitalPeriodDays === 0` for the Sun) must return `[0, 0, 0]` without dividing by zero.
- Extreme constellation proper-motion offsets (`yearsOffset` outside `[-100000, 100000]`) must clamp to bounds and produce finite 3D coordinates.
- Corrupted or blocked `localStorage` entries for Field Trip badges must fall back to an empty mission list `[]` without throwing.
- Missing or suspended `window.AudioContext` (headless test environments or pre-gesture browsers) must make all `CosmicSoundEngine` calls safe no-ops.

---

### Task 1: Project Scaffolding & Verified Astrophysical Datasets

**Files:**
- Create: `C:\Users\s_wri\.gemini\antigravity\scratch\cosmos-4d\package.json`
- Create: `C:\Users\s_wri\.gemini\antigravity\scratch\cosmos-4d\tsconfig.json`
- Create: `C:\Users\s_wri\.gemini\antigravity\scratch\cosmos-4d\vite.config.ts`
- Create: `C:\Users\s_wri\.gemini\antigravity\scratch\cosmos-4d\index.html`
- Create: `C:\Users\s_wri\.gemini\antigravity\scratch\cosmos-4d\src\index.css`
- Create: `C:\Users\s_wri\.gemini\antigravity\scratch\cosmos-4d\src\types\cosmos.ts`
- Create: `C:\Users\s_wri\.gemini\antigravity\scratch\cosmos-4d\src\data\solarSystemData.ts`
- Create: `C:\Users\s_wri\.gemini\antigravity\scratch\cosmos-4d\src\data\starsData.ts`
- Create: `C:\Users\s_wri\.gemini\antigravity\scratch\cosmos-4d\src\data\constellationsData.ts`
- Create: `C:\Users\s_wri\.gemini\antigravity\scratch\cosmos-4d\src\data\galaxiesData.ts`
- Create: `C:\Users\s_wri\.gemini\antigravity\scratch\cosmos-4d\src\data\eventsData.ts`
- Create: `C:\Users\s_wri\.gemini\antigravity\scratch\cosmos-4d\src\data\missionsData.ts`
- Test: `C:\Users\s_wri\.gemini\antigravity\scratch\cosmos-4d\src\data\__tests__\datasets.test.ts`

**Interfaces:**
- Consumes: none (root foundation)
- Produces:
  - Types in `src/types/cosmos.ts`: `RealmId` (`'solar-system' | 'stars' | 'constellations' | 'galaxies' | 'events-lab'`), `AudienceLevel` (`'kid' | 'adult'`), `ScaleMode` (`'discovery' | 'true'`), `GalaxyOutcome` (`'merger' | 'flyby'`), `EventId` (`'solar-storm' | 'supernova' | 'galaxy-collision' | 'black-hole'`), `AgeCopy` (`{ kid: string; adult: string; analogy: string }`), `SolarBody`, `MoonData`, `SpectralStarClass`, `LifecycleStage`, `LifecycleTrack`, `ConstellationStar`, `ConstellationData`, `GalaxyClassData`, `EventStage`, `CosmicEventData`, `FieldTripMission`.
  - Exports: `SOLAR_BODIES: SolarBody[]`, `SPECTRAL_CLASSES: SpectralStarClass[]`, `LIFECYCLE_TRACKS: LifecycleTrack[]`, `CONSTELLATIONS: ConstellationData[]`, `GALAXY_CLASSES: GalaxyClassData[]`, `COSMIC_EVENTS: CosmicEventData[]`, `FIELD_TRIP_MISSIONS: FieldTripMission[]`.

- [ ] **Step 1: Scaffold Vite + Vitest + Tailwind v4 project and initialize git repository**
  Create `package.json`, `tsconfig.json`, `vite.config.ts` (with `@vitejs/plugin-react`, `@tailwindcss/vite`, and `test: { environment: 'jsdom', globals: true }`), `index.html`, and `src/index.css`; run `git init` and `npm install`.

- [ ] **Step 2: Write the failing dataset verification test in `src/data/__tests__/datasets.test.ts`**
```ts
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
    expect(byId.saturn.moonsCount).toBe(293);
    expect(byId.jupiter.moonsCount).toBe(115);
    expect(byId.uranus.moonsCount).toBe(29);
    expect(byId.neptune.moonsCount).toBe(16);
    expect(byId.uranus.axialTiltDeg).toBeCloseTo(97.8, 1);
    expect(byId.comet).toBeDefined();
    SOLAR_BODIES.forEach((b) => {
      expect(b.copy.kid.length).toBeGreaterThan(20);
      expect(b.copy.adult.length).toBeGreaterThan(20);
    });
  });

  it('covers Harvard OBAFGKM spectral sequence and both Sun-like and Massive stellar lifecycles', () => {
    expect(SPECTRAL_CLASSES.map((s) => s.letter)).toEqual(['O', 'B', 'A', 'F', 'G', 'K', 'M']);
    expect(LIFECYCLE_TRACKS.map((t) => t.id)).toEqual(['sun-like', 'massive']);
  });

  it('includes 6 constellations with verified 3D distances in Orion and Ursa Major', () => {
    expect(CONSTELLATIONS).toHaveLength(6);
    const orion = CONSTELLATIONS.find((c) => c.id === 'orion')!;
    const bellatrix = orion.stars.find((s) => s.name === 'Bellatrix')!;
    const alnilam = orion.stars.find((s) => s.name === 'Alnilam')!;
    expect(alnilam.distanceLy).toBeGreaterThan(bellatrix.distanceLy * 4);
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
```

- [ ] **Step 3: Run dataset test to verify it fails**
  Run: `npx vitest run src/data/__tests__/datasets.test.ts`
  Expected: FAIL with module resolution error for `../solarSystemData`.

- [ ] **Step 4: Implement `src/types/cosmos.ts` and the six dataset modules in `src/data/`**
  Populate verified NASA Planetary Fact Sheet & 2026 moon counts (including major moons Moon, Io, Europa, Ganymede, Callisto, Titan, Enceladus, Triton), `OBAFGKM` spectral metrics, Sun-like & Massive lifecycle stages, 6 constellations (`orion`, `ursa-major`, `cassiopeia`, `scorpius`, `cygnus`, `crux` with Big Dipper co-moving vs counter-moving Dubhe/Alkaid velocity vectors), Hubble galaxy types (`E0`, `E5`, `S0`, `Sa`, `Sb`, `SBbc`, `Irr`), 4 Event Lab configurations, and 5 cross-realm Field Trip missions.

- [ ] **Step 5: Run dataset test to verify it passes and commit**
  Run: `npx vitest run src/data/__tests__/datasets.test.ts`
  Expected: PASS (4 passed). Commit with `feat(data): add verified 2026 astrophysical datasets and types`.

---

### Task 2: 4D Orbital, Scale, Constellation Drift & Event Simulation Math

**Files:**
- Create: `C:\Users\s_wri\.gemini\antigravity\scratch\cosmos-4d\src\utils\orbitalMath.ts`
- Test: `C:\Users\s_wri\.gemini\antigravity\scratch\cosmos-4d\src\utils\__tests__\orbitalMath.test.ts`

**Interfaces:**
- Consumes: `SolarBody`, `ScaleMode`, `ConstellationStar`, `CosmicEventData`, `EventStage`, `GalaxyOutcome` from `src/types/cosmos.ts`.
- Produces:
  - `clamp01(value: number): number`
  - `getScaledRadiusAndDistance(body: SolarBody, mode: ScaleMode): { radius: number; distance: number }`
  - `computeOrbitalPosition3D(body: SolarBody, simDays: number, mode: ScaleMode): [number, number, number]`
  - `computeCometTailVectors(cometPos: [number, number, number]): { ionDir: [number, number, number]; dustDir: [number, number, number]; intensity: number }`
  - `computeConstellationStarPosition3D(star: ConstellationStar, yearsOffset: number, depthFactor: number): [number, number, number]` (`depthFactor` `0` projects onto constant celestial sphere for Earth 2D sky comparison; `1` expands to proportional 3D light-year depth)
  - `getEventStageAtProgress(event: CosmicEventData, progress: number): EventStage`
  - `computeSolarStormTelemetry(progress: number, cmeSpeedKmS: number): { cmeRadiusScene: number; magnetosphereCompression: number; auroraIntensity: number; elapsedHours: number }`
  - `computeGalacticEncounterState(progress: number, outcome: GalaxyOutcome): { mwCenter: [number, number, number]; m31Center: [number, number, number]; tidalDistortion: number; starFormationBurst: number;mergedEllipticalMix: number; billionYears: number }`

- [ ] **Step 1: Write the failing unit tests in `src/utils/__tests__/orbitalMath.test.ts`**
  Cover:
  1. `computeOrbitalPosition3D` returns `[0, 0, 0]` when `orbitalPeriodDays === 0` (Sun) and returns identical start/end positions after exactly one `orbitalPeriodDays` for Earth (`365.2` days).
  2. `getScaledRadiusAndDistance` keeps Neptune within readable viewport bounds in `'discovery'` mode while preserving `> 25x` Earth-to-Neptune distance ratio in `'true'` mode.
  3. `computeCometTailVectors` points `ionDir` radially away from `[0, 0, 0]` (dot product with `cometPos` `> 0`) and boosts `intensity` near perihelion.
  4. `computeConstellationStarPosition3D` clamps `yearsOffset` beyond `±100,000` years (`500_000` equals `100_000`) and shifts Dubhe relative to Merak over `+100,000` years.
  5. `getEventStageAtProgress` and `computeGalacticEncounterState` handle `progress = -5`, `progress = 99`, and `progress = Number.NaN` safely without throwing, and differentiate `'merger'` (`mergedEllipticalMix > 0.8` at `t = 1`) from `'flyby'` (`mergedEllipticalMix === 0` and galaxies separated at `t = 1`).

- [ ] **Step 2: Run math test to verify it fails**
  Run: `npx vitest run src/utils/__tests__/orbitalMath.test.ts`
  Expected: FAIL with missing module `../orbitalMath`.

- [ ] **Step 3: Implement pure simulation functions in `src/utils/orbitalMath.ts`**
  Use orbital eccentricity (`r = a(1 - e^2) / (1 + e cos θ)`) and orbital inclination in `computeOrbitalPosition3D` so Mercury, Pluto, and the Comet trace visibly eccentric inclined 3D orbits.

- [ ] **Step 4: Run math tests to verify they pass and commit**
  Run: `npx vitest run src/utils/__tests__/orbitalMath.test.ts`
  Expected: PASS. Commit with `feat(math): implement 4D orbital, constellation drift, and event physics math`.

---

### Task 3: Observatory State Store & Field Trip Mission Persistence

**Files:**
- Create: `C:\Users\s_wri\.gemini\antigravity\scratch\cosmos-4d\src\state\observatoryStore.tsx`
- Test: `C:\Users\s_wri\.gemini\antigravity\scratch\cosmos-4d\src\state\__tests__\missionsState.test.tsx`

**Interfaces:**
- Consumes: types from `src/types/cosmos.ts` and datasets from `src/data/`.
- Produces:
  - `loadCompletedMissions(storage?: Pick<Storage, 'getItem'>): string[]`
  - `saveCompletedMission(missionId: string, current: string[], storage?: Pick<Storage, 'setItem'>): string[]`
  - `ObservatoryProvider` & `useObservatory()` exposing active `realm`, `setRealm`, `audienceLevel`, `setAudienceLevel`, `scaleMode`, `setScaleMode`, selected IDs (`selectedBodyId`, `selectedSpectralLetter`, `selectedLifecycleId`, `selectedConstellationId`, `selectedGalaxyId`, `selectedEventId`), 4D controls (`isPlaying`, `setIsPlaying`, `timeSpeed`, `setTimeSpeed`, `simDays`, `setSimDays`, `stepSimDays`, `constellationYears`, `setConstellationYears`, `constellation3DMode`, `setConstellation3DMode`, `lifecycleProgress`, `setLifecycleProgress`, `eventProgress`, `setEventProgress`, `cmeSpeedKmS`, `setCmeSpeedKmS`, `galaxyOutcome`, `setGalaxyOutcome`, `resetCurrentTimeline`, `triggerSolarStormFromSolarSystem`), `soundEnabled`, `setSoundEnabled`, `completedMissions`, `completeMission`.

- [ ] **Step 1: Write failing persistence & state transition tests in `src/state/__tests__/missionsState.test.tsx`**
  Test corrupted JSON in storage (`"{bad-json"` returns `[]`), storage throwing `QuotaExceededError` on `setItem` (still returns deduplicated in-memory array), audience toggle preserving `simDays` and `selectedBodyId`, and `triggerSolarStormFromSolarSystem()` switching smoothly to `'events-lab'` with `'solar-storm'` at `eventProgress = 0` and `isPlaying = true`.

- [ ] **Step 2: Run store test to verify it fails**
  Run: `npx vitest run src/state/__tests__/missionsState.test.tsx`
  Expected: FAIL.

- [ ] **Step 3: Implement `src/state/observatoryStore.tsx`**
  Keep high-frequency frame deltas smooth while exposing clean React state setters for UI scrubbers and cross-realm mission jumps.

- [ ] **Step 4: Run store test to verify it passes and commit**
  Run: `npx vitest run src/state/__tests__/missionsState.test.tsx`
  Expected: PASS. Commit with `feat(state): add 4D observatory context and resilient mission storage`.

---

### Task 4: Clean-Room Procedural Planetary Textures & Web Audio Synthesizer

**Files:**
- Create: `C:\Users\s_wri\.gemini\antigravity\scratch\cosmos-4d\src\utils\proceduralTextures.ts`
- Create: `C:\Users\s_wri\.gemini\antigravity\scratch\cosmos-4d\src\utils\soundEngine.ts`
- Test: `C:\Users\s_wri\.gemini\antigravity\scratch\cosmos-4d\src\utils\__tests__\soundEngine.test.ts`

**Interfaces:**
- Consumes: `SolarBody` palette/surface kind from `src/types/cosmos.ts`.
- Produces:
  - `getProceduralBodyTexture(bodyId: string): THREE.CanvasTexture` (cached deterministic 512×256 equirectangular canvas textures for Sun granulation/sunspots, rocky craters, Earth continents/oceans/clouds, Mars rust/polar caps, Jupiter bands + Great Red Spot, Saturn gold bands, Uranus/Neptune ice bands)
  - `getProceduralRingTexture(bodyId: string): THREE.CanvasTexture`
  - `cosmicSound: CosmicSoundEngine` with `setEnabled(enabled: boolean): void`, `playSelectChime(pitchFactor?: number): void`, `playSolarStorm(): void`, `playSupernova(): void`, `playPulsarPulse(): void`.

- [ ] **Step 1: Write failing resilience tests in `src/utils/__tests__/soundEngine.test.ts`**
  Verify `CosmicSoundEngine` methods never throw when `window.AudioContext` is `undefined` (jsdom default) and when mocked `AudioContext` is toggled on/off; verify deterministic canvas texture caching returns a `THREE.CanvasTexture` instance per `bodyId`.

- [ ] **Step 2: Run audio/texture test to verify it fails**
  Run: `npx vitest run src/utils/__tests__/soundEngine.test.ts`
  Expected: FAIL.

- [ ] **Step 3: Implement `src/utils/proceduralTextures.ts` and `src/utils/soundEngine.ts`**
  Guard 2D canvas context (`ctx` null fallback in headless jsdom returns a `1x1` `THREE.DataTexture`-backed fallback or safe empty canvas texture) and guard `window.AudioContext || webkitAudioContext` cleanly.

- [ ] **Step 4: Run tests to verify they pass and commit**
  Run: `npx vitest run src/utils/__tests__/soundEngine.test.ts`
  Expected: PASS. Commit with `feat(media): add procedural planetary textures and Web Audio cosmic synth`.

---

### Task 5: Five Interactive 3D/4D R3F Scenes & Viewport Post-Processing

**Files:**
- Create: `C:\Users\s_wri\.gemini\antigravity\scratch\cosmos-4d\src\scenes\SolarSystemScene.tsx`
- Create: `C:\Users\s_wri\.gemini\antigravity\scratch\cosmos-4d\src\scenes\StarsScene.tsx`
- Create: `C:\Users\s_wri\.gemini\antigravity\scratch\cosmos-4d\src\scenes\ConstellationsScene.tsx`
- Create: `C:\Users\s_wri\.gemini\antigravity\scratch\cosmos-4d\src\scenes\GalaxiesScene.tsx`
- Create: `C:\Users\s_wri\.gemini\antigravity\scratch\cosmos-4d\src\scenes\EventsLabScene.tsx`
- Create: `C:\Users\s_wri\.gemini\antigravity\scratch\cosmos-4d\src\scenes\CosmosViewport.tsx`
- Test: `C:\Users\s_wri\.gemini\antigravity\scratch\cosmos-4d\src\scenes\__tests__\scenesConfig.test.ts`

**Interfaces:**
- Consumes: `useObservatory()`, `orbitalMath.ts`, `proceduralTextures.ts`, `soundEngine.ts`, and `src/data/*`.
- Produces:
  - `<CosmosViewport />` rendering `<Canvas>` with `<OrbitControls />`, background `<Stars />`, `<EffectComposer><Bloom /></EffectComposer>`, 4D `useFrame` clock driver, and the active scene:
    - `<SolarSystemScene />`: glowing Sun + coronal loops, tilted textured planets, orbit ellipses, major moons orbiting selected/giant worlds, Asteroid & Kuiper particle belts, Halley comet with dynamic anti-solar blue ion + gold dust tails, floating labels, and smooth camera focus on selected body.
    - `<StarsScene />`: mode switch between **OBAFGKM Spectral Lineup & 3D H-R Plot** and **4D Stellar Lifecycle Simulator** morphing star core, outer envelope, nebula shells, and pulsar/black hole remnant across `lifecycleProgress`.
    - `<ConstellationsScene />`: Earth reference marker + celestial sphere grid; transitions smoothly between `constellation3DMode = false` (Earth 2D sky projection where lines form the recognizable figure) and `true` (3D galactic light-year depth with distance pillars) while scrubbing `constellationYears` (`-100,000` to `+100,000` yr).
    - `<GalaxiesScene />`: `<= 10,000`-particle GPU `Points` galaxy morphing across Hubble classes (`E0`..`Irr`) with central bulge, bar, spiral arms, and pink/blue H II star-forming knots.
    - `<EventsLabScene />`: 4 interactive 4D physics simulations (`solar-storm` CME plasma cloud compressing Earth's 3D dipole magnetosphere + polar auroras; `supernova` core implosion + multi-shell stardust shockwave + spinning pulsar beams; `galaxy-collision` 10-Gyr Milky Way & Andromeda `merger` vs `flyby`; `black-hole` event horizon + relativistic Doppler accretion disk + gravitational lensing halo + polar jets).
  - Pure helper `generateGalaxyParticles(galaxy: GalaxyClassData, count: number): { positions: Float32Array; colors: Float32Array }` exported for unit testing.

- [ ] **Step 1: Write failing particle & scene helper tests in `src/scenes/__tests__/scenesConfig.test.ts`**
  Assert `generateGalaxyParticles` respects the `<= 12,000` particle cap, emits zero `NaN` values across all Hubble classes (`E0`, `S0`, `Sb`, `SBbc`, `Irr`), and produces flatter z-dispersion for disk galaxies (`Sb`) than spherical ellipticals (`E0`).

- [ ] **Step 2: Run scene helper test to verify it fails**
  Run: `npx vitest run src/scenes/__tests__/scenesConfig.test.ts`
  Expected: FAIL.

- [ ] **Step 3: Implement the five scene components and `CosmosViewport.tsx`**
  Ensure every clickable 3D object updates selection + plays subtle chime when audio is active, and include a one-click **"Reset Camera"** trigger via ref/state so learners never stay lost in space.

- [ ] **Step 4: Run scene helper tests & TypeScript check, then commit**
  Run: `npx vitest run src/scenes/__tests__/scenesConfig.test.ts; npx tsc --noEmit`
  Expected: PASS with zero TypeScript errors. Commit with `feat(scenes): build five 3D/4D WebGL scenes and bloom viewport`.

---

### Task 6: Observatory HUD, Adaptive Kid/Adult Inspector, 4D Time Bar, Field Trips & Build Verification

**Files:**
- Create: `C:\Users\s_wri\.gemini\antigravity\scratch\cosmos-4d\src\components\TopNavHud.tsx`
- Create: `C:\Users\s_wri\.gemini\antigravity\scratch\cosmos-4d\src\components\InspectorDrawer.tsx`
- Create: `C:\Users\s_wri\.gemini\antigravity\scratch\cosmos-4d\src\components\TimeControlBar.tsx`
- Create: `C:\Users\s_wri\.gemini\antigravity\scratch\cosmos-4d\src\components\FieldTripsDrawer.tsx`
- Create: `C:\Users\s_wri\.gemini\antigravity\scratch\cosmos-4d\src\components\QuickSelectorRibbon.tsx`
- Create: `C:\Users\s_wri\.gemini\antigravity\scratch\cosmos-4d\src\App.tsx`
- Create: `C:\Users\s_wri\.gemini\antigravity\scratch\cosmos-4d\src\main.tsx`
- Test: `C:\Users\s_wri\.gemini\antigravity\scratch\cosmos-4d\src\__tests__\App.test.tsx`

**Interfaces:**
- Consumes: `ObservatoryProvider`, `useObservatory()`, `<CosmosViewport />`, `cosmicSound`, and all datasets.
- Produces:
  - Complete `<App />` assembling `<TopNavHud />` (5 realm tabs, `Young Explorer` / `Astrophysicist` toggle, `Field Trips (X/5)` button, `Sound` toggle, `Reset View` button), `<QuickSelectorRibbon />` (context-sensitive pills: planets/comet + `Discovery`/`True Scale` toggle; spectral letters / lifecycle track; constellations + `Earth 2D View`/`3D Depth View`; Hubble tuning-fork selector; 4D Event selector + CME speed / `Merger` vs `Flyby` toggle), `<InspectorDrawer />` (collapsible card adapting copy, analogies, metrics, moons, and interactive action buttons like **"Launch Solar Storm toward Earth!"**), `<TimeControlBar />` (Play/Pause, speed pills, realm-aware 4D timeline scrubber, live telemetry caption), and `<FieldTripsDrawer />` (5 guided missions with **"Take Me There"** jump buttons + interactive discovery check questions + earned badges).

- [ ] **Step 1: Write failing UI integration tests in `src/__tests__/App.test.tsx`**
  Mock `<CosmosViewport />` in jsdom (since jsdom lacks WebGL2 context) and verify:
  1. Initial render displays Solar System HUD, quick planet pills, and Young Explorer explanation by default.
  2. Clicking `Astrophysicist` immediately swaps inspector text from kid-friendly story/analogy to quantitative astrophysics without losing the selected planet (`Saturn` showing `293` moons).
  3. Switching across `Stars`, `Constellations`, `Galaxies`, and `4D Event Lab` updates the quick selector pills and 4D time scrubber labels (e.g., `±100,000 Years` in Constellations; `CME Speed` in Solar Storm; `Merger` vs `Close Flyby` in Galactic Encounter).
  4. Opening `Field Trips`, jumping to a mission target, and answering its discovery question awards a badge (`1/5`).

- [ ] **Step 2: Run UI test to verify it fails**
  Run: `npx vitest run src/__tests__/App.test.tsx`
  Expected: FAIL.

- [ ] **Step 3: Implement HUD components, `App.tsx`, and `main.tsx`**
  Style with high-contrast deep-space glassmorphism, responsive mobile bottom-sheet behavior (`< 640px`), keyboard-accessible buttons/sliders, and minimum `12px` (`text-xs`) typography.

- [ ] **Step 4: Run full Vitest suite and production Vite build**
  Run: `npx vitest run; npm run build`
  Expected: All test suites PASS and `dist/` builds cleanly with exit code `0`.

- [ ] **Step 5: Commit completed application**
  Commit with `feat(ui): complete Cosmos 4D Observatory HUD, inspector, field trips, and build`.
