import { Crosshair, Eye, Flame } from 'lucide-react';
import { CONSTELLATIONS } from '../data/constellationsData';
import { ZODIAC_SIGNS } from '../data/zodiacData';
import { COSMIC_EVENTS } from '../data/eventsData';
import { GALAXY_CLASSES } from '../data/galaxiesData';
import { SOLAR_BODIES } from '../data/solarSystemData';
import { LIFECYCLE_TRACKS, SPECTRAL_CLASSES } from '../data/starsData';
import { useObservatory } from '../state/observatoryStore';
import { cosmicSound } from '../utils/soundEngine';

const SHORT_SOLAR_LABELS: Record<string, string> = {
  sun: 'Sun',
  mercury: 'Mercury',
  venus: 'Venus',
  earth: 'Earth',
  mars: 'Mars',
  jupiter: 'Jupiter',
  saturn: 'Saturn',
  uranus: 'Uranus',
  neptune: 'Neptune',
  pluto: 'Pluto',
  comet: 'Comet 4D',
};

export function QuickSelectorRibbon() {
  const {
    realm,
    scaleMode,
    setScaleMode,
    starsSubMode,
    setStarsSubMode,
    selectedBodyId,
    setSelectedBodyId,
    selectedSpectralLetter,
    setSelectedSpectralLetter,
    selectedLifecycleId,
    setSelectedLifecycleId,
    selectedConstellationId,
    setSelectedConstellationId,
    constellationSet,
    setConstellationSet,
    constellation3DMode,
    setConstellation3DMode,
    figureAnimation,
    setFigureAnimation,
    selectedGalaxyId,
    setSelectedGalaxyId,
    selectedEventId,
    setSelectedEventId,
    interiorBodyId,
    cmeSpeedKmS,
    setCmeSpeedKmS,
    galaxyOutcome,
    setGalaxyOutcome,
    setEventProgress,
    setIsPlaying,
    setInspectorOpen,
    followSelectedBody,
    setFollowSelectedBody,
  } = useObservatory();

  const activeConstellations =
    constellationSet === 'zodiac' ? ZODIAC_SIGNS : CONSTELLATIONS;

  return (
    <div className="relative z-10 flex flex-col gap-1.5 px-2.5 pt-2 pointer-events-none sm:flex-row sm:flex-wrap sm:items-center sm:gap-2 sm:px-3 sm:pt-2.5">
      {/* SOLAR SYSTEM SELECTOR + SCALE TOGGLE */}
      {realm === 'solar-system' && (
        <>
          <div className="scroll-fade-x flex items-center gap-1 overflow-x-auto max-w-full bg-slate-950/75 backdrop-blur-md border border-slate-800/90 rounded-2xl p-1 pointer-events-auto">
            {SOLAR_BODIES.map((body) => {
              const active = selectedBodyId === body.id;
              return (
                <button
                  key={body.id}
                  type="button"
                  onClick={() => {
                    setSelectedBodyId(body.id);
                    setInspectorOpen(true);
                    cosmicSound.playSelectChime(1.05);
                  }}
                  className={`px-2.5 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                    active
                      ? 'bg-sky-500/30 text-white border border-sky-400/70'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/70 border border-transparent'
                  }`}
                >
                  {SHORT_SOLAR_LABELS[body.id] ?? body.name}
                </button>
              );
            })}
          </div>

          {!interiorBodyId && (
          <div className="flex items-center gap-1 bg-slate-950/75 backdrop-blur-md border border-slate-800/90 rounded-2xl p-1 pointer-events-auto">
            <button
              type="button"
              onClick={() => setScaleMode('discovery')}
              className={`px-2.5 py-1 rounded-xl text-xs font-semibold transition cursor-pointer ${
                scaleMode === 'discovery'
                  ? 'bg-indigo-500/30 text-indigo-100 border border-indigo-400/60'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              Discovery Scale
            </button>
            <button
              type="button"
              onClick={() => setScaleMode('true')}
              className={`px-2.5 py-1 rounded-xl text-xs font-semibold transition cursor-pointer ${
                scaleMode === 'true'
                  ? 'bg-indigo-500/30 text-indigo-100 border border-indigo-400/60'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              True AU Scale
            </button>
          </div>
          )}

          {!interiorBodyId && (
          <button
            type="button"
            onClick={() => {
              const next = !followSelectedBody;
              setFollowSelectedBody(next);
              if (next) {
                setSelectedBodyId(selectedBodyId);
              }
              cosmicSound.playSelectChime(next ? 1.2 : 0.9);
            }}
            aria-pressed={followSelectedBody}
            title="Keep the camera locked onto the selected planet as it orbits"
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-2xl text-xs font-semibold border transition cursor-pointer pointer-events-auto backdrop-blur-md ${
              followSelectedBody
                ? 'bg-sky-500/30 text-white border-sky-400/70 shadow-sm shadow-sky-500/20'
                : 'bg-slate-950/75 text-slate-300 border-slate-800/90 hover:text-white hover:border-sky-400/50'
            }`}
          >
            <Crosshair className="w-3.5 h-3.5 text-sky-300" />
            <span>{followSelectedBody ? 'Tracking Body' : 'Track Body'}</span>
          </button>
          )}

          {!interiorBodyId && scaleMode === 'true' && (
            <div className="px-3 py-1 rounded-xl bg-amber-950/80 border border-amber-400/50 text-amber-100 text-xs pointer-events-auto">
              🔭 Space is vast! At true AU orbital ratios, inner planets sit tight near the Sun while Neptune orbits 30× farther out.
            </div>
          )}
        </>
      )}

      {/* STARS REALM SELECTOR */}
      {realm === 'stars' && (
        <>
          <div className="flex items-center gap-1 bg-slate-950/75 backdrop-blur-md border border-slate-800/90 rounded-2xl p-1 pointer-events-auto">
            <button
              type="button"
              onClick={() => setStarsSubMode('spectral')}
              className={`px-3 py-1 rounded-xl text-xs font-semibold transition cursor-pointer ${
                starsSubMode === 'spectral'
                  ? 'bg-sky-500/30 text-white border border-sky-400/60'
                  : 'text-slate-300 hover:text-white border border-transparent'
              }`}
            >
              OBAFGKM Spectral Classes
            </button>
            <button
              type="button"
              onClick={() => setStarsSubMode('lifecycle')}
              className={`px-3 py-1 rounded-xl text-xs font-semibold transition cursor-pointer ${
                starsSubMode === 'lifecycle'
                  ? 'bg-purple-500/30 text-white border border-purple-400/60'
                  : 'text-slate-300 hover:text-white border border-transparent'
              }`}
            >
              4D Stellar Lifecycle
            </button>
          </div>

          {starsSubMode === 'spectral' ? (
            <div className="flex items-center gap-1 bg-slate-950/75 backdrop-blur-md border border-slate-800/90 rounded-2xl p-1 pointer-events-auto">
              {SPECTRAL_CLASSES.map((sc) => (
                <button
                  key={sc.letter}
                  type="button"
                  onClick={() => {
                    setSelectedSpectralLetter(sc.letter);
                    setInspectorOpen(true);
                  }}
                  className={`px-2.5 py-1 rounded-xl text-xs font-bold transition cursor-pointer ${
                    selectedSpectralLetter === sc.letter
                      ? 'bg-slate-800 text-white border border-sky-400'
                      : 'text-slate-300 hover:text-white border border-transparent'
                  }`}
                >
                  <span
                    className="inline-block w-2 h-2 rounded-full mr-1.5"
                    style={{ backgroundColor: sc.colorHex }}
                  />
                  {sc.letter}
                </button>
              ))}
            </div>
          ) : (
            <div className="flex items-center gap-1 bg-slate-950/75 backdrop-blur-md border border-slate-800/90 rounded-2xl p-1 pointer-events-auto">
              {LIFECYCLE_TRACKS.map((track) => (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => setSelectedLifecycleId(track.id)}
                  className={`px-3 py-1 rounded-xl text-xs font-semibold transition cursor-pointer ${
                    selectedLifecycleId === track.id
                      ? 'bg-purple-500/30 text-white border border-purple-400/70'
                      : 'text-slate-300 hover:text-white border border-transparent'
                  }`}
                >
                  {track.name}
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {/* CONSTELLATIONS REALM SELECTOR + EARTH 2D <-> 3D DEPTH TOGGLE */}
      {realm === 'constellations' && (
        <>
          <div
            role="group"
            aria-label="Constellation Set"
            className="flex items-center gap-1 bg-slate-950/75 backdrop-blur-md border border-slate-800/90 rounded-2xl p-1 pointer-events-auto"
          >
            <button
              type="button"
              aria-pressed={constellationSet === 'classic'}
              onClick={() => setConstellationSet('classic')}
              className={`px-2.5 py-1 rounded-xl text-xs font-semibold transition cursor-pointer ${
                constellationSet === 'classic'
                  ? 'bg-sky-500/30 text-white border border-sky-400/70'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              Sky Figures
            </button>
            <button
              type="button"
              aria-pressed={constellationSet === 'zodiac'}
              aria-label="Zodiac signs (12)"
              onClick={() => setConstellationSet('zodiac')}
              className={`px-2.5 py-1 rounded-xl text-xs font-semibold transition cursor-pointer ${
                constellationSet === 'zodiac'
                  ? 'bg-amber-500/25 text-amber-100 border border-amber-400/70'
                  : 'text-amber-200 border border-amber-400/35 hover:border-amber-400/70 hover:text-amber-100'
              }`}
            >
              <span className="mr-1" aria-hidden="true">
                ♈
              </span>
              Zodiac (12)
            </button>
          </div>

          <div className="flex items-center gap-1 overflow-x-auto max-w-full bg-slate-950/75 backdrop-blur-md border border-slate-800/90 rounded-2xl p-1 pointer-events-auto">
            {activeConstellations.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setSelectedConstellationId(c.id);
                  setInspectorOpen(true);
                }}
                className={`px-2.5 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                  selectedConstellationId === c.id
                    ? 'bg-sky-500/30 text-white border border-sky-400/70'
                    : 'text-slate-300 hover:text-white border border-transparent'
                }`}
              >
                {c.symbol ? (
                  <span className="mr-1 text-amber-200">{c.symbol}</span>
                ) : null}
                {c.name}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 bg-slate-950/75 backdrop-blur-md border border-slate-800/90 rounded-2xl p-1 pointer-events-auto">
            <button
              type="button"
              aria-pressed={figureAnimation}
              onClick={() => setFigureAnimation(!figureAnimation)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-semibold transition cursor-pointer ${
                figureAnimation
                  ? 'bg-amber-500/25 text-amber-100 border border-amber-400/60'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              <span aria-hidden="true">✦</span>
              <span>Motion {figureAnimation ? 'On' : 'Off'}</span>
            </button>
            <button
              type="button"
              onClick={() => setConstellation3DMode(false)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-semibold transition cursor-pointer ${
                !constellation3DMode
                  ? 'bg-sky-500/30 text-sky-100 border border-sky-400/60'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Earth 2D Sky</span>
            </button>
            <button
              type="button"
              onClick={() => setConstellation3DMode(true)}
              className={`px-2.5 py-1 rounded-xl text-xs font-semibold transition cursor-pointer ${
                constellation3DMode
                  ? 'bg-indigo-500/30 text-indigo-100 border border-indigo-400/60'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              3D Depth View
            </button>
          </div>
        </>
      )}

      {/* GALAXIES REALM (HUBBLE TUNING FORK) */}
      {realm === 'galaxies' && (
        <div className="flex items-center gap-1 overflow-x-auto max-w-full bg-slate-950/75 backdrop-blur-md border border-slate-800/90 rounded-2xl p-1 pointer-events-auto">
          {GALAXY_CLASSES.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => {
                setSelectedGalaxyId(g.id);
                setInspectorOpen(true);
              }}
              className={`px-2.5 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                selectedGalaxyId === g.id
                  ? 'bg-pink-500/30 text-white border border-pink-400/70'
                  : 'text-slate-300 hover:text-white border border-transparent'
              }`}
            >
              <span className="font-mono text-pink-300 mr-1">{g.hubbleCode}</span>
              {g.family === 'Barred Spiral' ? 'Milky Way (SBbc)' : g.family}
            </button>
          ))}
        </div>
      )}

      {/* 4D EVENT LAB SELECTOR + PHYSICS PARAMETERS */}
      {realm === 'events-lab' && (
        <>
          <div className="flex items-center gap-1 overflow-x-auto max-w-full bg-slate-950/75 backdrop-blur-md border border-slate-800/90 rounded-2xl p-1 pointer-events-auto">
            {COSMIC_EVENTS.map((ev) => (
              <button
                key={ev.id}
                type="button"
                onClick={() => {
                  setSelectedEventId(ev.id);
                  setInspectorOpen(true);
                  if (ev.id === 'solar-storm') cosmicSound.playSolarStorm();
                  if (ev.id === 'supernova') cosmicSound.playSupernova();
                }}
                className={`px-2.5 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                  selectedEventId === ev.id
                    ? 'bg-sky-500/30 text-white border border-sky-400/70'
                    : 'text-slate-300 hover:text-white border border-transparent'
                }`}
              >
                {ev.name}
              </button>
            ))}
          </div>

          {selectedEventId === 'solar-storm' && (
            <div className="flex flex-wrap items-center gap-2 px-3 py-1.5 rounded-2xl bg-slate-950/80 backdrop-blur-md border border-sky-500/40 pointer-events-auto text-xs sm:gap-2.5 sm:py-1">
              <label className="flex items-center gap-2 text-sky-200 font-medium">
                <span>CME Speed:</span>
                <input
                  type="range"
                  min={400}
                  max={1200}
                  step={50}
                  value={cmeSpeedKmS}
                  onChange={(e) => setCmeSpeedKmS(Number(e.target.value))}
                  className="w-24 accent-sky-400"
                />
                <span className="font-mono text-white">{cmeSpeedKmS} km/s</span>
              </label>
              <button
                type="button"
                onClick={() => {
                  setEventProgress(0);
                  setIsPlaying(true);
                  cosmicSound.playSolarStorm();
                }}
                className="flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-orange-500/30 border border-orange-400/70 text-orange-100 font-semibold hover:bg-orange-500/45 transition cursor-pointer"
              >
                <Flame className="w-3.5 h-3.5" />
                <span>Erupt CME!</span>
              </button>
            </div>
          )}

          {selectedEventId === 'galaxy-collision' && (
            <div className="flex items-center gap-1 p-1 rounded-2xl bg-slate-950/80 backdrop-blur-md border border-pink-500/40 pointer-events-auto text-xs">
              <button
                type="button"
                onClick={() => setGalaxyOutcome('merger')}
                className={`px-2.5 py-1 rounded-xl font-semibold transition cursor-pointer ${
                  galaxyOutcome === 'merger'
                    ? 'bg-pink-500/30 text-pink-100 border border-pink-400/70'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                50% Head-On Merger
              </button>
              <button
                type="button"
                onClick={() => setGalaxyOutcome('flyby')}
                className={`px-2.5 py-1 rounded-xl font-semibold transition cursor-pointer ${
                  galaxyOutcome === 'flyby'
                    ? 'bg-indigo-500/30 text-indigo-100 border border-indigo-400/70'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                50% Close Flyby (Hubble/Gaia)
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
