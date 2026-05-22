import { useState } from "react";
import type { SOP } from "../schema";

interface Props {
  sop: SOP;
  initialOpen?: boolean;
}

export function SopCard({ sop, initialOpen = false }: Props) {
  const [open, setOpen] = useState(initialOpen);
  const labels = sop.labels ?? [];
  const requirements = sop.requirements ?? [];
  const deliverables = sop.deliverables ?? [];
  const steps = sop.steps ?? [];
  const checklist = sop.checklist ?? [];
  const totalChecks = checklist.length;
  const doneChecks = checklist.filter((c) => c.done).length;
  const completion = totalChecks > 0 ? Math.round((doneChecks / totalChecks) * 100) : 0;
  return (
    <div className="rounded-md border border-slate-700/60 bg-ink-900/70">
      <button
        type="button"
        className="flex w-full items-start justify-between gap-3 px-3 py-2.5 text-left transition-colors hover:bg-slate-800/50"
        onClick={() => setOpen((o) => !o)}
      >
        <div className="flex min-w-0 flex-col">
          <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider text-slate-500">
            <span>{sop.code}</span>
            {sop.estimatedHours != null && (
              <span className="rounded bg-ink-800 px-1.5 py-0.5 text-slate-400">
                ~{sop.estimatedHours}h
              </span>
            )}
          </div>
          <div className="truncate text-sm font-semibold text-slate-100">
            {sop.name}
          </div>
          <div className="truncate text-[11px] text-slate-400">
            {sop.summary}
          </div>
        </div>
        <div className="flex flex-col items-end gap-1">
          {totalChecks > 0 && (
            <div className="font-mono text-[10px] text-slate-400">
              {doneChecks}/{totalChecks}
              {completion === 100 && <span className="ml-1 text-glade-400">✓</span>}
            </div>
          )}
          <span
            className={`inline-block text-slate-500 transition-transform ${
              open ? "rotate-180" : ""
            }`}
          >
            ▾
          </span>
        </div>
      </button>
      {open && (
        <div className="animate-floatIn space-y-3 border-t border-slate-700/60 px-3 py-3 text-[12px] text-slate-300">
          {labels.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {labels.map((l) => (
                <span
                  key={l}
                  className="rounded bg-ink-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-400"
                >
                  {l}
                </span>
              ))}
            </div>
          )}
          {requirements.length > 0 && (
            <div>
              <h5 className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Anforderungen
              </h5>
              <ul className="space-y-1">
                {requirements.map((r, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-slate-600">·</span>
                    <span>{r.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {deliverables.length > 0 && (
            <div>
              <h5 className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Deliverables
              </h5>
              <ul className="space-y-1">
                {deliverables.map((d, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-glade-400">→</span>
                    <span>{d.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {steps.length > 0 && (
            <div>
              <h5 className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Ablauf
              </h5>
              <ol className="space-y-1 pl-3">
                {steps.map((s, i) => (
                  <li key={i} className="text-slate-300">
                    <span className="font-mono text-[10px] text-slate-500">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="ml-2">{s}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}
          {checklist.length > 0 && (
            <div>
              <h5 className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Akzeptanz-Checkliste
              </h5>
              <ul className="space-y-1">
                {checklist.map((c) => (
                  <li key={c.id} className="flex items-center gap-2">
                    <span
                      className={`flex h-3.5 w-3.5 items-center justify-center rounded-sm border ${
                        c.done
                          ? "border-glade-400 bg-glade-400/20 text-glade-400"
                          : "border-slate-600"
                      }`}
                    >
                      {c.done && <span className="text-[10px]">✓</span>}
                    </span>
                    <span className={c.done ? "text-slate-500 line-through" : ""}>
                      {c.label}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
