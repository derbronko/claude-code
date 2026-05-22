import type { CoverageScores } from "../lib/coverage";

interface Props {
  scores: CoverageScores[];
}

export function CoverageBars({ scores }: Props) {
  return (
    <div className="flex flex-col gap-4">
      {scores.map((s) => (
        <CoverageRow key={s.axisId} score={s} />
      ))}
    </div>
  );
}

function CoverageRow({ score }: { score: CoverageScores }) {
  const a = Math.round(score.available * 100);
  const p = Math.round(score.present * 100);
  const e = Math.round(score.effective * 100);
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className="h-2.5 w-2.5 rounded-sm"
            style={{ backgroundColor: score.color }}
          />
          <span className="text-sm font-semibold text-slate-100">
            {score.label}
          </span>
        </div>
        <div className="font-mono text-[11px] text-slate-400">
          <span className="text-ember-400">{e}%</span>
          <span className="mx-0.5 text-slate-600">·</span>
          <span className="text-teal-400">{p}%</span>
          <span className="mx-0.5 text-slate-600">·</span>
          <span className="text-slate-400">{a}%</span>
        </div>
      </div>
      <div className="relative h-3 overflow-hidden rounded-sm bg-ink-800/70 ring-1 ring-inset ring-slate-700/40">
        <div
          className="absolute inset-y-0 left-0 bg-slate-600/40"
          style={{ width: `${a}%` }}
          title={`Verfügbar im Katalog: ${a}%`}
        />
        <div
          className="absolute inset-y-0 left-0 bg-teal-400/55"
          style={{ width: `${p}%` }}
          title={`Vorhanden: ${p}%`}
        />
        <div
          className="absolute inset-y-0 left-0 bg-ember-500"
          style={{ width: `${e}%`, boxShadow: "0 0 8px rgba(251,191,36,0.5)" }}
          title={`Wirksam: ${e}%`}
        />
      </div>
      <p className="text-[11px] text-slate-500">{score.description}</p>
    </div>
  );
}
