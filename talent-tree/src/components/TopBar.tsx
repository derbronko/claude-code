import { useMemo } from "react";
import { useStore, useAction } from "../state/store";
import { computeBudget } from "../lib/budget";
import { BudgetHud } from "./BudgetHud";
import type { PivotMode } from "../lib/layout";

const PIVOTS: { key: PivotMode; label: string; description: string }[] = [
  { key: "software", label: "Software", description: "Eine Säule pro System" },
  { key: "journey", label: "Journey", description: "Awareness → Service" },
  { key: "bereich", label: "Bereiche", description: "Foundation, Marketing, …" },
];

export function TopBar() {
  const store = useStore();
  const act = useAction();
  const budget = useMemo(
    () => computeBudget(store.profile, store.catalog.nodes),
    [store.profile, store.catalog.nodes],
  );

  return (
    <header className="parchment flex items-center justify-between gap-4 border-b border-slate-800 px-5 py-2.5">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1 rounded-md border border-slate-700/60 bg-ink-900/40 p-1">
          {PIVOTS.map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => act("setPivot", p.key)}
              className={`rounded px-3 py-1 text-xs font-semibold transition-colors ${
                store.pivot === p.key
                  ? "bg-ember-500/15 text-ember-300"
                  : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
              }`}
              title={p.description}
            >
              {p.label}
            </button>
          ))}
        </div>
        <div className="h-7 w-px bg-slate-700/60" />
        <button
          type="button"
          onClick={() => act("toggleOnlyEffective")}
          className={`rounded px-3 py-1.5 text-xs font-semibold transition-colors ${
            store.showOnlyEffective
              ? "bg-ember-500/15 text-ember-300"
              : "border border-slate-700/60 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
          }`}
        >
          {store.showOnlyEffective ? "Nur Wirksames" : "Alles anzeigen"}
        </button>
        <button
          type="button"
          onClick={() =>
            act("setUiMode", store.uiMode === "diff" ? "explore" : "diff")
          }
          className={`rounded px-3 py-1.5 text-xs font-semibold transition-colors ${
            store.uiMode === "diff"
              ? "bg-beam-400/15 text-beam-400"
              : "border border-slate-700/60 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
          }`}
        >
          {store.uiMode === "diff" ? "Diff aktiv" : "Soll/Ist-Diff"}
        </button>
      </div>

      <div className="flex items-center gap-5">
        <BudgetHud report={budget} />
        <div className="h-7 w-px bg-slate-700/60" />
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => act("undo")}
            disabled={!store.canUndo}
            className="rounded p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-200 disabled:opacity-40"
            title="Rückgängig (Cmd/Ctrl+Z)"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path
                d="M3 7h11a5 5 0 0 1 0 10H8"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M6 4 3 7l3 3"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => act("redo")}
            disabled={!store.canRedo}
            className="rounded p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-200 disabled:opacity-40"
            title="Wiederholen (Cmd/Ctrl+Shift+Z)"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path
                d="M21 7H10a5 5 0 0 0 0 10h6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="m18 4 3 3-3 3"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => act("setBaseline")}
            className="ml-2 rounded border border-slate-700/60 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            title="Aktuellen Zustand als neue Baseline setzen"
          >
            Baseline setzen
          </button>
        </div>
      </div>
    </header>
  );
}
