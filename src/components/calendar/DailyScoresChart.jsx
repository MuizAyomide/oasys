import { useId, useMemo } from "react";

const MAX_SCORE = 15;

function formatDay(dateKey) {
  const parts = dateKey.split("-");
  if (parts.length !== 3) return dateKey;
  return `${parts[2]}/${parts[1]}/${parts[0].slice(-2)}`;
}

export default function DailyScoresChart({ progress }) {
  const headingId = useId();
  const scores = useMemo(() => Object.entries(progress || {})
    .filter(([dateKey, result]) =>
      /^\d{4}-\d{2}-\d{2}$/.test(dateKey) &&
      result?.completed === true &&
      Number.isFinite(Number(result.score))
    )
    .map(([dateKey, result]) => ({
      dateKey,
      score: Math.max(0, Math.min(MAX_SCORE, Number(result.score))),
    }))
    .sort((a, b) => a.dateKey.localeCompare(b.dateKey)), [progress]);

  return (
    <section
      aria-labelledby={headingId}
      className="mb-10 rounded-3xl bg-white p-5 shadow-md shadow-indigo-100/60 sm:p-8"
    >
      <h2 id={headingId} className="text-xl font-black text-indigo-950 sm:text-2xl">
        Your Daily Scores
      </h2>
      <p className="mt-2 text-sm text-slate-600">
        Each bar shows the points you earned on a completed day (out of 15).
      </p>

      {scores.length === 0 ? (
        <p className="mt-6 rounded-xl bg-indigo-50 p-5 text-center font-semibold text-indigo-700">
          No completed games yet. Finish today's three mini-games to see your first score!
        </p>
      ) : (
        <div className="mt-7 overflow-x-auto pb-3" role="region" aria-label="Daily scores chart" tabIndex={0}>
          <div className="relative" style={{ minWidth: Math.max(440, scores.length * 72 + 44) }}>
            <div className="pointer-events-none absolute inset-x-10 top-0 bottom-9 flex flex-col justify-between" aria-hidden="true">
              {[15, 10, 5, 0].map((tick) => (
                <div key={tick} className="relative border-t border-dashed border-slate-200">
                  <span className="absolute -left-9 -top-2 text-xs text-slate-500">{tick}</span>
                </div>
              ))}
            </div>
            <div className="relative ml-10 flex h-60 items-end gap-3 px-3">
              {scores.map(({ dateKey, score }) => (
                <div key={dateKey} className="flex h-full min-w-[56px] flex-1 flex-col items-center justify-end" title={`${dateKey}: ${score} of 15 points`}>
                  <span className="mb-1 text-xs font-black text-indigo-800">{score}</span>
                  <div
                    role="img"
                    aria-label={`${dateKey}: ${score} out of 15 points`}
                    className="w-9 rounded-t-lg bg-indigo-600 transition-all duration-300"
                    style={{ height: `${(score / MAX_SCORE) * 196}px`, minHeight: score > 0 ? 3 : 0 }}
                  />
                </div>
              ))}
            </div>
            <div className="ml-10 flex gap-3 border-t border-slate-300 px-3 pt-2">
              {scores.map(({ dateKey }) => (
                <span key={dateKey} className="min-w-[56px] flex-1 text-center text-xs font-semibold text-slate-600">
                  {formatDay(dateKey)}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
