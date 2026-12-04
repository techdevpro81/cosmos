import { useState, type ReactNode } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Orbit,
  Sparkles,
  Star,
} from 'lucide-react';
import type { ConstellationData } from '../types/cosmos';
import { ZODIAC_SIGNS } from '../data/zodiacData';
import { useObservatory } from '../state/observatoryStore';
import { cosmicSound } from '../utils/soundEngine';

function formatRa(raDeg: number) {
  const hours = (((raDeg / 15) % 24) + 24) % 24;
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return `${h}h ${String(m).padStart(2, '0')}m`;
}

function formatDec(decDeg: number) {
  const sign = decDeg < 0 ? '−' : '+';
  const abs = Math.abs(decDeg);
  const d = Math.floor(abs);
  const m = Math.round((abs - d) * 60);
  return `${sign}${d}° ${String(m).padStart(2, '0')}′`;
}

function Fold({
  title,
  hint,
  children,
  defaultOpen = true,
}: {
  title: string;
  hint?: string;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/60">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 px-2.5 py-2 text-left cursor-pointer"
      >
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
          {title}
          {hint && (
            <span className="ml-1.5 font-mono text-[10px] normal-case tracking-normal text-slate-500">
              {hint}
            </span>
          )}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>
      {open && <div className="space-y-1.5 px-2.5 pb-2.5">{children}</div>}
    </div>
  );
}

function Fact({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="rounded-lg bg-slate-950/70 border border-slate-800 px-2 py-1.5">
      <div className="text-[10px] uppercase tracking-wide text-slate-500">{label}</div>
      <div className="break-words text-xs font-semibold leading-snug text-white">
        {value}
      </div>
    </div>
  );
}

export function ZodiacBreakdown({ sign }: { sign: ConstellationData }) {
  const {
    selectedZodiacPartId,
    setSelectedZodiacPartId,
    setSelectedConstellationId,
  } = useObservatory();

  const facts = sign.zodiacFacts;
  const brightest = [...sign.stars].sort((a, b) => a.magnitude - b.magnitude)[0];
  const nearest = [...sign.stars].sort((a, b) => a.distanceLy - b.distanceLy)[0];
  const farthest = [...sign.stars].sort((a, b) => b.distanceLy - a.distanceLy)[0];
  const maxLy = Math.max(...sign.stars.map((s) => s.distanceLy), 100);

  const index = ZODIAC_SIGNS.findIndex((s) => s.id === sign.id);
  const prev = ZODIAC_SIGNS[(index - 1 + ZODIAC_SIGNS.length) % ZODIAC_SIGNS.length];
  const next = ZODIAC_SIGNS[(index + 1) % ZODIAC_SIGNS.length];

  const areaRank = facts
    ? [...ZODIAC_SIGNS]
        .filter((s) => s.zodiacFacts)
        .sort((a, b) => (a.zodiacFacts!.areaSqDeg ?? 0) - (b.zodiacFacts!.areaSqDeg ?? 0))
        .findIndex((s) => s.id === sign.id) + 1
    : 0;

  return (
    <div className="space-y-3">
      <div>
        <div className="text-xs font-mono text-sky-300">
          {sign.nickname} • {sign.hemisphere}
        </div>
        <div className="flex items-center gap-2">
          {sign.symbol && (
            <span className="text-2xl leading-none text-amber-300">{sign.symbol}</span>
          )}
          <h2 className="text-xl font-bold text-white">{sign.name}</h2>
        </div>
        {sign.dateRange && (
          <div className="text-xs font-semibold text-amber-200/90">
            {sign.dateRange} • ecliptic {sign.eclipticLonDeg}°
          </div>
        )}
      </div>

      {/* Identity at a glance */}
      {facts && (
        <div className="grid grid-cols-2 gap-1.5">
          <Fact label="Element" value={facts.element} />
          <Fact label="Modality" value={facts.modality} />
          <Fact label="Ruler" value={facts.ruler} />
          <Fact
            label="IAU area"
            value={`${facts.areaSqDeg.toLocaleString()} deg²`}
          />
        </div>
      )}

      {/* Figure anatomy: every drawn star is a part you can open */}
      <Fold
        title="Anatomy of the figure"
        hint={`${sign.stars.length} parts • tap one`}
      >
        <div className="space-y-1">
          {sign.stars.map((star) => {
            const open = selectedZodiacPartId === star.id;
            const isBrightest = brightest?.id === star.id;
            return (
              <div key={star.id}>
                <button
                  type="button"
                  onClick={() => setSelectedZodiacPartId(open ? null : star.id)}
                  aria-expanded={open}
                  className={`flex w-full items-center gap-2 rounded-lg border px-2 py-1.5 text-left transition cursor-pointer ${
                    open
                      ? 'border-amber-400/70 bg-amber-500/15'
                      : 'border-slate-800 bg-slate-950/60 hover:border-slate-600'
                  }`}
                >
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: star.colorHex }}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1 text-xs font-semibold text-white">
                      {star.name}
                      {isBrightest && (
                        <Star className="h-3 w-3 fill-amber-300 text-amber-300" />
                      )}
                    </span>
                    <span className="block truncate text-[11px] text-slate-400">
                      {star.role}
                    </span>
                  </span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform ${
                      open ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {open && (
                  <div className="mt-1 space-y-1.5 rounded-lg border border-slate-800 bg-slate-950/80 p-2">
                    <div className="text-[11px] leading-relaxed text-slate-300">
                      {star.role}
                      {isBrightest ? ' — the brightest star in the sign.' : '.'}
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <Fact label="Right ascension" value={formatRa(star.raDeg)} />
                      <Fact label="Declination" value={formatDec(star.decDeg)} />
                      <Fact label="Distance" value={`${star.distanceLy} ly`} />
                      <Fact label="Apparent magnitude" value={star.magnitude.toFixed(2)} />
                      <Fact label="Spectral type" value={star.spectralType} />
                      <Fact
                        label="Proper motion"
                        value={`${star.driftPer100kYr[0].toFixed(1)}°, ${star.driftPer100kYr[1].toFixed(1)}° / 100 kyr`}
                      />
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.max(6, (star.distanceLy / maxLy) * 100)}%`,
                          backgroundColor: star.colorHex,
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <div className="grid grid-cols-2 gap-1.5 pt-0.5">
          <Fact label="Brightest" value={brightest?.name ?? '—'} />
          <Fact label="Nearest" value={`${nearest?.name ?? '—'} (${nearest?.distanceLy} ly)`} />
          <Fact
            label="Farthest"
            value={`${farthest?.name ?? '—'} (${farthest?.distanceLy} ly)`}
          />
          <Fact
            label="Depth spread"
            value={`${Math.round((farthest?.distanceLy ?? 0) - (nearest?.distanceLy ?? 0))} ly`}
          />
        </div>
      </Fold>

      <Fold title="Sign profile" hint="what this sector is" defaultOpen={false}>
        <p className="text-xs leading-relaxed text-slate-200">{sign.copy.adult}</p>
        <div className="rounded-lg bg-sky-500/15 border border-sky-400/35 px-2 py-1.5 text-xs text-sky-100">
          <strong>Perspective secret: </strong>
          {sign.copy.analogy}
        </div>
        {facts && (
          <div className="grid grid-cols-2 gap-1.5 pt-0.5">
            <Fact label="Abbreviation" value={facts.iauAbbrev} />
            <Fact label="Size rank" value={`${areaRank} of 12 in the zodiac`} />
            <Fact label="Best season" value={sign.bestSeason} />
            <Fact
              label="Ecliptic sector"
              value={
                sign.eclipticLonDeg !== undefined
                  ? `${sign.eclipticLonDeg - 15}°–${sign.eclipticLonDeg + 15}°`
                  : '—'
              }
            />
          </div>
        )}
      </Fold>

      {facts && facts.deepSky.length > 0 && (
        <Fold title="Deep-sky objects" hint={`${facts.deepSky.length} inside`} defaultOpen={false}>
          {facts.deepSky.map((object) => (
            <div
              key={object.name}
              className="rounded-lg border border-slate-800 bg-slate-950/60 px-2 py-1.5"
            >
              <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-200">
                <Orbit className="h-3 w-3" />
                {object.name}
              </div>
              <p className="mt-0.5 text-[11px] leading-relaxed text-slate-300">
                {object.note}
              </p>
            </div>
          ))}
        </Fold>
      )}

      {facts && (
        <Fold title="The myth" defaultOpen={false}>
          <p className="text-xs leading-relaxed text-amber-100/90">{facts.myth}</p>
        </Fold>
      )}

      {/* Drill through the zodiac without hunting the ribbon */}
      <div className="flex items-center gap-1.5 pt-0.5">
        <button
          type="button"
          onClick={() => {
            setSelectedConstellationId(prev.id);
            cosmicSound.playSelectChime(0.9);
          }}
          className="flex flex-1 items-center justify-center gap-1 rounded-xl border border-slate-700 bg-slate-900/80 px-2 py-1.5 text-[11px] font-semibold text-slate-200 transition hover:border-sky-400/70 hover:text-white cursor-pointer"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          {prev.symbol} {prev.name}
        </button>
        <button
          type="button"
          onClick={() => {
            setSelectedConstellationId(next.id);
            cosmicSound.playSelectChime(1.05);
          }}
          className="flex flex-1 items-center justify-center gap-1 rounded-xl border border-slate-700 bg-slate-900/80 px-2 py-1.5 text-[11px] font-semibold text-slate-200 transition hover:border-sky-400/70 hover:text-white cursor-pointer"
        >
          {next.symbol} {next.name}
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>

      <p className="flex items-center gap-1 text-[10px] text-slate-500">
        <Sparkles className="h-3 w-3" />
        Tap a star in the sky too — its part opens here.
      </p>
    </div>
  );
}
