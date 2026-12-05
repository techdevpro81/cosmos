import { useMemo, useState } from 'react';
import { Calendar, Radio, RefreshCw, Sparkles } from 'lucide-react';
import { useObservatory } from '../state/observatoryStore';
import { getUpcomingPlanetaryEvents } from '../utils/liveEphemeris';
import { cosmicSound } from '../utils/soundEngine';
import {
  fetchLiveSpaceWeather,
  type LiveSpaceWeatherReading,
} from '../utils/spaceWeather';

export function UpcomingPlanetaryEventsCard() {
  const { audienceLevel, liveSkyDate, setLiveSkyDate, setSelectedBodyId } =
    useObservatory();
  const isKid = audienceLevel === 'kid';

  const events = useMemo(() => getUpcomingPlanetaryEvents(new Date()).slice(0, 4), []);

  return (
    <div className="rounded-xl border border-sky-500/30 bg-slate-900/75 p-2.5 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-sky-300">
          <Calendar className="w-3.5 h-3.5" />
          {isKid ? 'Real Sky Events Coming Up' : 'Live Ephemeris Events (VSOP87)'}
        </span>
        <button
          type="button"
          onClick={() => {
            setLiveSkyDate(new Date());
            cosmicSound.playSelectChime(1.2);
          }}
          className={`flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-semibold border transition cursor-pointer ${
            liveSkyDate
              ? 'bg-emerald-500/25 border-emerald-400/70 text-emerald-200'
              : 'bg-slate-950/80 border-slate-700 text-slate-300 hover:border-sky-400/60 hover:text-white'
          }`}
        >
          <Radio className="w-3 h-3" />
          <span>{liveSkyDate ? 'Live UTC' : 'Align to Now'}</span>
        </button>
      </div>

      <div className="space-y-1.5">
        {events.map((ev) => {
          const active =
            liveSkyDate !== null &&
            Math.abs(liveSkyDate.getTime() - ev.date.getTime()) < 60_000;
          return (
            <button
              key={ev.id}
              type="button"
              onClick={() => {
                setLiveSkyDate(ev.date);
                setSelectedBodyId(ev.bodyId);
                cosmicSound.playSelectChime(1.1);
              }}
              className={`w-full text-left rounded-lg border px-2.5 py-1.5 transition cursor-pointer ${
                active
                  ? 'border-sky-400/80 bg-sky-500/20'
                  : 'border-slate-800 bg-slate-950/70 hover:border-sky-400/50'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-white truncate">
                  {ev.title}
                </span>
                <span className="shrink-0 font-mono text-[10px] text-sky-300">
                  {ev.date.toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}{' '}
                  ({ev.daysUntil}d)
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-slate-400 leading-snug">
                {isKid ? ev.kidSummary : ev.adultSummary}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function LiveSpaceWeatherCard() {
  const { audienceLevel, setCmeSpeedKmS, setEventProgress, setIsPlaying } =
    useObservatory();
  const isKid = audienceLevel === 'kid';

  const [loading, setLoading] = useState(false);
  const [reading, setReading] = useState<LiveSpaceWeatherReading | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSync = async () => {
    setLoading(true);
    setError(null);
    const result = await fetchLiveSpaceWeather();
    setLoading(false);
    if (result.ok) {
      setReading(result.data);
      setCmeSpeedKmS(result.data.suggestedCmeSpeedKmS);
      setEventProgress(0.55);
      setIsPlaying(true);
      cosmicSound.playSolarStorm();
    } else {
      setError(result.error);
    }
  };

  return (
    <div className="rounded-xl border border-emerald-500/35 bg-emerald-950/20 p-2.5 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
          <Sparkles className="w-3.5 h-3.5" />
          {isKid ? 'Real-Time Space Weather' : 'Live NOAA SWPC Feed'}
        </span>
        <button
          type="button"
          onClick={handleSync}
          disabled={loading}
          className="flex items-center gap-1 rounded-lg border border-emerald-400/60 bg-emerald-500/20 px-2.5 py-1 text-[11px] font-semibold text-emerald-100 hover:bg-emerald-500/30 disabled:opacity-60 transition cursor-pointer"
        >
          <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
          <span>{loading ? 'Syncing...' : 'Sync Live Kp'}</span>
        </button>
      </div>

      {reading ? (
        <div className="grid grid-cols-2 gap-1.5 text-[11px]">
          <div className="rounded-lg bg-slate-950/70 border border-slate-800 px-2 py-1">
            <div className="text-slate-400">Observed Kp</div>
            <div className="font-mono font-bold text-emerald-300">
              Kp {reading.kpIndex.toFixed(1)} · {reading.gScale}
            </div>
          </div>
          <div className="rounded-lg bg-slate-950/70 border border-slate-800 px-2 py-1">
            <div className="text-slate-400">Mapped CME</div>
            <div className="font-mono font-bold text-white">
              {reading.suggestedCmeSpeedKmS} km/s
            </div>
          </div>
        </div>
      ) : (
        <p className="text-[11px] text-slate-300 leading-snug">
          {isKid
            ? 'Pull today’s real geomagnetic activity from NOAA satellites to drive Earth’s aurora!'
            : 'Fetch the latest public-domain NOAA SWPC 1-minute Kp index to drive CME ram pressure and aurora intensity.'}
        </p>
      )}

      {error && (
        <p className="text-[11px] text-amber-300">
          Offline fallback active ({error}).
        </p>
      )}
    </div>
  );
}
