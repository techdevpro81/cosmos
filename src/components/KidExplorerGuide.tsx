import type { ReactNode } from 'react';
import { ArrowRight, Layers, Rocket, Sparkles } from 'lucide-react';
import { EarthScaleBadge } from './EarthScaleBadge';
import {
  LiveSpaceWeatherCard,
  UpcomingPlanetaryEventsCard,
} from './LiveEventsPanel';
import { CONSTELLATIONS } from '../data/constellationsData';
import { COSMIC_EVENTS } from '../data/eventsData';
import { GALAXY_CLASSES } from '../data/galaxiesData';
import { SOLAR_BODIES } from '../data/solarSystemData';
import { LIFECYCLE_TRACKS, SPECTRAL_CLASSES } from '../data/starsData';
import { ZODIAC_SIGNS } from '../data/zodiacData';
import { useObservatory } from '../state/observatoryStore';
import { cosmicSound } from '../utils/soundEngine';

const BODY_EMOJI: Record<string, string> = {
  sun: '☀️',
  mercury: '☿️',
  venus: '♀️',
  earth: '🌍',
  mars: '🔴',
  jupiter: '🟠',
  saturn: '🪐',
  uranus: '🔵',
  neptune: '🔷',
  pluto: '🤍',
  comet: '☄️',
};

function BigAction({
  onClick,
  children,
  tone,
}: {
  onClick: () => void;
  children: ReactNode;
  tone: 'primary' | 'secondary';
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold transition cursor-pointer ${
        tone === 'primary'
          ? 'bg-gradient-to-r from-amber-400 to-orange-400 text-slate-950 shadow-lg shadow-amber-500/25 hover:from-amber-300 hover:to-orange-300'
          : 'bg-slate-900 border border-slate-700 text-slate-200 hover:border-amber-400/70 hover:text-white'
      }`}
    >
      {children}
    </button>
  );
}

function FactChip({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-slate-900/80 border border-slate-800 px-3 py-2">
      <div className="text-[11px] uppercase tracking-wide text-slate-400">
        {label}
      </div>
      <div className="text-base font-bold text-white">{value}</div>
    </div>
  );
}

/**
 * Young Explorer experience: one story at a time, big type, one big button,
 * and a "next stop" that moves through the sky instead of a data table.
 */
export function KidExplorerGuide() {
  const {
    realm,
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
    selectedZodiacPartId,
    setSelectedZodiacPartId,
    constellationSet,
    selectedGalaxyId,
    setSelectedGalaxyId,
    selectedEventId,
    setSelectedEventId,
    lifecycleProgress,
    setLifecycleProgress,
    eventProgress,
    openInterior,
    setInspectorOpen,
    setIsPlaying,
  } = useObservatory();

  const chipRow = (items: { label: string; value: string }[]) => (
    <div className="grid grid-cols-2 gap-2">
      {items.map((item) => (
        <FactChip key={item.label} {...item} />
      ))}
    </div>
  );

  if (realm === 'solar-system') {
    const index = Math.max(
      0,
      SOLAR_BODIES.findIndex((b) => b.id === selectedBodyId),
    );
    const body = SOLAR_BODIES[index] ?? SOLAR_BODIES[3];
    const next = SOLAR_BODIES[(index + 1) % SOLAR_BODIES.length];

    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="text-4xl leading-none" aria-hidden="true">
            {BODY_EMOJI[body.id] ?? '🪐'}
          </span>
          <div>
            <div className="text-xs font-bold uppercase tracking-widest text-amber-300">
              {body.category.replace('-', ' ')}
            </div>
            <h2 className="text-2xl font-black text-white">{body.name}</h2>
          </div>
        </div>

        <p className="text-base leading-relaxed text-slate-100">
          {body.copy.kid}
        </p>

        <div className="rounded-2xl bg-amber-500/15 border border-amber-400/40 p-3 text-sm text-amber-100">
          <span className="font-bold">Fun idea: </span>
          {body.copy.analogy}
        </div>

        <EarthScaleBadge body={body} />

        {chipRow([
          { label: body.name === 'Sun' ? 'Across' : 'Width', value: `${body.diameterKm.toLocaleString()} km` },
          { label: 'Moons', value: `${body.moonsCount}` },
        ])}

        <BigAction
          tone="primary"
          onClick={() => {
            openInterior(body.id);
            cosmicSound.playSelectChime(0.85);
          }}
        >
          <Layers className="w-4 h-4" />
          Drill In: See the Inside of {body.name}
        </BigAction>

        <BigAction
          tone="secondary"
          onClick={() => {
            setSelectedBodyId(next.id);
            cosmicSound.playSelectChime(1.05);
          }}
        >
          Next stop: {next.name}
          <ArrowRight className="w-4 h-4" />
        </BigAction>

        <UpcomingPlanetaryEventsCard />
      </div>
    );
  }

  if (realm === 'stars') {
    if (starsSubMode === 'spectral') {
      const index = Math.max(
        0,
        SPECTRAL_CLASSES.findIndex((s) => s.letter === selectedSpectralLetter),
      );
      const sc = SPECTRAL_CLASSES[index] ?? SPECTRAL_CLASSES[4];
      const next = SPECTRAL_CLASSES[(index + 1) % SPECTRAL_CLASSES.length];
      return (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="text-4xl leading-none" aria-hidden="true">⭐</span>
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-amber-300">
                Star Family {sc.letter}
              </div>
              <h2 className="text-2xl font-black text-white">{sc.label}</h2>
            </div>
          </div>
          <p className="text-base leading-relaxed text-slate-100">{sc.copy.kid}</p>
          <div className="rounded-2xl bg-amber-500/15 border border-amber-400/40 p-3 text-sm text-amber-100">
            <span className="font-bold">Think of it like: </span>
            {sc.copy.analogy}
          </div>
        {chipRow([
            { label: 'Heat', value: sc.tempRangeK },
            { label: 'How long it lives', value: sc.lifespanSummary },
          ])}
          <BigAction
            tone="primary"
            onClick={() => {
              setSelectedSpectralLetter(next.letter);
              cosmicSound.playSelectChime(1.1);
            }}
          >
            Next star family: {next.letter}
            <ArrowRight className="w-4 h-4" />
          </BigAction>
          <BigAction
            tone="secondary"
            onClick={() => {
              // Jump into the lifecycle view at the collapsing-cloud stage and play it
              setStarsSubMode('lifecycle');
              setLifecycleProgress(0);
              setIsPlaying(true);
              setInspectorOpen(true);
              cosmicSound.playSelectChime(0.9);
            }}
          >
            <Sparkles className="w-4 h-4" />
            Watch a star being born
          </BigAction>
        </div>
      );
    }

    const track =
      LIFECYCLE_TRACKS.find((t) => t.id === selectedLifecycleId) ??
      LIFECYCLE_TRACKS[0];
    const stageIndex = Math.min(
      track.stages.length - 1,
      Math.floor(lifecycleProgress * track.stages.length),
    );
    const stage = track.stages[stageIndex];
    const otherTrack = LIFECYCLE_TRACKS.find((t) => t.id !== track.id) ?? track;

    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="text-4xl leading-none" aria-hidden="true">✨</span>
          <div>
            <div className="text-xs font-bold uppercase tracking-widest text-amber-300">
              Star life story
            </div>
            <h2 className="text-2xl font-black text-white">{stage.title}</h2>
          </div>
        </div>
        <p className="text-base leading-relaxed text-slate-100">
          {stage.copy.kid}
        </p>
        {chipRow([
          { label: 'How long', value: stage.durationLabel },
          { label: 'Star size', value: track.initialMassLabel },
        ])}
        <BigAction
          tone="primary"
          onClick={() => setSelectedLifecycleId(otherTrack.id)}
        >
          Try the {otherTrack.name.split(' (')[0]} story
          <ArrowRight className="w-4 h-4" />
        </BigAction>
      </div>
    );
  }

  if (realm === 'constellations') {
    const set = constellationSet === 'zodiac' ? ZODIAC_SIGNS : CONSTELLATIONS;
    const index = Math.max(
      0,
      set.findIndex((c) => c.id === selectedConstellationId),
    );
    const c = set[index] ?? set[0];
    const next = set[(index + 1) % set.length];

    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="text-5xl leading-none text-amber-200" aria-hidden="true">
            {c.symbol ?? '✨'}
          </span>
          <div>
            <div className="text-xs font-bold uppercase tracking-widest text-amber-300">
              {c.nickname}
            </div>
            <h2 className="text-2xl font-black text-white">{c.name}</h2>
            {c.dateRange && (
              <div className="text-xs font-semibold text-amber-200/90">
                {c.dateRange}
              </div>
            )}
          </div>
        </div>
        <p className="text-base leading-relaxed text-slate-100">{c.copy.kid}</p>
        <div className="rounded-2xl bg-amber-500/15 border border-amber-400/40 p-3 text-sm text-amber-100">
          <span className="font-bold">Sky secret: </span>
          {c.copy.analogy}
        </div>
        {chipRow([
          { label: 'Best time', value: c.bestSeason },
          { label: 'Stars drawn', value: `${c.stars.length}` },
          ...(c.zodiacFacts
            ? [
                {
                  label: 'Element',
                  value: `${c.zodiacFacts.element} • ${c.zodiacFacts.modality}`,
                },
                { label: 'Ruler', value: c.zodiacFacts.ruler },
              ]
            : []),
        ])}

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-2.5">
          <div className="text-[11px] font-bold uppercase tracking-widest text-sky-300">
            Parts of the figure
          </div>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Tap a part to find it glowing in the sky.
          </p>
          <div className="mt-1.5 space-y-1">
            {c.stars.map((star) => {
              const active = selectedZodiacPartId === star.id;
              return (
                <button
                  key={star.id}
                  type="button"
                  onClick={() =>
                    setSelectedZodiacPartId(active ? null : star.id)
                  }
                  aria-pressed={active}
                  className={`flex w-full items-start gap-2 rounded-xl border px-2 py-1.5 text-left text-xs transition cursor-pointer ${
                    active
                      ? 'border-amber-400/70 bg-amber-500/15 text-white'
                      : 'border-transparent text-slate-200 hover:bg-slate-800/70'
                  }`}
                >
                  <span
                    className="mt-1 h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: star.colorHex }}
                  />
                  <span>
                    <span className="font-semibold">{star.name}</span>
                    <span className="text-slate-400"> — {star.role}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {c.zodiacFacts && (
          <div className="rounded-2xl bg-sky-500/15 border border-sky-400/35 p-3 text-sm text-sky-100">
            <div className="text-[11px] font-bold uppercase tracking-widest text-sky-300">
              Story of the stars
            </div>
            <p className="mt-0.5 text-slate-100">{c.zodiacFacts.myth}</p>
          </div>
        )}
        <BigAction
          tone="primary"
          onClick={() => {
            setSelectedConstellationId(next.id);
            cosmicSound.playSelectChime(1.1);
          }}
        >
          Next sign: {next.symbol ? `${next.symbol} ` : ''}
          {next.name}
          <ArrowRight className="w-4 h-4" />
        </BigAction>
      </div>
    );
  }

  if (realm === 'galaxies') {
    const index = Math.max(
      0,
      GALAXY_CLASSES.findIndex((g) => g.id === selectedGalaxyId),
    );
    const g = GALAXY_CLASSES[index] ?? GALAXY_CLASSES[0];
    const next = GALAXY_CLASSES[(index + 1) % GALAXY_CLASSES.length];
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="text-4xl leading-none" aria-hidden="true">🌀</span>
          <div>
            <div className="text-xs font-bold uppercase tracking-widest text-amber-300">
              Galaxy shape {g.hubbleCode}
            </div>
            <h2 className="text-2xl font-black text-white">{g.name}</h2>
          </div>
        </div>
        <p className="text-base leading-relaxed text-slate-100">{g.copy.kid}</p>
        <div className="rounded-2xl bg-amber-500/15 border border-amber-400/40 p-3 text-sm text-amber-100">
          <span className="font-bold">Picture this: </span>
          {g.copy.analogy}
        </div>
        {chipRow([
          { label: 'Famous one', value: g.exampleName },
          { label: 'Making stars', value: g.starFormationRate },
        ])}
        <BigAction
          tone="primary"
          onClick={() => setSelectedGalaxyId(next.id)}
        >
          Next galaxy shape
          <ArrowRight className="w-4 h-4" />
        </BigAction>
      </div>
    );
  }

  const ev =
    COSMIC_EVENTS.find((item) => item.id === selectedEventId) ?? COSMIC_EVENTS[0];
  const currentStage =
    ev.stages[
      Math.min(
        ev.stages.length - 1,
        Math.floor(eventProgress * ev.stages.length),
      )
    ];
  const nextEvent =
    COSMIC_EVENTS[
      (COSMIC_EVENTS.findIndex((item) => item.id === ev.id) + 1) %
        COSMIC_EVENTS.length
    ];

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <span className="text-4xl leading-none" aria-hidden="true">⚡</span>
        <div>
          <div className="text-xs font-bold uppercase tracking-widest text-amber-300">
            {ev.timescaleLabel}
          </div>
          <h2 className="text-2xl font-black text-white">{ev.name}</h2>
        </div>
      </div>
      <p className="text-base leading-relaxed text-slate-100">{ev.copy.kid}</p>
      <div className="rounded-2xl bg-sky-500/15 border border-sky-400/40 p-3">
        <div className="text-[11px] font-bold uppercase tracking-widest text-sky-300">
          Happening right now
        </div>
        <div className="text-sm font-bold text-white">{currentStage.title}</div>
        <p className="mt-1 text-sm text-slate-200">{currentStage.copy.kid}</p>
      </div>
      <BigAction
        tone="primary"
        onClick={() => {
          setSelectedEventId(nextEvent.id);
          setIsPlaying(true);
          cosmicSound.playSelectChime(1.1);
        }}
      >
        <Rocket className="w-4 h-4" />
        Next cosmic event: {nextEvent.name}
      </BigAction>

      {ev.id === 'solar-storm' && <LiveSpaceWeatherCard />}
    </div>
  );
}
