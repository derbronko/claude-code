import { useMemo, useState } from "react";
import { useStore } from "../state/store";
import { computeBudget } from "../lib/budget";
import { computeCoverage } from "../lib/coverage";
import { aggregateConcrete, aggregateEffect } from "../lib/effect";
import { CoverageBars } from "./CoverageBars";
import { EffectRadar } from "./EffectRadar";
import { Legend } from "./Legend";
import type { EffectVector } from "../schema";

export function Sidebar() {
  const store = useStore();
  const [section, setSection] = useState<
    "overview" | "coverage" | "potential" | "legend"
  >("overview");
  const budget = useMemo(
    () => computeBudget(store.profile, store.catalog.nodes),
    [store.profile, store.catalog.nodes],
  );
  const coverage = useMemo(
    () =>
      computeCoverage(
        store.profile,
        store.catalog.nodes,
        store.catalog.specializations,
      ),
    [store.profile, store.catalog.nodes, store.catalog.specializations],
  );
  const effect = useMemo(
    () =>
      aggregateEffect(store.profile, store.catalog.nodes, store.catalog.edges),
    [store.profile, store.catalog.nodes, store.catalog.edges],
  );
  const concrete = useMemo(
    () => aggregateConcrete(store.profile, store.catalog.nodes),
    [store.profile, store.catalog.nodes],
  );
  const baselineEffect = useMemo(
    () =>
      aggregateEffect(store.baseline, store.catalog.nodes, store.catalog.edges),
    [store.baseline, store.catalog.nodes, store.catalog.edges],
  );

  const ineffectiveNodes = useMemo(() => {
    return store.catalog.nodes
      .filter((n) => {
        const e = store.profile.entries[n.id];
        return e && e.status.present && !e.status.effective;
      })
      .sort((a, b) => sumEffect(b.effect) - sumEffect(a.effect));
  }, [store.profile, store.catalog.nodes]);

  return (
    <aside className="parchment flex h-full w-[320px] shrink-0 flex-col overflow-hidden border-r border-slate-800">
      <div className="border-b border-slate-800 px-4 py-3.5">
        <div className="flex items-baseline gap-2">
          <h1 className="font-display text-lg text-ember-300 text-glow-ember">
            CX Talentbaum
          </h1>
        </div>
        <p className="text-[11px] text-slate-400">
          {store.profile.customer}{" "}
          <span className="text-slate-600">·</span>{" "}
          <span className="text-slate-500">{store.profile.industry}</span>
        </p>
      </div>
      <nav className="flex items-center gap-1 border-b border-slate-800 px-3 py-2">
        {(
          [
            ["overview", "Übersicht"],
            ["coverage", "Coverage"],
            ["potential", "Potenzial"],
            ["legend", "Legende"],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setSection(k)}
            className={`rounded px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider transition-colors ${
              section === k
                ? "bg-ember-500/15 text-ember-300"
                : "text-slate-500 hover:text-slate-300"
            }`}
          >
            {label}
          </button>
        ))}
      </nav>
      <div className="scrollbar-thin flex-1 overflow-y-auto px-4 py-4">
        {section === "overview" && (
          <Overview
            effect={effect.total}
            baseline={baselineEffect.total}
            synergyBonuses={effect.synergyBonuses}
            budget={budget}
            concrete={concrete}
          />
        )}
        {section === "coverage" && <CoverageBars scores={coverage} />}
        {section === "potential" && (
          <PotentialPanel ineffectiveNodes={ineffectiveNodes} />
        )}
        {section === "legend" && <Legend />}
      </div>
    </aside>
  );
}

function Overview({
  effect,
  baseline,
  synergyBonuses,
  budget,
  concrete,
}: {
  effect: EffectVector;
  baseline: EffectVector;
  synergyBonuses: EffectVector;
  budget: ReturnType<typeof computeBudget>;
  concrete: ReturnType<typeof aggregateConcrete>;
}) {
  const deltaTotal =
    effect.time + effect.revenue + effect.risk + effect.ux + effect.data -
    (baseline.time +
      baseline.revenue +
      baseline.risk +
      baseline.ux +
      baseline.data);
  const synergyTotal =
    synergyBonuses.time +
    synergyBonuses.revenue +
    synergyBonuses.risk +
    synergyBonuses.ux +
    synergyBonuses.data;
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h4 className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
          Wirkungs-Profil
        </h4>
        <div className="flex items-center justify-center">
          <EffectRadar
            vector={effect}
            comparison={baseline}
            size={210}
            maxValue={Math.max(15, maxAxis(effect) * 1.1)}
          />
        </div>
        <div className="mt-1 flex items-center justify-center gap-3 text-[10px]">
          <span className="flex items-center gap-1">
            <span className="h-2 w-3 rounded-sm bg-ember-500" /> Aktuell
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-3 rounded-sm border border-dashed border-beam-400" />
            Baseline
          </span>
        </div>
        {deltaTotal !== 0 && (
          <div className="mt-1 text-center text-[10px]">
            <span className="text-slate-500">Δ vs. Baseline: </span>
            <span
              className={
                deltaTotal > 0 ? "text-glade-400" : "text-rust-400"
              }
            >
              {deltaTotal > 0 ? "+" : ""}
              {deltaTotal.toFixed(1)}
            </span>
          </div>
        )}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <StatCard
          label="Aktive Lizenzen"
          value={`${Math.round(budget.licenseEurPerMonth)} €/Mo`}
          sub={
            budget.remainingLicenseBudget != null
              ? `Budget: ${Math.round(budget.remainingLicenseBudget)} € frei`
              : undefined
          }
          tone="default"
        />
        <StatCard
          label="Geplant"
          value={`+${Math.round(budget.plannedLicenseEurPerMonth)} €/Mo`}
          sub={`${Math.round(budget.implementationDaysPlanned)} Tage`}
          tone="beam"
        />
        <StatCard
          label="Zeit-Hebel"
          value={`${Math.round(concrete.hoursPerWeek)} h/Wo`}
          sub="Operativ gespart"
          tone="glade"
        />
        <StatCard
          label="Umsatz-Hebel"
          value={`${Math.round(concrete.revenueEurPerMonth).toLocaleString("de-DE")} €/Mo`}
          sub="Aus aktiven Capabilities"
          tone="ember"
        />
      </div>
      {budget.ineffectiveLicenseEurPerMonth > 0 && (
        <div className="rounded-md border border-rust-400/40 bg-rust-400/5 p-3 text-xs">
          <div className="font-semibold text-rust-400">Ungenutzte Lizenzen</div>
          <div className="font-mono text-slate-200">
            {Math.round(budget.ineffectiveLicenseEurPerMonth)} €/Monat
          </div>
          <p className="mt-1 text-[10px] text-slate-400">
            Diese Systeme sind vorhanden, aber liefern noch keinen Effekt – sieh
            dir den Reiter „Potenzial" an.
          </p>
        </div>
      )}
      {synergyTotal > 0 && (
        <div className="rounded-md border border-ember-400/40 bg-ember-400/5 p-3 text-xs">
          <div className="font-semibold text-ember-400">Synergie-Boni aktiv</div>
          <div className="font-mono text-slate-200">
            +{synergyTotal.toFixed(1)} Punkte verteilt
          </div>
        </div>
      )}
    </div>
  );
}

function PotentialPanel({
  ineffectiveNodes,
}: {
  ineffectiveNodes: ReturnType<typeof useStore>["catalog"]["nodes"];
}) {
  const store = useStore();
  if (ineffectiveNodes.length === 0) {
    return (
      <div className="text-xs text-slate-400">
        Aktuell gibt es keine Lücke zwischen „vorhanden" und „wirksam" – alles, was vorhanden ist, wirkt auch.
      </div>
    );
  }
  return (
    <div className="space-y-2">
      <p className="text-[11px] leading-relaxed text-slate-400">
        Diese Systeme/Module sind im Einsatz oder lizenziert, liefern aber noch
        keinen echten Effekt. Hier liegt der größte Hebel ohne neue Lizenzkosten.
      </p>
      {ineffectiveNodes.map((node) => {
        const entry = store.profile.entries[node.id];
        if (!entry) return null;
        return (
          <button
            key={node.id}
            type="button"
            onClick={() =>
              store.dispatch({ type: "SELECT", id: node.id })
            }
            className="flex w-full items-start justify-between gap-2 rounded-md border border-slate-700/60 bg-ink-900/40 px-3 py-2 text-left transition-colors hover:border-teal-400/60"
          >
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold text-slate-100">
                {node.name}
              </div>
              <div className="text-[10px] text-slate-500">
                {entry.notes ?? node.summary}
              </div>
            </div>
            <div className="text-right">
              <div className="font-mono text-[10px] text-teal-400">
                Lvl {entry.level}/{node.maxLevel}
              </div>
              <div className="font-mono text-[10px] text-slate-500">
                {node.cost.licenseEurPerMonth} €/Mo
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}

function StatCard({
  label,
  value,
  sub,
  tone,
}: {
  label: string;
  value: string;
  sub?: string;
  tone: "default" | "beam" | "glade" | "ember";
}) {
  const toneCls =
    tone === "ember"
      ? "border-ember-400/30"
      : tone === "beam"
        ? "border-beam-400/30"
        : tone === "glade"
          ? "border-glade-500/30"
          : "border-slate-700/60";
  const valueCls =
    tone === "ember"
      ? "text-ember-300"
      : tone === "beam"
        ? "text-beam-400"
        : tone === "glade"
          ? "text-glade-400"
          : "text-slate-100";
  return (
    <div
      className={`rounded-md border bg-ink-900/40 p-2.5 ${toneCls}`}
    >
      <div className="text-[10px] uppercase tracking-wider text-slate-500">
        {label}
      </div>
      <div className={`font-mono text-sm ${valueCls}`}>{value}</div>
      {sub && <div className="text-[9px] text-slate-500">{sub}</div>}
    </div>
  );
}

function sumEffect(v: EffectVector): number {
  return v.time + v.revenue + v.risk + v.ux + v.data;
}

function maxAxis(v: EffectVector): number {
  return Math.max(v.time, v.revenue, v.risk, v.ux, v.data);
}
