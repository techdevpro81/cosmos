import { useEffect, useMemo, useRef, useState } from 'react';
import { Compass, Layers, Orbit, Search, Star, X, Zap } from 'lucide-react';
import { CONSTELLATIONS } from '../data/constellationsData';
import { COSMIC_EVENTS } from '../data/eventsData';
import { GALAXY_CLASSES } from '../data/galaxiesData';
import { SOLAR_BODIES } from '../data/solarSystemData';
import { LIFECYCLE_TRACKS, SPECTRAL_CLASSES } from '../data/starsData';
import { ZODIAC_SIGNS } from '../data/zodiacData';
import { useObservatory } from '../state/observatoryStore';
import type { RealmId } from '../types/cosmos';
import { cosmicSound } from '../utils/soundEngine';

interface QuickJumpItem {
  key: string;
  label: string;
  subtitle: string;
  realmLabel: string;
  realm: RealmId;
  keywords: string;
  onSelect: () => void;
}

const REALM_ICON: Record<RealmId, typeof Orbit> = {
  'solar-system': Orbit,
  stars: Star,
  constellations: Compass,
  galaxies: Layers,
  'events-lab': Zap,
};

export function QuickJumpModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const {
    setRealm,
    setStarsSubMode,
    setSelectedBodyId,
    setSelectedSpectralLetter,
    setSelectedLifecycleId,
    setSelectedConstellationId,
    setConstellationSet,
    setSelectedGalaxyId,
    setSelectedEventId,
    setInspectorOpen,
    setIsPlaying,
  } = useObservatory();

  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const allItems = useMemo<QuickJumpItem[]>(() => {
    const items: QuickJumpItem[] = [];

    for (const body of SOLAR_BODIES) {
      items.push({
        key: `solar-${body.id}`,
        label: body.name,
        subtitle: body.category.replace('-', ' '),
        realmLabel: 'Solar System',
        realm: 'solar-system',
        keywords: `${body.name} ${body.category} solar system planet`,
        onSelect: () => {
          setRealm('solar-system');
          setSelectedBodyId(body.id);
          setInspectorOpen(true);
        },
      });
    }

    for (const spec of SPECTRAL_CLASSES) {
      items.push({
        key: `spec-${spec.letter}`,
        label: `Class ${spec.letter} Star — ${spec.label}`,
        subtitle: `${spec.tempRangeK} · e.g. ${spec.exampleStar}`,
        realmLabel: 'Stars',
        realm: 'stars',
        keywords: `class ${spec.letter} ${spec.label} ${spec.exampleStar} star spectral`,
        onSelect: () => {
          setRealm('stars');
          setStarsSubMode('spectral');
          setSelectedSpectralLetter(spec.letter);
          setInspectorOpen(true);
        },
      });
    }

    for (const track of LIFECYCLE_TRACKS) {
      items.push({
        key: `life-${track.id}`,
        label: track.name,
        subtitle: `4D Stellar Lifecycle (${track.initialMassLabel})`,
        realmLabel: 'Stars',
        realm: 'stars',
        keywords: `${track.name} lifecycle star birth supernova`,
        onSelect: () => {
          setRealm('stars');
          setStarsSubMode('lifecycle');
          setSelectedLifecycleId(track.id);
          setIsPlaying(true);
          setInspectorOpen(true);
        },
      });
    }

    for (const c of CONSTELLATIONS) {
      items.push({
        key: `const-${c.id}`,
        label: c.name,
        subtitle: c.nickname,
        realmLabel: 'Constellations',
        realm: 'constellations',
        keywords: `${c.name} ${c.nickname} constellation sky`,
        onSelect: () => {
          setRealm('constellations');
          setConstellationSet('classic');
          setSelectedConstellationId(c.id);
          setInspectorOpen(true);
        },
      });
    }

    for (const z of ZODIAC_SIGNS) {
      items.push({
        key: `zodiac-${z.id}`,
        label: `${z.symbol ?? ''} ${z.name}`.trim(),
        subtitle: `Zodiac · ${z.nickname}`,
        realmLabel: 'Constellations',
        realm: 'constellations',
        keywords: `${z.name} ${z.nickname} zodiac constellation`,
        onSelect: () => {
          setRealm('constellations');
          setConstellationSet('zodiac');
          setSelectedConstellationId(z.id);
          setInspectorOpen(true);
        },
      });
    }

    for (const g of GALAXY_CLASSES) {
      items.push({
        key: `galaxy-${g.id}`,
        label: `${g.name} (${g.hubbleCode})`,
        subtitle: `e.g. ${g.exampleName}`,
        realmLabel: 'Galaxies',
        realm: 'galaxies',
        keywords: `${g.name} ${g.hubbleCode} ${g.exampleName} galaxy`,
        onSelect: () => {
          setRealm('galaxies');
          setSelectedGalaxyId(g.id);
          setInspectorOpen(true);
        },
      });
    }

    for (const ev of COSMIC_EVENTS) {
      items.push({
        key: `event-${ev.id}`,
        label: ev.name,
        subtitle: ev.timescaleLabel,
        realmLabel: '4D Event Lab',
        realm: 'events-lab',
        keywords: `${ev.name} ${ev.subtitle} event 4d`,
        onSelect: () => {
          setRealm('events-lab');
          setSelectedEventId(ev.id);
          setInspectorOpen(true);
        },
      });
    }

    return items;
  }, [
    setConstellationSet,
    setInspectorOpen,
    setIsPlaying,
    setRealm,
    setSelectedBodyId,
    setSelectedConstellationId,
    setSelectedEventId,
    setSelectedGalaxyId,
    setSelectedLifecycleId,
    setSelectedSpectralLetter,
    setStarsSubMode,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 12);
    return allItems
      .filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.keywords.toLowerCase().includes(q),
      )
      .slice(0, 14);
  }, [allItems, query]);

  if (!open) return null;

  const choose = (item: QuickJumpItem) => {
    item.onSelect();
    cosmicSound.playSelectChime(1.15);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick Jump to Cosmic Object"
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/70 px-3 pt-16 backdrop-blur-sm sm:pt-24"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-indigo-500/40 bg-slate-950/95 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 border-b border-slate-800 px-3.5 py-2.5">
          <Search className="w-4 h-4 shrink-0 text-sky-300" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveIndex((i) =>
                  filtered.length ? (i + 1) % filtered.length : 0,
                );
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveIndex((i) =>
                  filtered.length
                    ? (i - 1 + filtered.length) % filtered.length
                    : 0,
                );
              } else if (e.key === 'Enter' && filtered[activeIndex]) {
                e.preventDefault();
                choose(filtered[activeIndex]);
              }
            }}
            placeholder="Jump to planet, star, constellation, galaxy, or event..."
            aria-label="Search cosmic objects"
            className="w-full bg-transparent text-sm text-white placeholder-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Quick Jump"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <ul className="max-h-72 overflow-y-auto p-1.5" role="listbox">
          {filtered.length === 0 ? (
            <li className="px-3 py-6 text-center text-xs text-slate-400">
              No matching cosmic objects found.
            </li>
          ) : (
            filtered.map((item, idx) => {
              const Icon = REALM_ICON[item.realm];
              const active = idx === activeIndex;
              return (
                <li key={item.key}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={active}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => choose(item)}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left transition cursor-pointer ${
                      active
                        ? 'bg-sky-500/20 text-white'
                        : 'text-slate-200 hover:bg-slate-900'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <Icon className="w-4 h-4 shrink-0 text-sky-300" />
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold sm:text-sm">
                          {item.label}
                        </div>
                        <div className="truncate text-[11px] text-slate-400">
                          {item.subtitle}
                        </div>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-md bg-slate-900 px-2 py-0.5 text-[10px] font-medium text-sky-300 border border-slate-800">
                      {item.realmLabel}
                    </span>
                  </button>
                </li>
              );
            })
          )}
        </ul>

        <div className="hidden sm:flex items-center justify-between border-t border-slate-800/80 px-3.5 py-2 text-[11px] text-slate-400">
          <span>↑↓ navigate · Enter jump · Esc close</span>
          <span>Shortcuts: 1–5 realms · Space play/pause · R reset</span>
        </div>
      </div>
    </div>
  );
}
