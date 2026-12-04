import {
  Award,
  Compass,
  GraduationCap,
  HelpCircle,
  Layers,
  Orbit,
  Rocket,
  RotateCcw,
  Search,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { FIELD_TRIP_MISSIONS } from '../data/missionsData';
import { useObservatory } from '../state/observatoryStore';
import type { RealmId } from '../types/cosmos';
import { cosmicSound } from '../utils/soundEngine';

const REALM_TABS: {
  id: RealmId;
  label: string;
  shortLabel: string;
  icon: typeof Orbit;
}[] = [
  { id: 'solar-system', label: 'Solar System', shortLabel: 'Solar', icon: Orbit },
  { id: 'stars', label: 'Stars', shortLabel: 'Stars', icon: Star },
  { id: 'constellations', label: 'Constellations', shortLabel: 'Sky', icon: Compass },
  { id: 'galaxies', label: 'Galaxies', shortLabel: 'Galaxy', icon: Layers },
  { id: 'events-lab', label: '4D Event Lab', shortLabel: 'Events', icon: Zap },
];

export function TopNavHud({
  onOpenQuickJump,
  onOpenGuide,
}: {
  onOpenQuickJump?: () => void;
  onOpenGuide?: () => void;
}) {
  const {
    realm,
    setRealm,
    audienceLevel,
    setAudienceLevel,
    fieldTripsOpen,
    setFieldTripsOpen,
    completedMissions,
    soundEnabled,
    setSoundEnabled,
    requestCameraReset,
  } = useObservatory();

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    cosmicSound.setEnabled(next);
    if (next) {
      cosmicSound.playSelectChime(1.25);
    }
  };

  return (
    <header
      className="relative z-20 grid grid-cols-[auto_1fr_auto] items-center gap-x-2 gap-y-1.5 border-b border-indigo-500/25 bg-slate-950/75 px-2.5 pb-2 pt-[max(0.5rem,env(safe-area-inset-top))] backdrop-blur-xl sm:flex sm:flex-wrap sm:justify-between sm:gap-2 sm:px-3 sm:py-2.5"
    >
      {/* Brand Title */}
      <div className="col-start-1 row-start-1 flex min-w-0 items-center gap-2.5">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500 via-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
          <Sparkles className="w-5 h-5 text-white" />
        </div>
        <div className="min-w-0">
          <h1 className="text-sm sm:text-base font-bold tracking-tight text-white leading-none">
            Cosmos 4D
          </h1>
          <p className="text-[12px] text-sky-300/85 hidden sm:block">
            Interactive Space &amp; Time Observatory
          </p>
        </div>
      </div>

      {/* Five Cosmic Realm Tabs */}
      <nav
        aria-label="Cosmic Realms"
        className="col-span-3 row-start-2 flex w-full items-center gap-0.5 overflow-x-auto py-0.5 sm:order-2 sm:w-auto sm:gap-1"
      >
        {REALM_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = realm === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              aria-label={tab.label}
              title={tab.label}
              onClick={() => {
                setRealm(tab.id);
                cosmicSound.playSelectChime(1.0);
              }}
              className={`flex min-w-0 flex-1 items-center justify-center gap-1 rounded-xl px-1.5 py-1.5 text-[11px] font-semibold transition cursor-pointer sm:flex-none sm:gap-1.5 sm:px-3 sm:text-xs ${
                active
                  ? 'bg-sky-500/25 text-white border border-sky-400/70 shadow-sm shadow-sky-500/20'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/70 border border-transparent'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0 text-sky-300" />
              <span className="truncate sm:hidden">{tab.shortLabel}</span>
              <span className="hidden whitespace-nowrap sm:inline">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Audience Level Switch + Field Trips + Audio + Camera Reset */}
      <div className="col-start-3 row-start-1 flex items-center justify-end gap-1 sm:order-3 sm:gap-1.5">
        <div
          role="group"
          aria-label="Learning Depth"
          className="flex items-center p-0.5 rounded-xl bg-slate-900/90 border border-slate-700/80"
        >
          <button
            type="button"
            onClick={() => setAudienceLevel('kid')}
            aria-pressed={audienceLevel === 'kid'}
            aria-label="Young Explorer"
            title="Young Explorer"
            className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold transition cursor-pointer sm:px-2.5 ${
              audienceLevel === 'kid'
                ? 'bg-amber-500/25 text-amber-200 border border-amber-400/60'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            <Rocket className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Young Explorer</span>
          </button>
          <button
            type="button"
            onClick={() => setAudienceLevel('adult')}
            aria-pressed={audienceLevel === 'adult'}
            aria-label="Astrophysicist"
            title="Astrophysicist"
            className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold transition cursor-pointer sm:px-2.5 ${
              audienceLevel === 'adult'
                ? 'bg-violet-500/30 text-violet-100 border border-violet-400/60'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Astrophysicist</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setFieldTripsOpen(!fieldTripsOpen)}
          aria-label={`Field Trips (${completedMissions.length}/${FIELD_TRIP_MISSIONS.length})`}
          title="Field Trips"
          className={`flex items-center gap-1.5 px-2 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer sm:px-2.5 ${
            fieldTripsOpen
              ? 'bg-emerald-500/25 border-emerald-400 text-emerald-100'
              : 'bg-slate-900/80 border-slate-700/80 text-emerald-300 hover:border-emerald-400/60'
          }`}
        >
          <Award className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Field Trips</span>
          <span className="font-mono">
            {completedMissions.length}/{FIELD_TRIP_MISSIONS.length}
          </span>
        </button>

        <button
          type="button"
          onClick={handleToggleSound}
          aria-label={soundEnabled ? 'Mute cosmic audio' : 'Enable cosmic audio'}
          title={soundEnabled ? 'Mute cosmic synth' : 'Enable procedural cosmic synth'}
          className={`p-1.5 rounded-xl border transition cursor-pointer ${
            soundEnabled
              ? 'bg-sky-500/25 border-sky-400/60 text-sky-200'
              : 'bg-slate-900/80 border-slate-700/80 text-slate-400 hover:text-slate-200'
          }`}
        >
          {soundEnabled ? (
            <Volume2 className="w-4 h-4" />
          ) : (
            <VolumeX className="w-4 h-4" />
          )}
        </button>

        {onOpenQuickJump && (
          <button
            type="button"
            onClick={onOpenQuickJump}
            aria-label="Quick Jump (Ctrl+K)"
            title="Quick Jump (Ctrl/⌘K or /)"
            className="flex items-center gap-1.5 px-2 py-1.5 rounded-xl bg-slate-900/80 border border-slate-700/80 text-slate-300 hover:text-white hover:border-sky-400/60 transition cursor-pointer"
          >
            <Search className="w-3.5 h-3.5" />
            <kbd className="hidden md:inline rounded bg-slate-800 px-1 py-0.5 font-mono text-[10px] text-slate-300">
              ⌘K
            </kbd>
          </button>
        )}

        {onOpenGuide && (
          <button
            type="button"
            onClick={onOpenGuide}
            aria-label="How to Explore Guide"
            title="How to Explore (Young Explorer & Astrophysicist)"
            className="flex items-center gap-1 px-2 py-1.5 rounded-xl bg-slate-900/80 border border-slate-700/80 text-sky-300 hover:text-white hover:border-sky-400/60 transition cursor-pointer text-xs font-semibold"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Guide</span>
          </button>
        )}

        <button
          type="button"
          onClick={requestCameraReset}
          aria-label="Reset 3D camera view"
          title="Reset 3D camera view"
          className="p-1.5 rounded-xl bg-slate-900/80 border border-slate-700/80 text-slate-300 hover:text-white hover:border-sky-400/60 transition cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
