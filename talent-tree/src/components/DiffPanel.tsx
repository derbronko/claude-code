import { useMemo } from "react";
import { useStore } from "../state/store";
import { diffProfiles } from "../lib/diff";
import { aggregateEffect, vectorDiff } from "../lib/effect";
import { computeBudget } from "../lib/budget";
import { computeCoverage } from "../lib/coverage";
import { EffectRadar } from "./EffectRadar";
import { EffectDimensionMeta } from "../schema";

export function DiffPanel() {
  const store = useStore();
  const diffs = useMemo(
    () => diffProfiles(store.baseline, store.profile),
    [store.baseline, store.profile],
  );
  const baselineEffect = useMemo(
    () =>
      aggregateEffect(store.baseline, store.catalog.nodes, store.catalog.edges),
    [store.baseline, store.catalog.nodes, store.catalog.edges],
  );
  const currentEffect = useMemo(
    () =>
      aggregateEffect(store.profile, store.catalog.nodes, store.catalog.edges),
    [store.profile, store.catalog.nodes, store.catalog.edges],
  );
  const deltaVec = vectorDiff(baselineEffect.total, currentEffect.total);
  const baselineBudget = useMemo(
    () => computeBudget(store.baseline, store.catalog.nodes),
    [store.baseline, store.catalog.nodes],
  );
  const currentBudget = useMemo(
    () => computeBudget(store.profile, store.catalog.nodes),
    [store.profile, store.catalog.nodes],
  );
  const baselineCov = useMemo(
    () =>
      computeCoverage(
        store.baseline,
        store.catalog.nodes,
        store.catalog.specializations,
      ),
    [store.baseline, store.catalog.nodes, store.catalog.specializations],
  );
  const currentCov = useMemo(
    () =>
      computeCoverage(
        store.profile,
        store.catalog.nodes,
        store.catalog.specializations,
      ),
    [store.profile, store.catalog.nodes, store.catalog.specializations],
  );

  return (
    <div className="parchment flex h-full flex-col overflow-hidden border-l border-slate-800">
      <div className="border-b border-slate-800 px-4 py-3">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-lg text-beam-400">Soll/Ist-Diff</h2>
          <span className="font-mono text-[10px] text-slate-500">
            {diffs.length} Änderung{diffs.length === 1 ? "" : "en"}
          </span>
        </div>
        <p className="text-[11px] text-slate-400">
          Vergleich zur Baseline · {store.baseline.baselineSnapshot?.label ?? "Baseline"}
        </p>
      </div>
      <div className="scrollbar-thin flex-1 space-y-5 overflow-y-auto px-4 py-4">
        <div>
          <h4 className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Wirkungs-Vergleich
          </h4>
          <div className="flex justify-center">
            <EffectRadar
              vector={currentEffect.total}
              comparison={baselineEffect.total}
              size={200}
              maxValue={Math.max(
                15,
                Math.max(
                  ...Object.values(currentEffect.total),
                  ...Object.values(baselineEffect.total),
                ) * 1.1,
              )}
            />
          </div>
          <div className="mt-3 grid grid-cols-1 gap-1 text-[11px]">
            {(["time", "revenue", "risk", "ux", "data"] as const).map((k) => {
              const d = deltaVec[k];
              return (
                <div key={k} className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <span
                      className="h-2 w-2 rounded-sm"
                      style={{ backgroundColor: EffectDimensionMeta[k].color }}
                    />
                    <span className="text-slate-300">
                      {EffectDimensionMeta[k].label}
                    </span>
                  </span>
                  <span className="font-mono">
                    <span className="text-slate-500">
                      {baselineEffect.total[k].toFixed(1)}
                    </span>
                    <span className="mx-1 text-slate-600">→</span>
                    <span className="text-slate-100">
                      {currentEffect.total[k].toFixed(1)}
                    </span>
                    <span
                      className={`ml-2 ${
                        d > 0
                          ? "text-glade-400"
                          : d < 0
                            ? "text-rust-400"
                            : "text-slate-600"
                      }`}
                    >
                      {d > 0 ? "+" : ""}
                      {d.toFixed(1)}
                    </span>
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div>
          <h4 className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Kosten
          </h4>
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <DeltaCard
              label="Lizenz €/Mo"
              from={baselineBudget.licenseEurPerMonth}
              to={currentBudget.licenseEurPerMonth}
              suffix="€"
            />
            <DeltaCard
              label="Impl-Tage"
              from={baselineBudget.implementationDaysCommitted}
              to={currentBudget.implementationDaysCommitted}
              suffix="Tage"
            />
          </div>
        </div>

        <div>
          <h4 className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Coverage-Verschiebung
          </h4>
          <div className="space-y-2">
            {currentCov.map((c, i) => {
              const b = baselineCov[i];
              const dEff = (c.effective - b.effective) * 100;
              return (
                <div
                  key={c.axisId}
                  className="flex items-center justify-between gap-2 rounded-md border border-slate-700/60 bg-ink-900/40 px-3 py-2 text-[11px]"
                >
                  <span className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-sm"
                      style={{ backgroundColor: c.color }}
                    />
                    {c.label}
                  </span>
                  <span className="font-mono">
                    <span className="text-slate-500">
                      {Math.round(b.effective * 100)}%
                    </span>
                    <span className="mx-1 text-slate-600">→</span>
                    <span className="text-slate-100">
                      {Math.round(c.effective * 100)}%
                    </span>
                    <span
                      className={`ml-2 ${
                        dEff > 0
                          ? "text-glade-400"
                          : dEff < 0
                            ? "text-rust-400"
                            : "text-slate-600"
                      }`}
                    >
                      {dEff > 0 ? "+" : ""}
                      {dEff.toFixed(0)}
                    </span>
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div>
          <h4 className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Node-Änderungen
          </h4>
          {diffs.length === 0 ? (
            <p className="text-xs italic text-slate-500">
              Keine Änderungen zur Baseline.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {diffs.map((d) => {
                const node = store.nodesById.get(d.nodeId);
                if (!node) return null;
                const tags: string[] = [];
                if (d.status.effective) {
                  tags.push(
                    d.status.effective.to ? "→ wirksam" : "wirksam aus",
                  );
                }
                if (d.status.present) {
                  tags.push(
                    d.status.present.to ? "→ vorhanden" : "vorhanden aus",
                  );
                }
                if (d.status.planned) {
                  tags.push(d.status.planned.to ? "→ geplant" : "geplant aus");
                }
                if (d.level)
                  tags.push(`Lvl ${d.level.from} → ${d.level.to}`);
                return (
                  <li
                    key={d.nodeId}
                    className="rounded-md border border-slate-700/60 bg-ink-900/40 px-3 py-2 text-[11px]"
                  >
                    <div className="font-semibold text-slate-100">
                      {node.name}
                    </div>
                    <div className="font-mono text-[10px] text-beam-400">
                      {tags.join(" · ")}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function DeltaCard({
  label,
  from,
  to,
  suffix,
}: {
  label: string;
  from: number;
  to: number;
  suffix: string;
}) {
  const d = to - from;
  return (
    <div className="rounded-md border border-slate-700/60 bg-ink-900/40 p-2.5">
      <div className="text-[9px] uppercase tracking-wider text-slate-500">
        {label}
      </div>
      <div className="font-mono text-sm text-slate-100">
        {Math.round(to).toLocaleString("de-DE")} {suffix}
      </div>
      <div className="font-mono text-[10px]">
        <span className="text-slate-500">
          von {Math.round(from).toLocaleString("de-DE")}
        </span>
        <span
          className={`ml-2 ${
            d > 0 ? "text-rust-400" : d < 0 ? "text-glade-400" : "text-slate-500"
          }`}
        >
          {d > 0 ? "+" : ""}
          {Math.round(d).toLocaleString("de-DE")}
        </span>
      </div>
    </div>
  );
}
