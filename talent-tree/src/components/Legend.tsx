import { NodeShape } from "./NodeShape";

const kinds = [
  { kind: "system" as const, label: "System" },
  { kind: "module" as const, label: "Modul" },
  { kind: "integration" as const, label: "Integration" },
  { kind: "capability" as const, label: "Feature" },
];

const statusDots = [
  {
    label: "Wirksam",
    sub: "in Betrieb",
    cls: "bg-ember-500 shadow-[0_0_8px_rgba(251,191,36,0.7)]",
  },
  { label: "Vorhanden", sub: "Lizenz/System steht", cls: "bg-teal-400" },
  { label: "Geplant", sub: "kommt", cls: "bg-beam-400 animate-pulse" },
  { label: "Verfügbar", sub: "im Katalog", cls: "bg-slate-600" },
];

const edges = [
  { label: "Voraussetzung", cls: "stroke-slate-300", dash: undefined, w: 2 },
  { label: "Empfehlung", cls: "stroke-slate-500", dash: "4 3", w: 1.5 },
  { label: "Synergie", cls: "stroke-ember-400", dash: "2 3", w: 2 },
  { label: "Konflikt", cls: "stroke-rust-400", dash: "1 4", w: 2 },
];

export function Legend() {
  return (
    <div className="flex flex-col gap-3 text-[11px] text-slate-300">
      <div>
        <h4 className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
          Knoten-Typen
        </h4>
        <div className="grid grid-cols-2 gap-1.5">
          {kinds.map((k) => (
            <div key={k.kind} className="flex items-center gap-2">
              <svg width="22" height="22" viewBox="-12 -12 24 24">
                <NodeShape kind={k.kind} status="effective" level={3} maxLevel={3} />
              </svg>
              <span>{k.label}</span>
            </div>
          ))}
        </div>
      </div>
      <div>
        <h4 className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
          Status
        </h4>
        <div className="grid grid-cols-1 gap-1.5">
          {statusDots.map((s) => (
            <div key={s.label} className="flex items-center gap-2">
              <span className={`h-2.5 w-2.5 rounded-full ${s.cls}`} />
              <span className="text-slate-200">{s.label}</span>
              <span className="text-slate-500">— {s.sub}</span>
            </div>
          ))}
        </div>
      </div>
      <div>
        <h4 className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
          Kanten
        </h4>
        <div className="grid grid-cols-1 gap-1.5">
          {edges.map((e) => (
            <div key={e.label} className="flex items-center gap-2">
              <svg width="40" height="10">
                <line
                  x1={2}
                  y1={5}
                  x2={38}
                  y2={5}
                  className={e.cls}
                  strokeWidth={e.w}
                  strokeDasharray={e.dash}
                />
              </svg>
              <span>{e.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
