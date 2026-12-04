import { ChevronLeft, ChevronRight, Sparkles, Zap } from 'lucide-react';
import { CONSTELLATIONS } from '../data/constellationsData';
import { COSMIC_EVENTS } from '../data/eventsData';
import { GALAXY_CLASSES } from '../data/galaxiesData';
import { SOLAR_BODIES } from '../data/solarSystemData';
import { LIFECYCLE_TRACKS, SPECTRAL_CLASSES } from '../data/starsData';
import { useObservatory } from '../state/observatoryStore';
import {
  computeSolarStormTelemetry,
  getEventStageAtProgress,
  getLifecycleStageAtProgress,
} from '../utils/orbitalMath';
import { cosmicSound } from '../utils/soundEngine';

export function InspectorDrawer() {
  const {
    realm,
    setRealm,
    audienceLevel,
    starsSubMode,
    selectedBodyId,
    selectedSpectralLetter,
    selectedLifecycleId,
    lifecycleProgress,
    selectedConstellationId,
    selectedGalaxyId,
    selectedEventId,
    setSelectedEventId,
    eventProgress,
    setEventProgress,
    cmeSpeedKmS,
    inspectorOpen,
    setInspectorOpen,
    fieldTripsOpen,
    triggerSolarStormFromSolarSystem,
  } = useObservatory();

  if (!inspectorOpen) {
    return (
      <button
        type="button"
        onClick={() => setInspectorOpen(true)}
        aria-label="Open Inspector Panel"
        className="pointer-events-auto ml-auto self-start flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-950/85 backdrop-blur-md border border-sky-500/40 text-sky-200 text-xs font-semibold shadow-lg cursor-pointer hover:bg-slate-900"
      >
        <ChevronLeft className="w-4 h-4" />
        <span>Inspector</span>
      </button>
    );
  }

  const isKid = audienceLevel === 'kid';

  return (
    <aside
      aria-label="Cosmic Object Inspector"
      className={`${
        fieldTripsOpen ? 'hidden lg:flex' : 'flex'
      } pointer-events-auto ml-auto self-end sm:self-stretch w-full sm:w-96 max-h-full overflow-y-auto rounded-2xl bg-slate-950/82 backdrop-blur-xl border border-indigo-500/30 shadow-2xl p-4 text-slate-100 flex-col gap-3`}
    >
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <span className="text-[12px] font-semibold uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" />
          {isKid ? 'Young Explorer Guide' : 'Astrophysicist Telemetry'}
        </span>
        <button
          type="button"
          onClick={() => setInspectorOpen(false)}
          aria-label="Collapse Inspector Panel"
          className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 transition cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* 1. SOLAR SYSTEM INSPECTOR */}
      {realm === 'solar-system' && (() => {
        const body =
          SOLAR_BODIES.find((b) => b.id === selectedBodyId) ?? SOLAR_BODIES[3];
        return (
          <div className="space-y-3">
            <div>
              <div className="text-xs font-mono uppercase text-amber-300">
                {body.category.replace('-', ' ')}
              </div>
              <h2 className="text-xl font-bold text-white">{body.name}</h2>
            </div>

            <p className="text-xs sm:text-sm leading-relaxed text-slate-200">
              {isKid ? body.copy.kid : body.copy.adult}
            </p>

            <div className="p-2.5 rounded-xl bg-indigo-500/15 border border-indigo-400/35 text-xs text-indigo-100">
              <strong className="text-indigo-300">Cosmic Scale Analogy: </strong>
              {body.copy.analogy}
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800">
                <div className="text-slate-400">Diameter</div>
                <div className="font-mono font-semibold text-white">
                  {body.diameterKm.toLocaleString()} km
                </div>
              </div>
              <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800">
                <div className="text-slate-400">Confirmed Moons (2026)</div>
                <div className="font-mono font-semibold text-sky-300">
                  {body.moonsCount}
                </div>
              </div>
              <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800">
                <div className="text-slate-400">Distance from Sun</div>
                <div className="font-mono font-semibold text-white">
                  {body.distanceAu === 0 ? '0 AU (Center)' : `${body.distanceAu} AU`}
                </div>
              </div>
              <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800">
                <div className="text-slate-400">Axial Tilt &amp; Temp</div>
                <div className="font-mono font-semibold text-white">
                  {body.axialTiltDeg}° • {body.meanTempC} °C
                </div>
              </div>
            </div>

            <div className="text-xs text-slate-300 bg-slate-900/60 rounded-xl p-2.5 border border-slate-800">
              <span className="text-slate-400 font-medium">Atmosphere: </span>
              {body.atmosphereSummary}
            </div>

            {body.notableMoons.length > 0 && (
              <div className="space-y-1.5">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                  Notable Moons
                </h3>
                {body.notableMoons.map((m) => (
                  <div
                    key={m.name}
                    className="p-2 rounded-xl bg-slate-900/75 border border-slate-800 text-xs"
                  >
                    <div className="font-semibold text-sky-200">
                      {m.name}{' '}
                      <span className="font-mono text-slate-400">
                        ({m.diameterKm.toLocaleString()} km)
                      </span>
                    </div>
                    <p className="text-slate-300 mt-0.5">
                      {isKid ? m.highlight.kid : m.highlight.adult}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {(body.id === 'sun' || body.id === 'earth') && (
              <button
                type="button"
                onClick={() => {
                  triggerSolarStormFromSolarSystem();
                  cosmicSound.playSolarStorm();
                }}
                className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-orange-500/80 to-sky-500/80 hover:from-orange-500 hover:to-sky-500 text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow-lg transition cursor-pointer"
              >
                <Zap className="w-4 h-4" />
                <span>Simulate 4D Solar Storm (CME → Aurora)!</span>
              </button>
            )}
          </div>
        );
      })()}

      {/* 2. STARS INSPECTOR */}
      {realm === 'stars' && starsSubMode === 'spectral' && (() => {
        const sc =
          SPECTRAL_CLASSES.find((s) => s.letter === selectedSpectralLetter) ??
          SPECTRAL_CLASSES[4];
        return (
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <span
                className="w-8 h-8 rounded-full border border-white/40 shrink-0"
                style={{ backgroundColor: sc.colorHex }}
              />
              <div>
                <div className="text-xs font-mono text-sky-300">
                  Harvard Class {sc.letter}
                </div>
                <h2 className="text-lg font-bold text-white">{sc.label}</h2>
              </div>
            </div>

            <p className="text-xs sm:text-sm leading-relaxed text-slate-200">
              {isKid ? sc.copy.kid : sc.copy.adult}
            </p>

            <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-400/35 text-xs text-amber-100">
              <strong>Star Analogy: </strong>
              {sc.copy.analogy}
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800">
                <div className="text-slate-400">Surface Temp</div>
                <div className="font-mono font-semibold text-white">
                  {sc.tempRangeK}
                </div>
              </div>
              <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800">
                <div className="text-slate-400">Rarity in Galaxy</div>
                <div className="font-mono font-semibold text-sky-300">
                  {sc.mainSequencePrevalence}
                </div>
              </div>
              <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800">
                <div className="text-slate-400">Typical Lifespan</div>
                <div className="font-semibold text-white">
                  {sc.lifespanSummary}
                </div>
              </div>
              <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800">
                <div className="text-slate-400">Famous Example</div>
                <div className="font-semibold text-white">{sc.exampleStar}</div>
              </div>
            </div>

            {!isKid && (
              <div className="p-2.5 rounded-xl bg-slate-900/75 border border-slate-800 text-xs text-slate-300">
                <span className="text-violet-300 font-semibold">
                  Key Absorption Lines:{' '}
                </span>
                {sc.spectralLines}
              </div>
            )}
          </div>
        );
      })()}

      {realm === 'stars' && starsSubMode === 'lifecycle' && (() => {
        const track =
          LIFECYCLE_TRACKS.find((t) => t.id === selectedLifecycleId) ??
          LIFECYCLE_TRACKS[0];
        const stage = getLifecycleStageAtProgress(track, lifecycleProgress);
        return (
          <div className="space-y-3">
            <div>
              <div className="text-xs font-mono text-purple-300">
                4D Stellar Evolution ({track.initialMassLabel})
              </div>
              <h2 className="text-lg font-bold text-white">{stage.title}</h2>
            </div>

            <p className="text-xs sm:text-sm leading-relaxed text-slate-200">
              {isKid ? stage.copy.kid : stage.copy.adult}
            </p>

            <div className="p-2.5 rounded-xl bg-purple-500/15 border border-purple-400/35 text-xs text-purple-100">
              <strong>Cosmic Analogy: </strong>
              {stage.copy.analogy}
            </div>

            <div className="space-y-1">
              {track.stages.map((s) => (
                <div
                  key={s.id}
                  className={`px-2.5 py-1.5 rounded-lg text-xs border ${
                    s.id === stage.id
                      ? 'bg-purple-500/25 border-purple-400 text-white font-semibold'
                      : 'bg-slate-900/60 border-slate-800 text-slate-400'
                  }`}
                >
                  {s.title} ({s.durationLabel})
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {/* 3. CONSTELLATIONS INSPECTOR */}
      {realm === 'constellations' && (() => {
        const c =
          CONSTELLATIONS.find((item) => item.id === selectedConstellationId) ??
          CONSTELLATIONS[0];
        const maxLy = Math.max(...c.stars.map((s) => s.distanceLy), 100);
        return (
          <div className="space-y-3">
            <div>
              <div className="text-xs font-mono text-sky-300">
                {c.nickname} • {c.hemisphere}
              </div>
              <h2 className="text-xl font-bold text-white">{c.name}</h2>
            </div>

            <p className="text-xs sm:text-sm leading-relaxed text-slate-200">
              {isKid ? c.copy.kid : c.copy.adult}
            </p>

            <div className="p-2.5 rounded-xl bg-sky-500/15 border border-sky-400/35 text-xs text-sky-100">
              <strong>3D Perspective Secret: </strong>
              {c.copy.analogy}
            </div>

            <div className="space-y-1.5">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-300">
                Real 3D Star Distances from Earth
              </h3>
              {c.stars.map((s) => (
                <div
                  key={s.id}
                  className="p-2 rounded-xl bg-slate-900/75 border border-slate-800 text-xs"
                >
                  <div className="flex justify-between font-medium">
                    <span className="text-white">{s.name}</span>
                    <span className="font-mono text-sky-300">
                      {s.distanceLy} ly ({s.spectralType})
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-800 mt-1 overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.max(6, (s.distanceLy / maxLy) * 100)}%`,
                        backgroundColor: s.colorHex,
                      }}
                    />
                  </div>
                  <div className="text-[12px] text-slate-400 mt-0.5">{s.role}</div>
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {/* 4. GALAXIES INSPECTOR */}
      {realm === 'galaxies' && (() => {
        const g =
          GALAXY_CLASSES.find((item) => item.id === selectedGalaxyId) ??
          GALAXY_CLASSES[5];
        return (
          <div className="space-y-3">
            <div>
              <div className="text-xs font-mono text-pink-300">
                Hubble Class {g.hubbleCode} • {g.family}
              </div>
              <h2 className="text-xl font-bold text-white">{g.name}</h2>
            </div>

            <p className="text-xs sm:text-sm leading-relaxed text-slate-200">
              {isKid ? g.copy.kid : g.copy.adult}
            </p>

            <div className="p-2.5 rounded-xl bg-pink-500/15 border border-pink-400/35 text-xs text-pink-100">
              <strong>Visual Analogy: </strong>
              {g.copy.analogy}
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800">
                <div className="text-slate-400">Famous Example</div>
                <div className="font-semibold text-white">{g.exampleName}</div>
              </div>
              <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800">
                <div className="text-slate-400">Star Formation</div>
                <div className="font-semibold text-pink-300">
                  {g.starFormationRate}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setRealm('events-lab');
                setSelectedEventId('galaxy-collision');
                setEventProgress(0);
              }}
              className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-pink-500/80 to-indigo-500/80 hover:from-pink-500 hover:to-indigo-500 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <Zap className="w-4 h-4" />
              <span>Watch 10-Billion-Year Galactic Encounter!</span>
            </button>
          </div>
        );
      })()}

      {/* 5. 4D EVENT LAB INSPECTOR */}
      {realm === 'events-lab' && (() => {
        const ev =
          COSMIC_EVENTS.find((item) => item.id === selectedEventId) ??
          COSMIC_EVENTS[0];
        const currentStage = getEventStageAtProgress(ev, eventProgress);
        const stormStats =
          ev.id === 'solar-storm'
            ? computeSolarStormTelemetry(eventProgress, cmeSpeedKmS)
            : null;

        return (
          <div className="space-y-3">
            <div>
              <div className="text-xs font-mono text-sky-300">
                {ev.timescaleLabel}
              </div>
              <h2 className="text-xl font-bold text-white">{ev.name}</h2>
            </div>

            <p className="text-xs sm:text-sm leading-relaxed text-slate-200">
              {isKid ? ev.copy.kid : ev.copy.adult}
            </p>

            <div className="p-3 rounded-xl bg-sky-500/15 border border-sky-400/45 space-y-1">
              <div className="text-xs font-mono text-sky-300">
                LIVE STAGE • {currentStage.timeLabel}
              </div>
              <div className="text-sm font-bold text-white">
                {currentStage.title}
              </div>
              <p className="text-xs text-slate-200">
                {isKid ? currentStage.copy.kid : currentStage.copy.adult}
              </p>
            </div>

            {stormStats && (
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800">
                  <div className="text-slate-400">Mission Elapsed</div>
                  <div className="font-mono font-semibold text-white">
                    T + {stormStats.elapsedHours.toFixed(1)} h
                  </div>
                </div>
                <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800">
                  <div className="text-slate-400">Aurora Power</div>
                  <div className="font-mono font-semibold text-emerald-300">
                    {Math.round(stormStats.auroraIntensity * 100)}%
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-1">
              {ev.stages.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setEventProgress(s.startProgress + 0.04)}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs border transition cursor-pointer ${
                    s.id === currentStage.id
                      ? 'bg-sky-500/25 border-sky-400 text-white font-semibold'
                      : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {s.title}
                </button>
              ))}
            </div>
          </div>
        );
      })()}
    </aside>
  );
}
