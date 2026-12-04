import { useState } from 'react';
import { Award, CheckCircle2, Compass, RotateCcw, X } from 'lucide-react';
import { FIELD_TRIP_MISSIONS } from '../data/missionsData';
import { useObservatory } from '../state/observatoryStore';
import { cosmicSound } from '../utils/soundEngine';

export function FieldTripsDrawer() {
  const {
    fieldTripsOpen,
    setFieldTripsOpen,
    audienceLevel,
    completedMissions,
    completeMission,
    resetCompletedMissions,
    jumpToMissionTarget,
  } = useObservatory();

  const [wrongAttempt, setWrongAttempt] = useState<Record<string, number | null>>(
    {},
  );

  if (!fieldTripsOpen) return null;

  const isKid = audienceLevel === 'kid';

  return (
    <div
      role="dialog"
      aria-label="Cosmic Field Trips and Challenges"
      className="pointer-events-auto ml-auto w-full space-y-3 self-end overflow-y-auto max-h-[55dvh] rounded-t-2xl border border-b-0 border-emerald-500/40 bg-slate-950/95 p-3.5 pb-[max(1rem,env(safe-area-inset-bottom))] text-slate-100 shadow-2xl backdrop-blur-xl sm:max-h-full sm:w-[400px] sm:self-stretch sm:rounded-2xl sm:border-b sm:p-4"
    >
      <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-emerald-400" />
          <div>
            <h2 className="text-base font-bold text-white">
              Cosmic Field Trips
            </h2>
            <p className="text-xs text-emerald-300">
              {completedMissions.length} of {FIELD_TRIP_MISSIONS.length} Discovery
              Badges Earned
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          {completedMissions.length > 0 && (
            <button
              type="button"
              onClick={() => {
                resetCompletedMissions();
                setWrongAttempt({});
              }}
              aria-label="Reset Field Trip Progress"
              title="Reset earned badges"
              className="flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium text-slate-400 hover:text-amber-200 hover:bg-slate-800 transition cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setFieldTripsOpen(false)}
            aria-label="Close Field Trips"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {FIELD_TRIP_MISSIONS.map((mission) => {
          const isCompleted = completedMissions.includes(mission.id);
          const wrongIdx = wrongAttempt[mission.id] ?? null;

          return (
            <div
              key={mission.id}
              className={`p-3 rounded-xl border space-y-2.5 transition ${
                isCompleted
                  ? 'bg-emerald-950/35 border-emerald-500/50'
                  : 'bg-slate-900/80 border-slate-800'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xl" aria-hidden="true">
                    {mission.badgeEmoji}
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-white">
                      {mission.title}
                    </h3>
                    {isCompleted && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-300">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Badge Earned: {mission.badgeName}
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    jumpToMissionTarget(mission);
                    cosmicSound.playSelectChime(1.2);
                  }}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-500/25 hover:bg-sky-500/40 border border-sky-400/60 text-sky-100 text-xs font-semibold whitespace-nowrap cursor-pointer"
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>Fly There</span>
                </button>
              </div>

              <p className="text-xs text-slate-300">
                {isKid ? mission.promptKid : mission.promptAdult}
              </p>

              <div className="space-y-1.5 pt-1">
                <div className="text-xs font-semibold text-indigo-200">
                  {mission.question}
                </div>
                {mission.options.map((opt, idx) => {
                  const chosenRight = isCompleted && idx === mission.correctIndex;
                  const chosenWrong = !isCompleted && wrongIdx === idx;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        if (idx === mission.correctIndex) {
                          completeMission(mission.id);
                          setWrongAttempt((prev) => ({
                            ...prev,
                            [mission.id]: null,
                          }));
                          cosmicSound.playSelectChime(1.5);
                        } else {
                          setWrongAttempt((prev) => ({
                            ...prev,
                            [mission.id]: idx,
                          }));
                        }
                      }}
                      className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs border transition cursor-pointer ${
                        chosenRight
                          ? 'bg-emerald-500/30 border-emerald-400 text-emerald-100 font-semibold'
                          : chosenWrong
                            ? 'bg-rose-500/25 border-rose-400 text-rose-100'
                            : 'bg-slate-950/70 border-slate-700/80 text-slate-200 hover:border-sky-400/70'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {wrongIdx !== null && !isCompleted && (
                <p className="text-xs text-amber-300">
                  Almost! Click &ldquo;Fly There&rdquo; to inspect the 4D scene and try
                  another answer.
                </p>
              )}

              {isCompleted && (
                <p className="text-xs text-emerald-200 bg-emerald-950/60 p-2 rounded-lg border border-emerald-500/30">
                  {mission.explanation}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
