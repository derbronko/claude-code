import { useMemo } from "react";
import {
  type CatalogNode,
  type CustomerProfile,
  type NodeProfileEntry,
  EffectDimensionMeta,
} from "../schema";
import {
  buildPrerequisiteIndex,
  previewActivation,
  type StatusFlag,
} from "../lib/activation";
import { effectAtLevel, hypotheticalAggregate } from "../lib/effect";
import { useStore, useAction } from "../state/store";
import { EffectRadar } from "./EffectRadar";
import { SopCard } from "./SopCard";

export function DetailPanel() {
  const store = useStore();
  const act = useAction();
  const node = store.selectedNodeId
    ? store.nodesById.get(store.selectedNodeId)
    : null;
  const entry = node ? store.profile.entries[node.id] : null;

  const parentIndex = useMemo(
    () => buildPrerequisiteIndex(store.catalog.edges).parents,
    [store.catalog.edges],
  );

  if (!node || !entry) return <EmptyState />;

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="border-b border-slate-800 px-4 py-3">
        <div className="flex items-baseline justify-between gap-3">
          <div className="flex min-w-0 flex-col">
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-slate-500">
              <span>{kindLabel(node.kind)}</span>
              {node.vendor && <span className="text-slate-600">·</span>}
              {node.vendor && <span>{node.vendor}</span>}
            </div>
            <h2 className="truncate font-display text-xl text-slate-100">
              {node.name}
            </h2>
            <p className="text-xs text-slate-400">{node.summary}</p>
          </div>
          <button
            type="button"
            onClick={() => act("select", null)}
            className="rounded p-1 text-slate-500 hover:bg-slate-800 hover:text-slate-200"
            aria-label="Schließen"
          >
            ✕
          </button>
        </div>
      </div>
      <div className="scrollbar-thin flex-1 space-y-5 overflow-y-auto px-4 py-4">
        <StatusControls node={node} entry={entry} />
        <LevelControl node={node} entry={entry} />
        <EffectBlock node={node} entry={entry} />
        <ImpactPreview
          node={node}
          profile={store.profile}
          parentIndex={parentIndex}
        />
        {entry.plannedMeta && (
          <PlanningBlock entry={entry} />
        )}
        {(node.milestones?.length ?? 0) > 0 && (
          <MilestonesBlock node={node} entry={entry} />
        )}
        <CostBlock node={node} />
        <SopsBlock node={node} />
        {node.description && (
          <div>
            <h4 className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Hintergrund
            </h4>
            <p className="text-xs leading-relaxed text-slate-400">
              {node.description}
            </p>
          </div>
        )}
        {entry.notes && (
          <div className="rounded-md border border-slate-700/60 bg-ink-800/40 p-3 text-xs italic text-slate-400">
            “{entry.notes}”
          </div>
        )}
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center text-slate-500">
      <div className="font-display text-lg text-slate-300">Talent wählen</div>
      <p className="text-xs leading-relaxed">
        Klicke einen Knoten im Baum an, um Details, Wirkung und SOPs zu sehen –
        oder fahre nur mit der Maus drüber für eine Civ-Aktivierungs-Vorschau.
      </p>
    </div>
  );
}

function kindLabel(k: CatalogNode["kind"]) {
  switch (k) {
    case "system":
      return "System";
    case "module":
      return "Modul";
    case "integration":
      return "Integration";
    case "capability":
      return "Feature";
  }
}

function StatusControls({
  node,
  entry,
}: {
  node: CatalogNode;
  entry: NodeProfileEntry;
}) {
  const act = useAction();
  const flags: {
    key: StatusFlag;
    label: string;
    sub: string;
    active: boolean;
    activeClasses: string;
    activeText: string;
  }[] = [
    {
      key: "available",
      label: "Verfügbar",
      sub: "im Katalog",
      active: entry.status.available,
      activeClasses: "border-slate-400 bg-slate-400/10",
      activeText: "text-slate-300",
    },
    {
      key: "planned",
      label: "Geplant",
      sub: entry.plannedMeta?.targetDate ?? "Roadmap",
      active: entry.status.planned,
      activeClasses: "border-beam-400 bg-beam-400/10",
      activeText: "text-beam-400",
    },
    {
      key: "present",
      label: "Vorhanden",
      sub: "Lizenz/System",
      active: entry.status.present,
      activeClasses: "border-teal-400 bg-teal-400/10",
      activeText: "text-teal-400",
    },
    {
      key: "effective",
      label: "Wirksam",
      sub: "läuft & wirkt",
      active: entry.status.effective,
      activeClasses: "border-ember-500 bg-ember-500/10",
      activeText: "text-ember-400",
    },
  ];

  return (
    <div>
      <h4 className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
        Status (orthogonal)
      </h4>
      <div className="grid grid-cols-4 gap-1.5">
        {flags.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => {
              if (f.active) {
                act("deactivate", node.id, f.key, false);
              } else {
                act("activate", node.id, f.key);
              }
            }}
            className={`flex flex-col items-start gap-0.5 rounded-md border px-2.5 py-2 text-left text-[11px] transition-colors ${
              f.active
                ? f.activeClasses
                : "border-slate-700/60 bg-ink-900/60 hover:border-slate-500"
            }`}
          >
            <span
              className={`font-semibold ${
                f.active ? f.activeText : "text-slate-300"
              }`}
            >
              {f.label}
            </span>
            <span className="text-[9px] text-slate-500">{f.sub}</span>
          </button>
        ))}
      </div>
      <p className="mt-2 text-[10px] leading-relaxed text-slate-500">
        Aktivierung zieht harte Voraussetzungen automatisch mit (Civ-Forschungs-Logik).
        Klick auf einen aktiven Status deaktiviert ihn ohne Cascade.
      </p>
    </div>
  );
}

function LevelControl({
  node,
  entry,
}: {
  node: CatalogNode;
  entry: NodeProfileEntry;
}) {
  const act = useAction();
  return (
    <div>
      <h4 className="mb-2 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-slate-500">
        <span>Reifegrad</span>
        <span className="font-mono text-slate-400">
          Level {entry.level} / {node.maxLevel}
        </span>
      </h4>
      <div className="flex gap-1">
        {Array.from({ length: node.maxLevel + 1 }).map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => act("setLevel", node.id, i)}
            className={`h-7 flex-1 rounded-md border text-[11px] font-mono transition-colors ${
              i === entry.level
                ? "border-ember-500 bg-ember-500/15 text-ember-300"
                : i < entry.level
                  ? "border-slate-600 bg-slate-700/50 text-slate-300"
                  : "border-slate-700/60 bg-ink-900/60 text-slate-500 hover:border-slate-500"
            }`}
          >
            {i}
          </button>
        ))}
      </div>
    </div>
  );
}

function EffectBlock({
  node,
  entry,
}: {
  node: CatalogNode;
  entry: NodeProfileEntry;
}) {
  const current = effectAtLevel(node, entry.level);
  const target = effectAtLevel(node, node.maxLevel);
  return (
    <div>
      <h4 className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
        Wirkung (aktuell vs. Vollausbau)
      </h4>
      <div className="flex items-start gap-3">
        <EffectRadar vector={current} comparison={target} size={170} maxValue={5} />
        <div className="flex-1 space-y-1.5 text-[11px]">
          {(["time", "revenue", "risk", "ux", "data"] as const).map((k) => {
            const cur = current[k];
            const max = target[k];
            return (
              <div key={k} className="flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <span
                    className="h-2 w-2 rounded-sm"
                    style={{ backgroundColor: EffectDimensionMeta[k].color }}
                  />
                  <span className="text-slate-300">
                    {EffectDimensionMeta[k].label}
                  </span>
                </span>
                <span className="font-mono text-slate-400">
                  <span className="text-ember-400">{cur.toFixed(1)}</span>
                  <span className="mx-1 text-slate-600">/</span>
                  <span>{max.toFixed(1)}</span>
                </span>
              </div>
            );
          })}
        </div>
      </div>
      {node.concreteEffect && (
        <div className="mt-3 rounded-md border border-slate-700/60 bg-ink-800/60 p-3 text-xs">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Konkrete Werte (Vollausbau)
          </div>
          <div className="mt-1 flex gap-4">
            {node.concreteEffect.hoursPerWeek != null && (
              <div>
                <div className="font-mono text-glade-400">
                  {node.concreteEffect.hoursPerWeek} h/Wo
                </div>
                <div className="text-[10px] text-slate-500">Zeit gespart</div>
              </div>
            )}
            {node.concreteEffect.revenueEurPerMonth != null && (
              <div>
                <div className="font-mono text-ember-400">
                  {node.concreteEffect.revenueEurPerMonth.toLocaleString("de-DE")} €/Mo
                </div>
                <div className="text-[10px] text-slate-500">Umsatz-Hebel</div>
              </div>
            )}
          </div>
          {node.concreteEffect.note && (
            <p className="mt-1 text-[10px] italic text-slate-400">
              {node.concreteEffect.note}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function ImpactPreview({
  node,
  profile,
  parentIndex,
}: {
  node: CatalogNode;
  profile: CustomerProfile;
  parentIndex: Map<string, string[]>;
}) {
  const store = useStore();
  const entry = profile.entries[node.id];
  if (!entry || entry.status.effective) return null;
  const preview = previewActivation(
    profile,
    store.nodesById,
    parentIndex,
    node.id,
    "effective",
  );
  const before = effectAtLevel(node, entry.level);
  const after = hypotheticalAggregate(
    profile,
    store.catalog.nodes,
    store.catalog.edges,
    node.id,
    3,
  );
  void before;
  void after;
  return (
    <div className="rounded-md border border-beam-400/40 bg-beam-400/5 p-3">
      <div className="flex items-baseline justify-between">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-beam-400">
          Aktivierungs-Vorschau (Civ)
        </span>
      </div>
      <div className="mt-2 grid grid-cols-3 gap-2 text-[11px]">
        <Stat label="Vorgänger mit" value={String(preview.added.length)} />
        <Stat
          label="+ €/Monat"
          value={Math.round(preview.extraLicenseCost).toString()}
        />
        <Stat
          label="+ Tage"
          value={Math.round(preview.extraImplementationDays).toString()}
        />
      </div>
      {preview.added.length > 0 && (
        <p className="mt-2 text-[10px] leading-relaxed text-slate-400">
          Aktivierung zieht implizit:{" "}
          {preview.added
            .slice(0, 4)
            .map((id) => store.nodesById.get(id)?.name ?? id)
            .join(", ")}
          {preview.added.length > 4 && ` (+${preview.added.length - 4} weitere)`}
        </p>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="font-mono text-base text-slate-100">{value}</div>
      <div className="text-[10px] uppercase tracking-wider text-slate-500">
        {label}
      </div>
    </div>
  );
}

function PlanningBlock({ entry }: { entry: NodeProfileEntry }) {
  const meta = entry.plannedMeta!;
  return (
    <div className="rounded-md border border-beam-400/30 bg-beam-400/5 p-3">
      <div className="text-[10px] font-semibold uppercase tracking-wider text-beam-400">
        Planung
      </div>
      <div className="mt-1 grid grid-cols-2 gap-2 text-[11px]">
        <div>
          <div className="text-slate-500">Zieltermin</div>
          <div className="font-mono text-slate-200">{meta.targetDate ?? "–"}</div>
        </div>
        <div>
          <div className="text-slate-500">Konfidenz</div>
          <div className="font-mono capitalize text-slate-200">
            {meta.confidence}
          </div>
        </div>
      </div>
      {meta.note && (
        <p className="mt-1 text-[10px] italic text-slate-400">{meta.note}</p>
      )}
    </div>
  );
}

function MilestonesBlock({
  node,
  entry,
}: {
  node: CatalogNode;
  entry: NodeProfileEntry;
}) {
  const milestones = node.milestones ?? [];
  return (
    <div>
      <h4 className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
        Reife-Meilensteine
      </h4>
      <ol className="space-y-2">
        {milestones.map((m) => {
          const reached = entry.level >= m.level;
          return (
            <li
              key={m.level}
              className={`rounded-md border px-3 py-2 text-[11px] ${
                reached
                  ? "border-ember-500/40 bg-ember-500/5"
                  : "border-slate-700/60 bg-ink-900/40"
              }`}
            >
              <div className="flex items-baseline justify-between">
                <span
                  className={`font-mono text-[10px] ${
                    reached ? "text-ember-400" : "text-slate-500"
                  }`}
                >
                  L{m.level} · {m.name}
                </span>
                {reached && (
                  <span className="text-[10px] text-ember-400">erreicht</span>
                )}
              </div>
              {(m.acceptanceCriteria?.length ?? 0) > 0 && (
                <ul className="mt-1 space-y-0.5">
                  {m.acceptanceCriteria!.map((c, i) => (
                    <li key={i} className="flex gap-1.5">
                      <span className="text-slate-600">·</span>
                      <span
                        className={reached ? "text-slate-300" : "text-slate-500"}
                      >
                        {c}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function CostBlock({ node }: { node: CatalogNode }) {
  const prereqs = node.cost.prerequisites ?? [];
  if (
    node.cost.licenseEurPerMonth === 0 &&
    node.cost.implementationDays === 0 &&
    prereqs.length === 0
  )
    return null;
  return (
    <div>
      <h4 className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
        Kosten
      </h4>
      <div className="grid grid-cols-2 gap-2 text-[11px]">
        <div className="rounded-md border border-slate-700/60 bg-ink-900/40 p-2">
          <div className="font-mono text-slate-100">
            {node.cost.licenseEurPerMonth} €/Mo
          </div>
          <div className="text-[9px] uppercase tracking-wider text-slate-500">
            Lizenz
          </div>
        </div>
        <div className="rounded-md border border-slate-700/60 bg-ink-900/40 p-2">
          <div className="font-mono text-slate-100">
            {node.cost.implementationDays} Tage
          </div>
          <div className="text-[9px] uppercase tracking-wider text-slate-500">
            Implementierung
          </div>
        </div>
      </div>
      {prereqs.length > 0 && (
        <div className="mt-2 text-[10px] text-slate-500">
          <span className="text-slate-400">Interne Voraussetzungen: </span>
          {prereqs.join(", ")}
        </div>
      )}
    </div>
  );
}

function SopsBlock({ node }: { node: CatalogNode }) {
  const store = useStore();
  const refs = node.sopRefs ?? [];
  if (refs.length === 0) return null;
  const sops = refs
    .map((id) => store.catalog.sops.find((s) => s.id === id))
    .filter((s): s is NonNullable<typeof s> => !!s);
  if (sops.length === 0) return null;
  return (
    <div>
      <h4 className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
        Standard Operating Procedures
      </h4>
      <div className="space-y-2">
        {sops.map((sop) => (
          <SopCard key={sop.id} sop={sop} />
        ))}
      </div>
    </div>
  );
}
