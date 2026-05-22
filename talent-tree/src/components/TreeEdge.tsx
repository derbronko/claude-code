import type { CatalogEdge } from "../schema";
import type { NodePosition } from "../lib/layout";
import type { NodeVisualStatus } from "./NodeShape";

interface Props {
  edge: CatalogEdge;
  from: NodePosition;
  to: NodePosition;
  fromStatus: NodeVisualStatus;
  toStatus: NodeVisualStatus;
  dim?: boolean;
  inPreview?: boolean;
}

export function TreeEdge({
  edge,
  from,
  to,
  fromStatus,
  toStatus,
  dim,
  inPreview,
}: Props) {
  const path = buildPath(from, to);
  const bothEffective =
    fromStatus === "effective" && toStatus === "effective";
  const bothPresent =
    (fromStatus === "effective" || fromStatus === "present") &&
    (toStatus === "effective" || toStatus === "present");

  let stroke = "rgba(100, 116, 139, 0.35)";
  let strokeWidth = 1.2;
  let dasharray: string | undefined;
  let glow: string | undefined;

  switch (edge.kind) {
    case "prerequisite":
      if (bothEffective) {
        stroke = "rgba(251, 191, 36, 0.85)";
        glow = "drop-shadow(0 0 4px rgba(251, 191, 36, 0.55))";
        strokeWidth = 2.4;
      } else if (bothPresent) {
        stroke = "rgba(45, 212, 191, 0.65)";
        strokeWidth = 2;
      } else {
        stroke = "rgba(148, 163, 184, 0.5)";
        strokeWidth = 1.6;
      }
      break;
    case "recommendation":
      stroke = "rgba(148, 163, 184, 0.45)";
      dasharray = "4 3";
      strokeWidth = 1.3;
      break;
    case "synergy":
      stroke = bothEffective
        ? "rgba(252, 211, 77, 0.95)"
        : "rgba(252, 211, 77, 0.4)";
      dasharray = "2 4";
      strokeWidth = bothEffective ? 2.2 : 1.4;
      if (bothEffective)
        glow = "drop-shadow(0 0 6px rgba(252, 211, 77, 0.6))";
      break;
    case "conflict":
      stroke = "rgba(248, 113, 113, 0.85)";
      dasharray = "1 4";
      strokeWidth = 1.6;
      break;
  }

  const opacity = dim ? 0.18 : 1;

  if (inPreview && edge.kind === "prerequisite") {
    stroke = "rgba(96, 165, 250, 0.95)";
    glow = "drop-shadow(0 0 5px rgba(96, 165, 250, 0.7))";
    strokeWidth = 2.4;
  }

  return (
    <path
      d={path}
      fill="none"
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeDasharray={dasharray}
      style={{ filter: glow, opacity }}
      className={
        edge.kind === "synergy" && bothEffective
          ? "animate-pulseGlow"
          : inPreview
            ? "animate-pulseGlow"
            : undefined
      }
    />
  );
}

function buildPath(from: NodePosition, to: NodePosition): string {
  const dy = to.y - from.y;
  const dx = to.x - from.x;
  const mid = from.y + dy / 2;
  // S-curve for tier-difference visually pleasant
  if (Math.abs(dx) < 4 && Math.abs(dy) > 8) {
    return `M ${from.x} ${from.y} L ${to.x} ${to.y}`;
  }
  return `M ${from.x} ${from.y} C ${from.x} ${mid}, ${to.x} ${mid}, ${to.x} ${to.y}`;
}
