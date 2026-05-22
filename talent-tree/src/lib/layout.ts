import type { AxisDefinition, Bereich, CatalogNode, JourneyPhase } from "../schema";
import { BereichMeta, JourneyMeta } from "../schema";

export type PivotMode = "software" | "journey" | "bereich";

export interface NodePosition {
  x: number;
  y: number;
}

export interface ColumnHeader {
  key: string;
  label: string;
  description?: string;
  color: string;
  x: number;
  span: number;
}

export interface LayoutResult {
  positions: Map<string, NodePosition>;
  columns: ColumnHeader[];
  bounds: { minX: number; maxX: number; minY: number; maxY: number };
}

export const X_GAP = 220;
export const Y_GAP = 150;
export const LANE_WIDTH = 110;

export function getPivotKey(node: CatalogNode, mode: PivotMode): string {
  switch (mode) {
    case "software":
      return node.axis;
    case "journey":
      return node.journeyPhases?.[0] ?? "_none_";
    case "bereich":
      return node.bereich;
  }
}

function columnOrder(
  mode: PivotMode,
  axes: AxisDefinition[],
  presentKeys: Set<string>,
): string[] {
  if (mode === "software") {
    return axes.filter((a) => presentKeys.has(a.id)).map((a) => a.id);
  }
  if (mode === "journey") {
    const order: JourneyPhase[] = [
      "awareness",
      "acquisition",
      "conversion",
      "retention",
      "service",
    ];
    return order.filter((p) => presentKeys.has(p));
  }
  const order: Bereich[] = [
    "foundation",
    "data-sync",
    "marketing",
    "sales",
    "service-retention",
    "automation-intelligence",
  ];
  return order.filter((b) => presentKeys.has(b));
}

function columnMeta(
  mode: PivotMode,
  key: string,
  axes: AxisDefinition[],
): { label: string; description?: string; color: string } {
  if (mode === "software") {
    const a = axes.find((x) => x.id === key);
    return {
      label: a?.label ?? key,
      description: a?.description,
      color: a?.primaryColor ?? "#94a3b8",
    };
  }
  if (mode === "journey") {
    const m = JourneyMeta[key as JourneyPhase];
    return m
      ? { label: m.label, description: m.description, color: m.color }
      : { label: key, color: "#94a3b8" };
  }
  const m = BereichMeta[key as Bereich];
  return m
    ? { label: m.label, description: m.description, color: m.color }
    : { label: key, color: "#94a3b8" };
}

export function computeLayout(
  nodes: CatalogNode[],
  axes: AxisDefinition[],
  mode: PivotMode,
): LayoutResult {
  const grouped = new Map<string, CatalogNode[]>();
  for (const n of nodes) {
    const key = getPivotKey(n, mode);
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key)!.push(n);
  }

  const colKeys = columnOrder(mode, axes, new Set(grouped.keys()));
  const positions = new Map<string, NodePosition>();
  const columns: ColumnHeader[] = [];

  let cursorX = 0;
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  for (const key of colKeys) {
    const list = grouped.get(key) ?? [];
    const byTier = new Map<number, CatalogNode[]>();
    for (const n of list) {
      const t = n.position.tier;
      if (!byTier.has(t)) byTier.set(t, []);
      byTier.get(t)!.push(n);
    }

    let maxLaneSpan = 1;
    for (const list of byTier.values()) {
      maxLaneSpan = Math.max(maxLaneSpan, list.length);
    }
    const colWidth = Math.max(X_GAP, maxLaneSpan * LANE_WIDTH + 80);
    const colCenter = cursorX + colWidth / 2;

    for (const [tier, nodesAtTier] of byTier) {
      const sorted = [...nodesAtTier].sort(
        (a, b) =>
          (a.position.laneOffset ?? 0) - (b.position.laneOffset ?? 0) ||
          a.id.localeCompare(b.id),
      );
      const lanes = sorted.length;
      const lanesCenter = (lanes - 1) / 2;
      sorted.forEach((n, i) => {
        const x = colCenter + (i - lanesCenter) * LANE_WIDTH;
        const y = -tier * Y_GAP;
        positions.set(n.id, { x, y });
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      });
    }

    const meta = columnMeta(mode, key, axes);
    columns.push({
      key,
      label: meta.label,
      description: meta.description,
      color: meta.color,
      x: colCenter,
      span: colWidth,
    });

    cursorX += colWidth;
  }

  if (!Number.isFinite(minX)) {
    minX = 0;
    maxX = 0;
    minY = 0;
    maxY = 0;
  }

  return {
    positions,
    columns,
    bounds: { minX, maxX, minY, maxY },
  };
}
