import { SOLAR_BODIES } from '../data/solarSystemData';
import type { SolarBody } from '../types/cosmos';

const EARTH_DIAMETER_KM =
  SOLAR_BODIES.find((b) => b.id === 'earth')?.diameterKm ?? 12742;

export function formatEarthRatio(diameterKm: number): string {
  const ratio = diameterKm / EARTH_DIAMETER_KM;
  if (Math.abs(ratio - 1) < 0.005) return '1.0× Earth (reference)';
  if (ratio >= 10) return `${ratio.toFixed(0)}× wider than Earth`;
  if (ratio >= 1) return `${ratio.toFixed(1)}× wider than Earth`;
  if (ratio >= 0.05) return `${ratio.toFixed(2)}× Earth’s width`;
  return `${ratio.toFixed(4)}× Earth’s width`;
}

export function EarthScaleBadge({ body }: { body: SolarBody }) {
  const ratio = body.diameterKm / EARTH_DIAMETER_KM;
  // Logarithmic clamp keeps both Sun (109x) and Halley-scale comet (<0.01x) legible
  const earthPx = 16;
  const bodyPx = Math.max(
    5,
    Math.min(34, Math.round(earthPx * Math.pow(ratio, 0.28))),
  );

  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-sky-500/25 bg-slate-900/75 px-3 py-2 text-xs">
      <div className="min-w-0">
        <div className="text-[11px] uppercase tracking-wider text-slate-400">
          Size vs. Earth
        </div>
        <div className="font-semibold text-sky-200 truncate">
          {formatEarthRatio(body.diameterKm)}
        </div>
      </div>
      <div
        className="flex items-center gap-2 shrink-0"
        aria-hidden="true"
        title={`Earth (${EARTH_DIAMETER_KM.toLocaleString()} km) vs ${body.name} (${body.diameterKm.toLocaleString()} km)`}
      >
        <span
          className="inline-block rounded-full bg-sky-400/80 border border-sky-200/70"
          style={{ width: earthPx, height: earthPx }}
        />
        <span className="text-[10px] text-slate-500">vs</span>
        <span
          className="inline-block rounded-full border border-white/40"
          style={{
            width: bodyPx,
            height: bodyPx,
            backgroundColor: body.primaryColor,
          }}
        />
      </div>
    </div>
  );
}
