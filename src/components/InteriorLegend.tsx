import { ArrowLeft, Layers } from 'lucide-react';
import { getInterior } from '../data/interiorsData';
import { SOLAR_BODIES } from '../data/solarSystemData';
import { useObservatory } from '../state/observatoryStore';

const STATE_LABELS: Record<string, string> = {
  solid: 'solid',
  liquid: 'liquid',
  plastic: 'slow-flowing',
  gas: 'gas',
  plasma: 'plasma',
  supercritical: 'supercritical fluid',
};

export function InteriorLegend() {
  const { interiorBodyId, closeInterior, audienceLevel } = useObservatory();

  const body = SOLAR_BODIES.find((b) => b.id === interiorBodyId);
  const interior = interiorBodyId ? getInterior(interiorBodyId) : undefined;

  if (!body || !interior) return null;

  const isKid = audienceLevel === 'kid';
  // Read the legend from the surface inward, matching how you look at a cutaway.
  const layers = [...interior.layers].reverse();

  return (
    <aside
      aria-label={`${body.name} interior cross-section`}
      className="pointer-events-auto ml-0 mr-auto flex flex-col gap-3 self-end overflow-y-auto w-full max-h-[46dvh] rounded-t-2xl border border-b-0 border-sky-500/40 bg-slate-950/92 p-3.5 pb-[max(1rem,env(safe-area-inset-bottom))] text-slate-100 shadow-2xl backdrop-blur-xl sm:max-h-full sm:w-96 sm:self-stretch sm:rounded-2xl sm:border-b sm:p-4"
    >
      <div className="mx-auto -mt-1.5 mb-0.5 h-1 w-10 shrink-0 rounded-full bg-slate-600/70 sm:hidden" />

      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <span className="flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-wider text-sky-300">
          <Layers className="w-3.5 h-3.5" />
          Interior Cutaway
        </span>
        <button
          type="button"
          onClick={closeInterior}
          aria-label="Return to orbit"
          className="flex items-center gap-1 rounded-lg border border-slate-700 px-2 py-1 text-[12px] font-semibold text-slate-300 transition cursor-pointer hover:border-sky-400/70 hover:text-white"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Orbit
        </button>
      </div>

      <div>
        <h2 className="text-xl font-bold text-white">Inside {body.name}</h2>
        <p className="mt-1 text-[12px] text-slate-400">
          Drawn at true radius proportions (1 layer thickness = 1 radius fraction).
        </p>
      </div>

      <p className="text-xs sm:text-sm leading-relaxed text-slate-200">
        {interior.summary}
      </p>

      <div className="space-y-1.5">
        {layers.map((layer) => (
          <div
            key={layer.id}
            className="rounded-xl border border-slate-800 bg-slate-900/75 p-2.5 text-xs"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className="mt-0.5 h-3 w-3 shrink-0 rounded-full border border-white/25"
                  style={{ backgroundColor: layer.color }}
                  aria-hidden="true"
                />
                <span className="font-semibold text-white">{layer.name}</span>
              </div>
              <span className="shrink-0 font-mono text-[12px] text-sky-300">
                {Math.round(layer.outerRadiusFraction * 100)}% R
              </span>
            </div>

            <div className="mt-1 flex flex-wrap gap-x-2 gap-y-0.5 font-mono text-[12px] text-slate-400">
              <span>{layer.tempLabel}</span>
              <span aria-hidden="true">•</span>
              <span>{STATE_LABELS[layer.state] ?? layer.state}</span>
            </div>

            <p className="mt-1 text-slate-300">
              {isKid ? layer.copy.kid : layer.copy.adult}
            </p>

            {!isKid && (
              <p className="mt-1 font-mono text-[12px] text-slate-500">
                {layer.composition}
              </p>
            )}
          </div>
        ))}
      </div>
    </aside>
  );
}
