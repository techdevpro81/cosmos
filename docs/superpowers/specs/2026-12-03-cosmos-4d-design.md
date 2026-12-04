# Cosmos 4D Observatory — Design Specification

> [!IMPORTANT]
> **Compliance & Scientific Grounding:** Every asset in Cosmos 4D Observatory is 100% DRM-free, open-source (MIT/ISC/Zlib/SIL OFL), and procedurally generated on clean-room HTML5 Canvas, GLSL, and Web Audio API—with astronomical metrics grounded in 2025/2026 NASA, NOAA SWPC, and ESA/Hubble/Gaia data.

## 1. Intent & Why We Are Building This

**Cosmos 4D Observatory** is an interactive 4D (3D space + dynamic time & live astrophysical events) educational web application designed from an astrophysicist's perspective for **school children (grades 2–8)** and **curious adults (parents, teachers, and lifelong learners)**.

Static diagrams flatten space and freeze time: constellations look like flat stickers, stars look unchanging, and dynamic events like solar storms or galaxy collisions are hard to picture. Professional planetarium tools, meanwhile, overwhelm children with dense coordinate menus. Cosmos 4D Observatory bridges both worlds by putting learners at the helm of a live 3D universe with a **4th-dimension Time & Event Engine**, paired with a one-click **Young Explorer ↔ Astrophysicist** explanation toggle so a child and an adult can explore the exact same cosmic scene at their own depth.

---

## 2. Goals, Non-Goals, and Anti-Goals

### Goals
1. **Complete Multi-Scale Coverage Across Four Realms:**
   - **Solar System Realm:** Sun, all 8 planets (Mercury through Neptune), dwarf planet Pluto, major moons (Moon, Io, Europa, Ganymede, Callisto, Titan, Enceladus, Triton), Asteroid Belt, and Kuiper Belt, using verified NASA orbital mechanics, axial tilts, temperatures, and 2026 confirmed moon counts (Saturn 293, Jupiter 115, Uranus 29, Neptune 16, Mars 2, Earth 1). Includes a **Discovery Scale ↔ True Scale** toggle.
   - **Stars & Lifecycles Realm:** Interactive Harvard Spectral Sequence (`O, B, A, F, G, K, M`) and visual Hertzsprung–Russell (H-R) Explorer showing surface temperatures, blackbody colors, sizes, and real examples (Rigel, Sirius, Polaris, Sun, Arcturus, Proxima Centauri, Betelgeuse), plus a **4D Stellar Evolution Scrubber** for both Sun-like stars (Nebula → Main Sequence → Red Giant → Planetary Nebula → White Dwarf) and Massive Stars (Nebula → Supergiant → Core-Collapse Supernova → Neutron Star/Pulsar or Black Hole).
   - **3D & 4D Constellations Realm:** Six iconic sky patterns (Orion, Ursa Major / Big Dipper, Cassiopeia, Scorpius, Cygnus, Crux / Southern Cross) positioned at their real 3D stellar distances in light-years. Learners start from **Earth View** (where constellation lines form the familiar 2D night-sky pattern), orbit into **Deep 3D View** to see the vast depth illusion, and scrub **±100,000 years** to watch proper motion reshape patterns like the Big Dipper.
   - **Galaxies Realm (Hubble Tuning Fork):** Interactive 3D particle galaxies representing Elliptical (`E0–E7`, e.g., M87), Lenticular (`S0`, e.g., NGC 3115), Spiral (`Sa–Sc`, e.g., Andromeda M31), Barred Spiral (`SBa–SBc`, our Milky Way), and Irregular (`Irr`, Large Magellanic Cloud), explaining star-formation regions, dust lanes, and bulge/bar geometry.
2. **Interactive 4D Cosmic Event Lab (Space + Time + Physics):**
   - Learners can trigger, pause, slow down, speed up, and scrub through major 4D astrophysical events with real-time visual stages and plain-language telemetry:
     1. **Solar Storm (CME → Magnetosphere → Aurora):** Magnetic reconnection above an active sunspot group triggers a solar flare and launches a Coronal Mass Ejection (adjustable 400–1,200 km/s) across interplanetary space, visibly compressing Earth's 3D magnetic field lines and lighting up green/violet polar auroral ovals (65–1,000 km altitude).
     2. **Core-Collapse Supernova:** Massive star core collapse, luminous shockwave expansion, heavy-element ("stardust") ejection nebula, and remnant pulsar/black hole reveal.
     3. **Milky Way–Andromeda Galactic Encounter (`0` to `+10 Billion Years`):** Interactive 4D simulation featuring a **Trajectory Outcome Toggle** grounded in 2025/2026 Hubble + ESA Gaia findings (~50–50 probability): **Head-On Merger into an Elliptical Galaxy ("Milkomeda")** vs. **LMC-Perturbed Close Flyby**.
     4. **Black Hole Accretion & Relativistic Jets:** Interactive black hole with event horizon shadow, glowing Doppler-shifted accretion disk, gravitational lensing halo, and twin polar plasma jets.
     5. **Comet Perihelion Solar-Wind Tail (in Solar System Realm):** A comet on an eccentric orbit grows dual dust and blue ion tails that dynamically point *away* from the Sun due to radiation pressure and solar wind.
3. **Dual-Age Pedagogy & Optional Guided Field Trips:**
   - Instant **Young Explorer (Ages 7–12)** vs. **Astrophysicist (Teens & Adults)** toggle rewriting every object card, event stage banner, and comparison stat without reloading or losing camera position.
   - Optional **Field Trips & Cosmic Challenges** drawer (5 short interactive missions + quick check-your-discovery questions with local badge tracking) for school children and classrooms, while keeping 100% of the universe unlocked from the first second.
4. **Immersive Theme & Procedural Audio:**
   - Deep-space observatory UI theme (translucent dark glassmorphism, high-contrast cosmic accents, kid-friendly iconography) paired with an optional, mute-able **Web Audio API procedural synthesizer** (ambient cosmic pad, selection chimes, CME plasma whoosh, pulsar pulse, supernova bass boom).

### Non-Goals
- Full 88-constellation / million-star astrometric planetarium catalog or telescope hardware control.
- Server-side accounts, multiplayer sync, or external API keys. Everything runs locally in the browser offline-capable once loaded.

### Anti-Goals
- **No textbook popups blocking the sky:** Side inspection panels must stay compact and collapsible so the 3D/4D scene remains the centerpiece.
- **No getting lost in black space:** Always provide a one-click **"Reset / Home View"** and quick object jumper pills, and clearly explain when switching to True Scale why planets become tiny specks across vast space.
- **No unverified or outdated science:** Every number, moon count, star distance, and galactic merger note must match verified astronomical records.
- **Zero DRM & Zero Copyrighted Assets:** No scraped NASA/ESA restricted imagery, copyrighted music/SFX, proprietary fonts, or DRM libraries.

---

## 3. Constraints & Technical Standards

1. **Strict Open-Source & Zero-DRM Compliance:**
   - **Code & Libraries:** Clean-room TypeScript/React code using strictly permissive open-source packages:
     - `react`, `react-dom` (MIT)
     - `three`, `@types/three` (MIT)
     - `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing` (MIT) & `postprocessing` (Zlib/MIT)
     - `lucide-react` (ISC)
     - `tailwindcss` (MIT), `vite` (MIT), `vitest` (MIT)
   - **Visual & Audio Assets:** 100% procedurally generated planetary Canvas/GLSL textures (gas giant bands, Great Red Spot, Saturn/Uranus ring systems, Earth continents/clouds/auroral ovals, solar granulation & coronal loops), particle systems, and Web Audio API synthesized sound effects.
   - **Typography:** Open-source Google Fonts (`Space Grotesk`, `Plus Jakarta Sans`, `JetBrains Mono` — SIL Open Font License) with graceful system fallbacks.
2. **Performance & Viewport Targets:**
   - Responsive across desktop/classroom smartboards (`>= 1024px`), tablets, and mobile screens (`>= 360px`, collapsible bottom sheet for inspector).
   - Particle budgets capped (~12,000 GPU points max active at once) with buffer geometries for smooth 60 FPS performance.
   - Browser autoplay compliance: audio starts muted/standby with a clear HUD Sound toggle that initializes `AudioContext` on user click.

---

## 4. Approaches Considered

| Approach | Summary | Trade-offs | Decision |
|---|---|---|---|
| **1. Modular 4D WebGL Observatory App** *(Chosen)* | Vite + React + TypeScript + Three.js (`@react-three/fiber`) multi-realm 3D/4D observatory with procedural shaders, bloom post-processing, 4D timeline/event bar, Kid/Adult toggle, and optional Field Trips drawer. | Requires standard Vite dev/build setup, but delivers rich 60 FPS volumetric glow, solar storm magnetosphere physics, galaxy particles, and clean modular architecture. | **Selected by user** |
| **2. Single-File Offline HTML5 App** | Self-contained `.html` file with raw Canvas/vanilla JS and zero build tooling. | Zero install step, but severely limits shader effects, bloom lighting, 3D camera ergonomics, and maintainability across 4 realms + 5 events. | Rejected |
| **3. Mission-First Classroom Game** | Linear level-locked campaign where kids complete quizzes to unlock planets, stars, and galaxies. | Structured for graded worksheets, but frustrates free curiosity for adults and kids who want immediate sandbox access. | Rejected (guided missions included as an *optional* drawer instead) |

---

## 5. System Architecture

### 5.1 Decisions Confirmed with Partner
- **Target Audience:** School children (primary) and adults (parents, teachers, general learners).
- **4D Scope:** 3D astronomical objects + interactive time control and live dynamic cosmic events (specifically highlighting solar storms, alongside stellar and galactic events) across Solar System, planets, stars, constellations, and galaxy types.
- **Architecture:** Approach 1 — Modular 4D WebGL Observatory Web App.

### 5.2 Builder Calls & Module Structure
- **Project Location:** `C:\Users\s_wri\.gemini\antigravity\scratch\cosmos-4d`
- **`src/data/` — Verified Astrophysical Datasets:**
  - `solarSystemData.ts` (Sun, 8 planets, Pluto, comet, major moons, Asteroid & Kuiper belts)
  - `starsData.ts` (Harvard `O–B–A–F–G–K–M` classes + Sun-like & Massive 4D lifecycles)
  - `constellationsData.ts` (Orion, Ursa Major / Big Dipper, Cassiopeia, Scorpius, Cygnus, Crux with 3D light-year coordinates & proper motion)
  - `galaxiesData.ts` (Hubble sequence `E0`, `E5`, `S0`, `Sa`, `Sb`, `SBbc` Milky Way, `Irr` LMC)
  - `eventsData.ts` & `missionsData.ts` (4D event keyframes & 5 guided Field Trip missions)
- **`src/utils/` — Pure Simulation Math, Procedural Textures & Audio:**
  - `orbitalMath.ts` (Keplerian/orbital position solver, Discovery/True scale mappers, 3D constellation proper motion, 4D event interpolator — unit-tested with Vitest)
  - `proceduralTextures.ts` (Deterministic `HTMLCanvasElement` → `THREE.CanvasTexture` planetary/solar surface generators)
  - `soundEngine.ts` (Zero-asset Web Audio API synthesizer)
- **`src/scenes/` & `src/components/`:** Five R3F scenes + responsive glassmorphic HUD, Inspector Drawer, Bottom 4D Time Scrubber, and Field Trips Quest Drawer.
