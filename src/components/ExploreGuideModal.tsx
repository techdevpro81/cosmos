import { useEffect, useState } from 'react';
import {
  Award,
  Calendar,
  Compass,
  GraduationCap,
  HelpCircle,
  Keyboard,
  Layers,
  Orbit,
  Play,
  Radio,
  Rocket,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { useObservatory } from '../state/observatoryStore';
import type { AudienceLevel } from '../types/cosmos';

function GuideCard({
  icon: Icon,
  title,
  description,
  accent,
}: {
  icon: typeof Orbit;
  title: string;
  description: string;
  accent: 'kid' | 'adult';
}) {
  return (
    <div
      className={`rounded-xl border p-3 space-y-1.5 ${
        accent === 'kid'
          ? 'border-amber-400/30 bg-amber-500/10'
          : 'border-violet-400/30 bg-violet-500/10'
      }`}
    >
      <div className="flex items-center gap-2">
        <Icon
          className={`w-4 h-4 shrink-0 ${
            accent === 'kid' ? 'text-amber-300' : 'text-violet-300'
          }`}
        />
        <h3 className="text-xs sm:text-sm font-bold text-white">{title}</h3>
      </div>
      <p className="text-xs leading-relaxed text-slate-200">{description}</p>
    </div>
  );
}

export function ExploreGuideModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { audienceLevel, setAudienceLevel } = useObservatory();
  const [tab, setTab] = useState<AudienceLevel>(audienceLevel);

  useEffect(() => {
    if (open) {
      setTab(audienceLevel);
    }
  }, [open, audienceLevel]);

  if (!open) return null;

  return (
    <aside
      role="dialog"
      aria-label="How to Explore Cosmos 4D"
      className="pointer-events-auto ml-auto flex w-full max-h-[46dvh] flex-col overflow-hidden self-end rounded-t-2xl border border-b-0 border-indigo-500/40 bg-slate-950/95 text-slate-100 shadow-2xl backdrop-blur-xl sm:max-h-full sm:w-96 sm:self-stretch sm:rounded-2xl sm:border-b"
    >
      <div className="mx-auto mt-1.5 h-1 w-10 shrink-0 rounded-full bg-slate-600/70 sm:hidden" />
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-800 px-3.5 py-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <HelpCircle className="w-4 h-4 shrink-0 text-sky-300" />
          <div className="min-w-0">
            <h2 className="truncate text-sm font-bold text-white">
              How to Explore
            </h2>
            <p className="truncate text-[11px] text-slate-400">
              Orbit 3D objects while you read
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close How to Explore Guide"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Audience Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-slate-800/80 bg-slate-900/50 px-3 py-2">
        <div
          role="tablist"
          aria-label="Exploration Guide Mode"
          className="flex w-full items-center gap-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'kid'}
            onClick={() => setTab('kid')}
            className={`flex flex-1 items-center justify-center gap-1 rounded-xl px-2 py-1.5 text-[11px] font-semibold border transition cursor-pointer ${
              tab === 'kid'
                ? 'bg-amber-500/25 border-amber-400/70 text-amber-100'
                : 'border-transparent text-slate-400 hover:text-white hover:bg-slate-800/70'
            }`}
          >
            <Rocket className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Young Explorer Guide</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'adult'}
            onClick={() => setTab('adult')}
            className={`flex flex-1 items-center justify-center gap-1 rounded-xl px-2 py-1.5 text-[11px] font-semibold border transition cursor-pointer ${
              tab === 'adult'
                ? 'bg-violet-500/30 border-violet-400/70 text-violet-100'
                : 'border-transparent text-slate-400 hover:text-white hover:bg-slate-800/70'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Astrophysicist Guide</span>
          </button>
        </div>

        {tab !== audienceLevel && (
          <button
            type="button"
            onClick={() => setAudienceLevel(tab)}
            className="flex w-full items-center justify-center gap-1 rounded-lg border border-sky-400/50 bg-sky-500/20 px-2.5 py-1 text-[11px] font-semibold text-sky-100 hover:bg-sky-500/30 transition cursor-pointer"
          >
            <Sparkles className="w-3 h-3" />
            <span>Switch App to {tab === 'kid' ? 'Young Explorer' : 'Astrophysicist'}</span>
          </button>
        )}
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5">
        {tab === 'kid' ? (
          <>
            <p className="text-xs text-slate-200 leading-relaxed">
              Welcome aboard! You are the captain of a 4D space observatory.
              Here is how to fly around the universe, travel through time, and
              earn your Explorer Badges:
            </p>
            <div className="space-y-2">
              <GuideCard
                accent="kid"
                icon={Orbit}
                title="1. Fly & Spin in 3D"
                description="Drag anywhere in space to spin the camera, scroll or pinch to zoom in close, and tap any glowing planet, star, or zodiac star to inspect it. Use Track Body to ride along with a moving planet!"
              />
              <GuideCard
                accent="kid"
                icon={Play}
                title="2. Time-Travel with 4D Controls"
                description="Use Play 4D / Pause 4D at the bottom, pick Snail, Cruise, Fast, or Warp speed, or drag the time slider to watch planets orbit, stars grow old, and constellations drift over 100,000 years."
              />
              <GuideCard
                accent="kid"
                icon={Compass}
                title="3. Visit All 5 Cosmic Realms"
                description="Switch tabs at the top between Solar System, Stars, Constellations (including animated 3D Zodiac signs you can spin front-to-back!), Galaxies, and the 4D Event Lab."
              />
              <GuideCard
                accent="kid"
                icon={Layers}
                title="4. Drill Inside Planets"
                description="In the Solar System, tap 'Drill In: See the Inside' to slice open the Sun, Earth, Jupiter, or Comet 4D and see their glowing cores and layers."
              />
              <GuideCard
                accent="kid"
                icon={Radio}
                title="5. Live Sky & Real Space Events"
                description="Tap 'Live Now' in the bottom bar to see where the planets are right now! Scroll down in the right-hand panel for 'Real Sky Events Coming Up' (eclipses & bright planet nights), or go to 4D Event Lab → Solar Storm and scroll down to tap 'Sync Live Kp' for real NOAA aurora weather."
              />
              <GuideCard
                accent="kid"
                icon={Award}
                title="6. Earn Field Trip Badges"
                description="Open Field Trips in the top-right to take 5 guided space missions. Tap 'Fly There' to jump right to the clue, answer the quiz, and collect every badge (or tap Reset to play again)!"
              />
              <GuideCard
                accent="kid"
                icon={Search}
                title="7. Instant Space Jump"
                description="Tap the magnifying glass (or press Ctrl/⌘K) to search for any planet, star, zodiac sign, galaxy, or cosmic event and warp straight there."
              />
            </div>
          </>
        ) : (
          <>
            <p className="text-xs text-slate-200 leading-relaxed">
              Cosmos 4D pairs real-time WebGL simulations with Keplerian
              telemetry, stellar physics, proper-motion epochs, and interactive
              4D event timelines.
            </p>
            <div className="space-y-2">
              <GuideCard
                accent="adult"
                icon={Orbit}
                title="Camera Framing & Body Tracking"
                description="Drag to orbit, scroll to zoom, and click any body to smoothly fly to it. Enable Track Body in the Solar System ribbon to lock the camera frame onto an orbiting planet or comet; press R to reset."
              />
              <GuideCard
                accent="adult"
                icon={Play}
                title="4D Time & Parameter Controls"
                description="Scrub orbital days, stellar lifecycle progress, ±100,000-year proper motion, or event timelines at 0.25x–15x. In 4D Event Lab, adjust CME Speed (km/s) or toggle Merger vs. Close Flyby."
              />
              <GuideCard
                accent="adult"
                icon={Calendar}
                title="Live Ephemeris & NOAA Space Weather"
                description="Click 'Live Now' in the Solar System bottom bar to align planets to real-time VSOP87 longitudes. Scroll down in the Solar System inspector for 'Live Ephemeris Events' (oppositions, elongations, eclipses, solstices), or open 4D Event Lab → Solar Storm and scroll down to 'Sync Live Kp' from NOAA SWPC."
              />
              <GuideCard
                accent="adult"
                icon={Compass}
                title="Scale, Spectral & 3D Depth Modes"
                description="Compare Discovery Scale vs. True AU Scale and Size vs. Earth in the Solar System; switch OBAFGKM spectral classes vs. 4D Stellar Lifecycles; and orbit 360° front-to-back around double-sided Zodiac plates or toggle 3D Depth View in Constellations."
              />
              <GuideCard
                accent="adult"
                icon={Layers}
                title="Interior Cutaways & Zodiac Anatomy"
                description="Inspect true-radius planetary interior shells and core temperatures, or click individual stars in Zodiac mode to drill into stellar coordinates (RA/Dec), magnitude, spectral type, and distance."
              />
              <GuideCard
                accent="adult"
                icon={Keyboard}
                title="Keyboard Shortcuts"
                description="Ctrl/⌘K or /: Quick Jump search • 1–5: Switch realms • Space: Play/Pause • ←/→: Step objects • R: Reset camera • Esc: Close modal or exit interior."
              />
              <GuideCard
                accent="adult"
                icon={Award}
                title="Field Trips & Audio Synthesis"
                description="Use Field Trips for scenario-based diagnostics across all 5 realms, and toggle the Web Audio synthesizer in the top bar for procedural sonification."
              />
            </div>
          </>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-slate-800 px-3.5 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] text-[11px] text-slate-400">
        <span>Press Esc to close</span>
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl bg-sky-500 px-3 py-1 font-bold text-slate-950 hover:bg-sky-400 transition cursor-pointer"
        >
          Back to Inspector
        </button>
      </div>
    </aside>
  );
}
