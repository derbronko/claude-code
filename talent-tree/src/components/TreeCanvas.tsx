import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { useStore, useAction } from "../state/store";
import { computeLayout } from "../lib/layout";
import {
  buildPrerequisiteIndex,
  highestFlag,
  previewActivation,
} from "../lib/activation";
import { TreeEdge } from "./TreeEdge";
import { TreeNode } from "./TreeNode";
import type { NodeVisualStatus } from "./NodeShape";

export function TreeCanvas() {
  const store = useStore();
  const act = useAction();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ w: 800, h: 600 });
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef<{
    startX: number;
    startY: number;
    panX: number;
    panY: number;
    moved: boolean;
  } | null>(null);

  // Observe container size
  useEffect(() => {
    if (!containerRef.current) return;
    const obs = new ResizeObserver(([entry]) => {
      setSize({ w: entry.contentRect.width, h: entry.contentRect.height });
    });
    obs.observe(containerRef.current);
    return () => obs.disconnect();
  }, []);

  const layout = useMemo(
    () => computeLayout(store.catalog.nodes, store.catalog.axes, store.pivot),
    [store.catalog.nodes, store.catalog.axes, store.pivot],
  );

  // Fit-to-view on first render and on pivot change
  const lastPivotRef = useRef<string | null>(null);
  const hasFitRef = useRef(false);
  useEffect(() => {
    if (size.w < 100 || size.h < 100) return;
    const pivotChanged = lastPivotRef.current !== store.pivot;
    if (hasFitRef.current && !pivotChanged) return;
    lastPivotRef.current = store.pivot;
    hasFitRef.current = true;
    const w = layout.bounds.maxX - layout.bounds.minX + 240;
    const h = layout.bounds.maxY - layout.bounds.minY + 240;
    if (w === 0 || h === 0) return;
    const zoomX = size.w / w;
    const zoomY = (size.h - 120) / h;
    const fit = Math.max(0.35, Math.min(1.2, Math.min(zoomX, zoomY)));
    act("setZoom", fit);
    act("setPan", 0, 0);
  }, [size.w, size.h, store.pivot, layout.bounds, act]);

  const parentIndex = useMemo(
    () => buildPrerequisiteIndex(store.catalog.edges).parents,
    [store.catalog.edges],
  );

  const preview = useMemo(() => {
    if (!store.hoveredNodeId || store.hoveredNodeId === store.selectedNodeId)
      return null;
    const entry = store.profile.entries[store.hoveredNodeId];
    if (!entry) return null;
    if (entry.status.effective) return null;
    return previewActivation(
      store.profile,
      store.nodesById,
      parentIndex,
      store.hoveredNodeId,
      "effective",
    );
  }, [
    store.hoveredNodeId,
    store.selectedNodeId,
    store.profile,
    store.nodesById,
    parentIndex,
  ]);

  const previewSet = useMemo(() => {
    const s = new Set<string>();
    if (preview && store.hoveredNodeId) {
      s.add(store.hoveredNodeId);
      preview.added.forEach((id) => s.add(id));
    }
    return s;
  }, [preview, store.hoveredNodeId]);

  const statusOf = useCallback(
    (id: string): NodeVisualStatus => {
      const entry = store.profile.entries[id];
      if (!entry) return "available";
      return highestFlag(entry);
    },
    [store.profile.entries],
  );

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.target instanceof Element && e.target.closest("[data-node]")) return;
    if (e.button !== 0) return;
    setIsDragging(true);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      panX: store.pan.x,
      panY: store.pan.y,
      moved: false,
    };
    (e.target as Element).setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.abs(dx) + Math.abs(dy) > 4) dragRef.current.moved = true;
    act("setPan", dragRef.current.panX + dx, dragRef.current.panY + dy);
  };

  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    setIsDragging(false);
    const moved = dragRef.current?.moved;
    dragRef.current = null;
    if (!moved && e.target === e.currentTarget) {
      act("select", null);
    }
  };

  // Wheel event: attach via addEventListener with passive:false so we can preventDefault
  const wheelStateRef = useRef({
    zoom: store.zoom,
    panX: store.pan.x,
    panY: store.pan.y,
  });
  wheelStateRef.current = {
    zoom: store.zoom,
    panX: store.pan.x,
    panY: store.pan.y,
  };

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
      const { zoom, panX, panY } = wheelStateRef.current;
      const newZoom = Math.max(0.3, Math.min(2.5, zoom * factor));
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const dx = (mx - cx - panX) * (1 - newZoom / zoom);
      const dy = (my - cy - panY) * (1 - newZoom / zoom);
      act("setZoom", newZoom);
      act("setPan", panX + dx, panY + dy);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [act]);

  const onNodeClick = (id: string, e: ReactMouseEvent) => {
    e.stopPropagation();
    act("select", id);
  };

  const onNodeHover = (id: string | null) => {
    act("hover", id);
  };

  // Center content initially via viewBox-style transform
  const centerX = size.w / 2;
  const centerY = size.h / 2;

  return (
    <div
      ref={containerRef}
      className={`tree-canvas relative h-full w-full select-none ${
        isDragging ? "dragging" : ""
      }`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <svg
        width={size.w}
        height={size.h}
        viewBox={`0 0 ${size.w} ${size.h}`}
        style={{ display: "block" }}
      >
        <g
          transform={`translate(${centerX + store.pan.x}, ${
            centerY + store.pan.y
          }) scale(${store.zoom}) translate(${
            -(layout.bounds.maxX + layout.bounds.minX) / 2
          }, ${-((layout.bounds.maxY + layout.bounds.minY) / 2)})`}
        >
          {/* Column headers */}
          {layout.columns.map((col) => {
            const headerY = layout.bounds.minY - 60;
            return (
              <g key={col.key} transform={`translate(${col.x}, ${headerY})`}>
                <rect
                  x={-(col.span / 2) + 12}
                  y={-22}
                  width={col.span - 24}
                  height={42}
                  rx={6}
                  fill="rgba(15, 23, 42, 0.55)"
                  stroke={col.color}
                  strokeOpacity={0.45}
                  strokeWidth={1}
                />
                <text
                  textAnchor="middle"
                  className="fill-slate-100"
                  fontSize={13}
                  fontFamily='"Cinzel", Georgia, serif'
                  fontWeight={600}
                  style={{
                    textShadow: `0 0 8px ${col.color}66`,
                  }}
                >
                  {col.label}
                </text>
                <text
                  y={14}
                  textAnchor="middle"
                  className="fill-slate-400"
                  fontSize={9}
                  fontFamily='"JetBrains Mono", ui-monospace, monospace'
                >
                  {col.description?.slice(0, 60) ?? ""}
                </text>
              </g>
            );
          })}

          {/* Edges */}
          <g>
            {store.catalog.edges.map((edge) => {
              const fromPos = layout.positions.get(edge.from);
              const toPos = layout.positions.get(edge.to);
              if (!fromPos || !toPos) return null;
              const edgeInPreview =
                previewSet.has(edge.from) && previewSet.has(edge.to);
              return (
                <TreeEdge
                  key={edge.id}
                  edge={edge}
                  from={fromPos}
                  to={toPos}
                  fromStatus={statusOf(edge.from)}
                  toStatus={statusOf(edge.to)}
                  inPreview={edgeInPreview}
                  dim={
                    store.selectedNodeId !== null &&
                    edge.from !== store.selectedNodeId &&
                    edge.to !== store.selectedNodeId &&
                    !edgeInPreview
                  }
                />
              );
            })}
          </g>

          {/* Nodes */}
          <g>
            {store.catalog.nodes.map((node) => {
              const pos = layout.positions.get(node.id);
              if (!pos) return null;
              const entry = store.profile.entries[node.id];
              if (!entry) return null;
              const status = statusOf(node.id);
              const axisColor =
                store.catalog.axes.find((a) => a.id === node.axis)
                  ?.primaryColor ?? "#94a3b8";
              const selected = store.selectedNodeId === node.id;
              const hovered = store.hoveredNodeId === node.id;
              const inPreview = previewSet.has(node.id) && !selected && !hovered;
              const dim =
                store.showOnlyEffective && status !== "effective" && !selected;
              return (
                <g key={node.id} data-node={node.id}>
                  <TreeNode
                    node={node}
                    entry={entry}
                    x={pos.x}
                    y={pos.y}
                    axisColor={axisColor}
                    status={status}
                    selected={selected}
                    hovered={hovered}
                    inPreview={inPreview}
                    dim={dim}
                    onClick={onNodeClick}
                    onHover={onNodeHover}
                  />
                </g>
              );
            })}
          </g>
        </g>
      </svg>

      {/* Preview HUD */}
      {preview && store.hoveredNodeId && preview.added.length > 0 && (
        <div className="parchment pointer-events-none absolute bottom-4 left-1/2 max-w-md -translate-x-1/2 rounded-md px-3 py-2 text-xs text-slate-200 shadow-lg">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-beam-400">Civ-Aktivierung</span>
            <span className="text-slate-500">·</span>
            <span>
              zieht{" "}
              <span className="font-mono text-slate-100">
                {preview.added.length}
              </span>{" "}
              Vorgänger mit
            </span>
            {preview.extraLicenseCost > 0 && (
              <>
                <span className="text-slate-500">·</span>
                <span>
                  +
                  <span className="font-mono text-ember-400">
                    {Math.round(preview.extraLicenseCost)} €/Mo
                  </span>
                </span>
              </>
            )}
            {preview.extraImplementationDays > 0 && (
              <>
                <span className="text-slate-500">·</span>
                <span>
                  +
                  <span className="font-mono text-ember-400">
                    {Math.round(preview.extraImplementationDays)} Tage
                  </span>
                </span>
              </>
            )}
          </div>
          <div className="mt-1 truncate text-[10px] text-slate-400">
            {preview.added
              .slice(0, 4)
              .map((id) => store.nodesById.get(id)?.name ?? id)
              .join(" · ")}
            {preview.added.length > 4 && ` … +${preview.added.length - 4}`}
          </div>
        </div>
      )}

      {/* Zoom indicator */}
      <div className="parchment pointer-events-none absolute bottom-4 right-4 rounded-md px-2.5 py-1 font-mono text-[10px] text-slate-400">
        {Math.round(store.zoom * 100)}%
      </div>
    </div>
  );
}
