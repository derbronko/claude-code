import type { NodeKind } from "../schema";
import type { ReactNode, SVGProps } from "react";

export type NodeVisualStatus =
  | "effective"
  | "present"
  | "planned"
  | "available";

interface Props {
  kind: NodeKind;
  status: NodeVisualStatus;
  level: number;
  maxLevel: number;
  axisColor?: string;
  selected?: boolean;
  hovered?: boolean;
  inPreview?: boolean;
  size?: number;
  isDimmed?: boolean;
}

const KIND_SIZES: Record<NodeKind, number> = {
  system: 42,
  module: 30,
  integration: 28,
  capability: 22,
};

const STATUS_FILL: Record<NodeVisualStatus, string> = {
  effective: "rgba(251, 191, 36, 0.9)",
  present: "rgba(45, 212, 191, 0.32)",
  planned: "rgba(96, 165, 250, 0.18)",
  available: "rgba(30, 41, 59, 0.55)",
};

const STATUS_STROKE: Record<NodeVisualStatus, string> = {
  effective: "rgba(252, 211, 77, 0.95)",
  present: "rgba(45, 212, 191, 0.95)",
  planned: "rgba(96, 165, 250, 0.85)",
  available: "rgba(100, 116, 139, 0.4)",
};

type ShapeStyle = {
  fill: string;
  stroke: string;
  strokeWidth: number;
  strokeDasharray?: string;
  opacity?: number;
  className?: string;
};

export function NodeShape({
  kind,
  status,
  level,
  maxLevel,
  axisColor,
  selected,
  hovered,
  inPreview,
  size,
  isDimmed,
}: Props) {
  const r = size ?? KIND_SIZES[kind];
  const fill = STATUS_FILL[status];
  const stroke = STATUS_STROKE[status];
  const opacity = isDimmed ? 0.32 : 1;

  const effectiveTint =
    status === "effective" && axisColor
      ? mixHex(axisColor, "#fbbf24", 0.45)
      : null;

  const bodyStyle: ShapeStyle = {
    fill: effectiveTint ?? fill,
    stroke,
    strokeWidth: status === "effective" ? 2.2 : 1.6,
    strokeDasharray: status === "planned" ? "4 3" : undefined,
    opacity,
  };

  return (
    <g>
      {(selected || hovered || inPreview) && (
        <ShapeOf
          kind={kind}
          r={r + 6}
          style={{
            fill: "none",
            stroke: selected
              ? "rgba(251, 191, 36, 1)"
              : inPreview
                ? "rgba(96, 165, 250, 0.9)"
                : "rgba(148, 163, 184, 0.6)",
            strokeWidth: selected ? 2.5 : 1.8,
          }}
        />
      )}
      {status === "effective" && (
        <ShapeOf
          kind={kind}
          r={r + 3}
          style={{
            fill: "none",
            stroke: "rgba(251, 191, 36, 0.45)",
            strokeWidth: 3,
            className: "animate-pulseGlow",
          }}
        />
      )}
      <ShapeOf kind={kind} r={r} style={bodyStyle} />

      {maxLevel > 0 && status !== "available" && (
        <LevelDots
          level={level}
          maxLevel={maxLevel}
          y={-(r + 8)}
          accent={status === "effective"}
        />
      )}
      {status === "present" && (
        <UnusedPotentialBadge x={r * 0.7} y={-(r * 0.7)} />
      )}
    </g>
  );
}

function UnusedPotentialBadge({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <circle r={7} fill="#0f172a" stroke="#2dd4bf" strokeWidth={1.6} />
      <path
        d="M -1.5 -3 L -3 0.5 L 0 0.5 L -1.5 3.5 L 2 -0.5 L -0.5 -0.5 L 1 -3 Z"
        fill="#2dd4bf"
      />
    </g>
  );
}

function ShapeOf({
  kind,
  r,
  style,
}: {
  kind: NodeKind;
  r: number;
  style: ShapeStyle;
}): ReactNode {
  const common: SVGProps<SVGElement> = {
    fill: style.fill,
    stroke: style.stroke,
    strokeWidth: style.strokeWidth,
    strokeDasharray: style.strokeDasharray,
    opacity: style.opacity,
    className: style.className,
  };
  switch (kind) {
    case "system":
      return (
        <polygon
          points={hexPoints(r, true)}
          {...(common as SVGProps<SVGPolygonElement>)}
        />
      );
    case "module":
      return (
        <rect
          x={-r}
          y={-r}
          width={r * 2}
          height={r * 2}
          rx={r * 0.28}
          ry={r * 0.28}
          {...(common as SVGProps<SVGRectElement>)}
        />
      );
    case "integration":
      return (
        <polygon
          points={`0,${-r} ${r},0 0,${r} ${-r},0`}
          {...(common as SVGProps<SVGPolygonElement>)}
        />
      );
    case "capability":
      return (
        <circle
          cx={0}
          cy={0}
          r={r}
          {...(common as SVGProps<SVGCircleElement>)}
        />
      );
  }
}

function LevelDots({
  level,
  maxLevel,
  y,
  accent,
}: {
  level: number;
  maxLevel: number;
  y: number;
  accent: boolean;
}) {
  const dots: ReactNode[] = [];
  const gap = 5.5;
  const startX = -((maxLevel - 1) * gap) / 2;
  for (let i = 0; i < maxLevel; i++) {
    const filled = i < level;
    dots.push(
      <circle
        key={i}
        cx={startX + i * gap}
        cy={y}
        r={1.8}
        fill={filled ? (accent ? "#fde68a" : "#94a3b8") : "transparent"}
        stroke={accent ? "#fbbf24" : "#475569"}
        strokeWidth={1}
      />,
    );
  }
  return <g>{dots}</g>;
}

function hexPoints(r: number, pointTop?: boolean): string {
  const pts: string[] = [];
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i + (pointTop ? -Math.PI / 2 : 0);
    pts.push(`${Math.cos(a) * r},${Math.sin(a) * r}`);
  }
  return pts.join(" ");
}

function mixHex(a: string, b: string, t: number): string {
  const pa = parseHex(a);
  const pb = parseHex(b);
  const r = Math.round(pa[0] * (1 - t) + pb[0] * t);
  const g = Math.round(pa[1] * (1 - t) + pb[1] * t);
  const bl = Math.round(pa[2] * (1 - t) + pb[2] * t);
  return `rgb(${r}, ${g}, ${bl})`;
}

function parseHex(s: string): [number, number, number] {
  const m = s.replace("#", "");
  const v =
    m.length === 3
      ? m.split("").map((c) => parseInt(c + c, 16))
      : [
          parseInt(m.slice(0, 2), 16),
          parseInt(m.slice(2, 4), 16),
          parseInt(m.slice(4, 6), 16),
        ];
  return [v[0], v[1], v[2]];
}
