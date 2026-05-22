import type { EffectVector } from "../schema";
import { EffectDimensionMeta } from "../schema";

interface Props {
  vector: EffectVector;
  comparison?: EffectVector;
  size?: number;
  maxValue?: number;
  className?: string;
  showLabels?: boolean;
}

const KEYS: (keyof EffectVector)[] = ["time", "revenue", "risk", "ux", "data"];

export function EffectRadar({
  vector,
  comparison,
  size = 220,
  maxValue = 5,
  className,
  showLabels = true,
}: Props) {
  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.38;
  const angleFor = (i: number) =>
    -Math.PI / 2 + (i * 2 * Math.PI) / KEYS.length;

  const polyPoints = (v: EffectVector) =>
    KEYS.map((k, i) => {
      const value = Math.min(maxValue, v[k]);
      const a = angleFor(i);
      const radius = (value / maxValue) * r;
      return `${cx + Math.cos(a) * radius},${cy + Math.sin(a) * radius}`;
    }).join(" ");

  const rings = [0.25, 0.5, 0.75, 1];

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className={className}
    >
      {rings.map((p, i) => (
        <polygon
          key={i}
          points={KEYS.map((_, ki) => {
            const a = angleFor(ki);
            return `${cx + Math.cos(a) * r * p},${cy + Math.sin(a) * r * p}`;
          }).join(" ")}
          fill="none"
          stroke="rgba(148, 163, 184, 0.18)"
          strokeWidth={1}
        />
      ))}
      {KEYS.map((k, i) => {
        const a = angleFor(i);
        const x2 = cx + Math.cos(a) * r;
        const y2 = cy + Math.sin(a) * r;
        return (
          <line
            key={k}
            x1={cx}
            y1={cy}
            x2={x2}
            y2={y2}
            stroke="rgba(148, 163, 184, 0.18)"
            strokeWidth={1}
          />
        );
      })}
      {comparison && (
        <polygon
          points={polyPoints(comparison)}
          fill="rgba(96, 165, 250, 0.15)"
          stroke="rgba(96, 165, 250, 0.6)"
          strokeWidth={1.5}
          strokeDasharray="4 3"
        />
      )}
      <polygon
        points={polyPoints(vector)}
        fill="rgba(251, 191, 36, 0.18)"
        stroke="rgba(251, 191, 36, 0.95)"
        strokeWidth={2}
      />
      {showLabels &&
        KEYS.map((k, i) => {
          const a = angleFor(i);
          const lx = cx + Math.cos(a) * (r + 16);
          const ly = cy + Math.sin(a) * (r + 16);
          const meta = EffectDimensionMeta[k];
          return (
            <text
              key={k}
              x={lx}
              y={ly}
              textAnchor="middle"
              dominantBaseline="middle"
              className="fill-slate-300 font-mono"
              fontSize="10"
            >
              {meta.short}
            </text>
          );
        })}
    </svg>
  );
}
