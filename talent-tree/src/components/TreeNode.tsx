import { memo, type MouseEvent } from "react";
import type { CatalogNode, NodeProfileEntry } from "../schema";
import { NodeShape, type NodeVisualStatus } from "./NodeShape";

interface Props {
  node: CatalogNode;
  entry: NodeProfileEntry;
  x: number;
  y: number;
  axisColor: string;
  status: NodeVisualStatus;
  selected: boolean;
  hovered: boolean;
  inPreview: boolean;
  dim: boolean;
  onClick: (id: string, e: MouseEvent) => void;
  onHover: (id: string | null) => void;
}

export const TreeNode = memo(function TreeNode({
  node,
  entry,
  x,
  y,
  axisColor,
  status,
  selected,
  hovered,
  inPreview,
  dim,
  onClick,
  onHover,
}: Props) {
  const labelY = labelOffsetFor(node.kind) + (node.kind === "system" ? 14 : 8);
  const wrap = wrapLabel(node.name, node.kind === "system" ? 18 : 14);
  return (
    <g
      transform={`translate(${x}, ${y})`}
      style={{ cursor: "pointer", opacity: dim ? 0.45 : 1 }}
      onMouseEnter={() => onHover(node.id)}
      onMouseLeave={() => onHover(null)}
      onClick={(e) => onClick(node.id, e)}
    >
      <NodeShape
        kind={node.kind}
        status={status}
        level={entry.level}
        maxLevel={node.maxLevel}
        axisColor={axisColor}
        selected={selected}
        hovered={hovered}
        inPreview={inPreview}
        isDimmed={dim}
      />
      <g transform={`translate(0, ${labelY})`} pointerEvents="none">
        {wrap.map((line, i) => (
          <text
            key={i}
            x={0}
            y={i * 12}
            textAnchor="middle"
            className={
              status === "effective"
                ? "fill-slate-100 font-semibold text-glow-ember"
                : status === "available"
                  ? "fill-slate-500"
                  : "fill-slate-200"
            }
            fontSize={node.kind === "system" ? 12 : 10}
            fontFamily='"Inter", system-ui, sans-serif'
          >
            {line}
          </text>
        ))}
        {node.vendor && node.kind === "system" && (
          <text
            x={0}
            y={wrap.length * 12 + 4}
            textAnchor="middle"
            className="fill-slate-500"
            fontSize={9}
            fontFamily='"JetBrains Mono", ui-monospace, monospace'
          >
            {node.vendor.toUpperCase()}
          </text>
        )}
      </g>
    </g>
  );
});

function labelOffsetFor(kind: CatalogNode["kind"]): number {
  switch (kind) {
    case "system":
      return 42;
    case "module":
      return 30;
    case "integration":
      return 28;
    case "capability":
      return 22;
  }
}

function wrapLabel(s: string, maxChars: number): string[] {
  if (s.length <= maxChars) return [s];
  const words = s.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > maxChars && cur) {
      lines.push(cur.trim());
      cur = w;
    } else {
      cur = (cur + " " + w).trim();
    }
  }
  if (cur) lines.push(cur);
  return lines.slice(0, 2);
}
