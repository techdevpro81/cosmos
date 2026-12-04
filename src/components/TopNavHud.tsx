import {
  Award,
  Compass,
  GraduationCap,
  Layers,
  Orbit,
  Rocket,
  RotateCcw,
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

const REALM_TABS: { id: RealmId; label: string; icon: typeof Orbit }[] = [
  { id: 'solar-system', label: 'Solar System', icon: Orbit },
  { id: 'stars', label: 'Stars', icon: Star },
  { id: 'constellations', label: 'Constellations', icon: Compass },
  { id: 'galaxies', label: 'Galaxies', icon: Layers },
  { id: 'events-lab', label: '4D Event Lab', icon: Zap },
];

export function TopNavHud() {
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
    <header className="relative z-20 flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 bg-slate-950/75 backdrop-blur-xl border-b border-indigo-500/25">
      {/* Brand Title */}
      <div className="flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500 via-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
          <Sparkles className="w-5 h-5 text-white" />
        </div>
        <div>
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
        className="flex items-center gap-1 overflow-x-auto max-w-full py-0.5"
      >
        {REALM_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = realm === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setRealm(tab.id);
                cosmicSound.playSelectChime(1.0);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                active
                  ? 'bg-sky-500/25 text-white border border-sky-400/70 shadow-sm shadow-sky-500/20'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/70 border border-transparent'
              }`}
            >
              <Icon className="w-3.5 h-3.5 text-sky-300" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Audience Level Switch + Field Trips + Audio + Camera Reset */}
      <div className="flex items-center gap-1.5">
        <div
          role="group"
          aria-label="Learning Depth"
          className="flex items-center p-0.5 rounded-xl bg-slate-900/90 border border-slate-700/80"
        >
          <button
            type="button"
            onClick={() => setAudienceLevel('kid')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
              audienceLevel === 'kid'
                ? 'bg-amber-500/25 text-amber-200 border border-amber-400/60'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            <Rocket className="w-3.5 h-3.5" />
            <span>Young Explorer</span>
          </button>
          <button
            type="button"
            onClick={() => setAudienceLevel('adult')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
              audienceLevel === 'adult'
                ? 'bg-violet-500/30 text-violet-100 border border-violet-400/60'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Astrophysicist</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setFieldTripsOpen(!fieldTripsOpen)}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
            fieldTripsOpen
              ? 'bg-emerald-500/25 border-emerald-400 text-emerald-100'
              : 'bg-slate-900/80 border-slate-700/80 text-emerald-300 hover:border-emerald-400/60'
          }`}
        >
          <Award className="w-3.5 h-3.5" />
          <span>
            Field Trips ({completedMissions.length}/{FIELD_TRIP_MISSIONS.length})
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
