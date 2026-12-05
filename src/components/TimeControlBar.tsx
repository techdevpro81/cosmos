import { Pause, Play, Radio, RotateCcw } from 'lucide-react';
import { COSMIC_EVENTS } from '../data/eventsData';
import { LIFECYCLE_TRACKS } from '../data/starsData';
import { useObservatory } from '../state/observatoryStore';
import {
  getEventStageAtProgress,
  getLifecycleStageAtProgress,
} from '../utils/orbitalMath';

const SPEED_OPTIONS = [0.25, 1, 4, 15];

// Same four speeds, described the way each audience actually thinks about them
const KID_SPEED_LABELS: Record<number, string> = {
  0.25: 'Snail',
  1: 'Cruise',
  4: 'Fast',
  15: 'Warp',
};

export function TimeControlBar() {
  const {
    realm,
    audienceLevel,
    starsSubMode,
    setStarsSubMode,
    isPlaying,
    setIsPlaying,
    setIsScrubbing,
    timeSpeed,
    setTimeSpeed,
    simDays,
    setSimDays,
    liveSkyDate,
    setLiveSkyDate,
    constellationYears,
    setConstellationYears,
    selectedLifecycleId,
    lifecycleProgress,
    setLifecycleProgress,
    selectedEventId,
    eventProgress,
    setEventProgress,
    galaxyOutcome,
    interiorBodyId,
    resetCurrentTimeline,
  } = useObservatory();

  const earthYears = (simDays / 365.2).toFixed(2);

  const currentEvent =
    COSMIC_EVENTS.find((e) => e.id === selectedEventId) ?? COSMIC_EVENTS[0];
  const currentEventStage = getEventStageAtProgress(currentEvent, eventProgress);

  const currentTrack =
    LIFECYCLE_TRACKS.find((t) => t.id === selectedLifecycleId) ??
    LIFECYCLE_TRACKS[0];
  const currentLifecycleStage = getLifecycleStageAtProgress(
    currentTrack,
    lifecycleProgress,
  );

  const isStaticSpectralView = realm === 'stars' && starsSubMode === 'spectral';

  // The 4D clock drives orbits and events, neither of which is on screen inside a cutaway.
  if (interiorBodyId) {
    return (
      <footer
        aria-label="Interior View"
        className="relative z-20 flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-indigo-500/30 bg-slate-950/85 px-3 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] backdrop-blur-xl"
      >
        <span className="text-xs font-mono text-sky-300">
          Interior cutaway • true radius proportions
        </span>
        <span className="hidden text-xs text-slate-400 sm:inline">
          Drag to orbit the slice • Return to orbit to scrub time
        </span>
      </footer>
    );
  }

  return (
    <footer
      aria-label="4D Spacetime Controls"
      className="relative z-20 shrink-0 px-3 py-2.5 bg-slate-950/85 backdrop-blur-xl border-t border-indigo-500/30 flex flex-wrap items-center justify-between gap-3"
    >
      {/* Play / Pause / Reset + Speed Multipliers */}
      <div className="flex items-center gap-1.5">
        {isStaticSpectralView ? (
          <button
            type="button"
            onClick={() => {
              setStarsSubMode('lifecycle');
              setIsPlaying(true);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-500 hover:bg-purple-400 text-slate-950 font-bold text-xs transition cursor-pointer shadow-md shadow-purple-500/25"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Play 4D Lifecycle</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              if (!isPlaying && liveSkyDate) {
                setLiveSkyDate(null);
              }
              setIsPlaying(!isPlaying);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs transition cursor-pointer shadow-md shadow-sky-500/25"
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                <span>Pause 4D</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                <span>Play 4D</span>
              </>
            )}
          </button>
        )}

        <button
          type="button"
          onClick={resetCurrentTimeline}
          title="Reset 4D Timeline"
          className="p-1.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 hover:text-white transition cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>

        <div className="hidden sm:flex items-center gap-1 ml-1 bg-slate-900/90 border border-slate-800 rounded-xl p-0.5">
          {SPEED_OPTIONS.map((spd) => (
            <button
              key={spd}
              type="button"
              onClick={() => setTimeSpeed(spd)}
              className={`px-2 py-0.5 rounded-lg text-xs font-mono transition cursor-pointer ${
                timeSpeed === spd
                  ? 'bg-indigo-500/35 text-indigo-100 border border-indigo-400/60'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {audienceLevel === 'kid'
                ? KID_SPEED_LABELS[spd] ?? `${spd}x`
                : `${spd}x`}
            </button>
          ))}
        </div>
      </div>

      {/* Realm-Specific 4D Scrubber */}
      <div className="flex-1 min-w-[220px] flex items-center gap-3">
        {realm === 'solar-system' && (
          <>
            <button
              type="button"
              onClick={() => setLiveSkyDate(liveSkyDate ? null : new Date())}
              aria-pressed={Boolean(liveSkyDate)}
              title="Align planets to their real-time positions right now"
              className={`flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-semibold border transition cursor-pointer whitespace-nowrap ${
                liveSkyDate
                  ? 'bg-emerald-500/25 border-emerald-400/70 text-emerald-200'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:text-white hover:border-sky-400/60'
              }`}
            >
              <Radio className="w-3 h-3" />
              <span>{liveSkyDate ? 'Live UTC' : 'Live Now'}</span>
            </button>
            <span className="text-xs font-mono text-sky-300 whitespace-nowrap">
              {liveSkyDate
                ? liveSkyDate.toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })
                : `Day ${Math.round(simDays).toLocaleString()} (${earthYears} Earth yr)`}
            </span>
            <input
              aria-label="Solar System 4D Orbital Time Scrubber"
              type="range"
              min={0}
              max={90560}
              step={10}
              value={Math.min(90560, Math.max(0, simDays))}
              onPointerDown={() => setIsScrubbing(true)}
              onPointerUp={() => setIsScrubbing(false)}
              onBlur={() => setIsScrubbing(false)}
              onChange={(e) => setSimDays(Number(e.target.value))}
              className="w-full accent-sky-400 cursor-pointer"
            />
          </>
        )}

        {realm === 'stars' && (
          <>
            <span className="text-xs font-mono text-purple-300 whitespace-nowrap">
              {starsSubMode === 'lifecycle'
                ? currentLifecycleStage.title
                : 'Drag slider to scrub 4D Stellar Evolution'}
            </span>
            <input
              aria-label="Stellar Evolution 4D Scrubber"
              type="range"
              min={0}
              max={1}
              step={0.005}
              value={lifecycleProgress}
              onPointerDown={() => setIsScrubbing(true)}
              onPointerUp={() => setIsScrubbing(false)}
              onBlur={() => setIsScrubbing(false)}
              onChange={(e) => {
                if (starsSubMode !== 'lifecycle') setStarsSubMode('lifecycle');
                setLifecycleProgress(Number(e.target.value));
              }}
              className="w-full accent-purple-400 cursor-pointer"
            />
          </>
        )}

        {realm === 'constellations' && (
          <>
            <span className="text-xs font-mono text-indigo-300 whitespace-nowrap">
              4D Sky Epoch:{' '}
              {constellationYears === 0
                ? 'Today (Year 0)'
                : `${constellationYears > 0 ? '+' : ''}${Math.round(
                    constellationYears,
                  ).toLocaleString()} yr`}
            </span>
            <input
              aria-label="Constellation Proper Motion ±100,000 Year Scrubber"
              type="range"
              min={-100000}
              max={100000}
              step={1000}
              value={constellationYears}
              onPointerDown={() => setIsScrubbing(true)}
              onPointerUp={() => setIsScrubbing(false)}
              onBlur={() => setIsScrubbing(false)}
              onChange={(e) => setConstellationYears(Number(e.target.value))}
              className="w-full accent-indigo-400 cursor-pointer"
            />
          </>
        )}

        {realm === 'galaxies' && (
          <div className="text-xs text-slate-300">
            Drag to inspect 3D galactic structure from face-on to edge-on • Our
            Sun takes{' '}
            <span className="font-mono text-pink-300">~230 million years</span>{' '}
            for 1 Galactic Year!
          </div>
        )}

        {realm === 'events-lab' && (
          <>
            <span className="text-xs font-mono text-sky-300 whitespace-nowrap">
              {selectedEventId === 'galaxy-collision'
                ? `+${(eventProgress * 10).toFixed(1)} Billion Yr (${
                    galaxyOutcome === 'merger' ? 'Merger' : 'Flyby'
                  })`
                : currentEventStage.timeLabel}
            </span>
            <input
              aria-label="4D Cosmic Event Timeline Scrubber"
              type="range"
              min={0}
              max={1}
              step={0.005}
              value={eventProgress}
              onPointerDown={() => setIsScrubbing(true)}
              onPointerUp={() => setIsScrubbing(false)}
              onBlur={() => setIsScrubbing(false)}
              onChange={(e) => setEventProgress(Number(e.target.value))}
              className="w-full accent-sky-400 cursor-pointer"
            />
          </>
        )}
      </div>
    </footer>
  );
}
