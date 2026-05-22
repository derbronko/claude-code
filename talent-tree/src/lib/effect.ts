import type {
  CatalogEdge,
  CatalogNode,
  CustomerProfile,
  EffectDimensionKey,
  EffectVector,
} from "../schema";

const ZERO_VECTOR: EffectVector = {
  time: 0,
  revenue: 0,
  risk: 0,
  ux: 0,
  data: 0,
};

const KEYS: EffectDimensionKey[] = ["time", "revenue", "risk", "ux", "data"];

/**
 * Scales the catalog effect vector by the realised level of the node.
 * Effect at level 0 = 0; max effect at maxLevel. Linear scaling.
 * If the node has an effectAtLevel override map, that wins.
 */
export function effectAtLevel(node: CatalogNode, level: number): EffectVector {
  const clamped = Math.max(0, Math.min(node.maxLevel, level));
  const override = node.effectAtLevel?.[String(clamped)];
  if (override) {
    return {
      time: override.time ?? node.effect.time,
      revenue: override.revenue ?? node.effect.revenue,
      risk: override.risk ?? node.effect.risk,
      ux: override.ux ?? node.effect.ux,
      data: override.data ?? node.effect.data,
    };
  }
  const factor = node.maxLevel === 0 ? 0 : clamped / node.maxLevel;
  return {
    time: node.effect.time * factor,
    revenue: node.effect.revenue * factor,
    risk: node.effect.risk * factor,
    ux: node.effect.ux * factor,
    data: node.effect.data * factor,
  };
}

export function addVectors(a: EffectVector, b: EffectVector): EffectVector {
  return {
    time: a.time + b.time,
    revenue: a.revenue + b.revenue,
    risk: a.risk + b.risk,
    ux: a.ux + b.ux,
    data: a.data + b.data,
  };
}

export function scaleVector(v: EffectVector, factor: number): EffectVector {
  return {
    time: v.time * factor,
    revenue: v.revenue * factor,
    risk: v.risk * factor,
    ux: v.ux * factor,
    data: v.data * factor,
  };
}

export interface AggregatedEffect {
  total: EffectVector;
  byNode: Map<string, EffectVector>;
  synergyBonuses: EffectVector;
}

export function aggregateEffect(
  profile: CustomerProfile,
  nodes: CatalogNode[],
  edges: CatalogEdge[],
): AggregatedEffect {
  let total = { ...ZERO_VECTOR };
  const byNode = new Map<string, EffectVector>();
  for (const node of nodes) {
    const entry = profile.entries[node.id];
    if (!entry || !entry.status.effective) continue;
    const v = effectAtLevel(node, entry.level);
    byNode.set(node.id, v);
    total = addVectors(total, v);
  }
  // synergy bonuses
  let synergyBonuses = { ...ZERO_VECTOR };
  for (const e of edges) {
    if (e.kind !== "synergy" || !e.synergyBoost) continue;
    const fromOn = profile.entries[e.from]?.status.effective;
    const toOn = profile.entries[e.to]?.status.effective;
    if (!fromOn || !toOn) continue;
    const boost: EffectVector = {
      time: e.synergyBoost.time ?? 0,
      revenue: e.synergyBoost.revenue ?? 0,
      risk: e.synergyBoost.risk ?? 0,
      ux: e.synergyBoost.ux ?? 0,
      data: e.synergyBoost.data ?? 0,
    };
    synergyBonuses = addVectors(synergyBonuses, boost);
  }
  total = addVectors(total, synergyBonuses);
  return { total, byNode, synergyBonuses };
}

/**
 * Concrete value aggregation (€/Monat & h/Woche) scaled by realised level.
 */
export function aggregateConcrete(
  profile: CustomerProfile,
  nodes: CatalogNode[],
): { revenueEurPerMonth: number; hoursPerWeek: number } {
  let revenue = 0;
  let hours = 0;
  for (const node of nodes) {
    const entry = profile.entries[node.id];
    if (!entry || !entry.status.effective) continue;
    const ce = node.concreteEffect;
    if (!ce) continue;
    const factor = node.maxLevel === 0 ? 1 : entry.level / node.maxLevel;
    if (ce.revenueEurPerMonth) revenue += ce.revenueEurPerMonth * factor;
    if (ce.hoursPerWeek) hours += ce.hoursPerWeek * factor;
  }
  return { revenueEurPerMonth: revenue, hoursPerWeek: hours };
}

export function vectorDiff(a: EffectVector, b: EffectVector): EffectVector {
  return {
    time: b.time - a.time,
    revenue: b.revenue - a.revenue,
    risk: b.risk - a.risk,
    ux: b.ux - a.ux,
    data: b.data - a.data,
  };
}

export function dimensionsList(): EffectDimensionKey[] {
  return [...KEYS];
}

export function maxDimension(v: EffectVector): number {
  return Math.max(v.time, v.revenue, v.risk, v.ux, v.data);
}

// Vector under "what if this node were effective" – used for hover previews
export function hypotheticalAggregate(
  profile: CustomerProfile,
  nodes: CatalogNode[],
  edges: CatalogEdge[],
  nodeId: string,
  newLevel = 3,
): EffectVector {
  const cur = profile.entries[nodeId];
  if (!cur) return aggregateEffect(profile, nodes, edges).total;
  const sandbox: CustomerProfile = {
    ...profile,
    entries: {
      ...profile.entries,
      [nodeId]: {
        ...cur,
        status: { ...cur.status, effective: true, present: true },
        level: Math.max(cur.level, newLevel),
      },
    },
  };
  return aggregateEffect(sandbox, nodes, edges).total;
}

function clearNode(profile: CustomerProfile, nodeId: string): CustomerProfile {
  const cur = profile.entries[nodeId];
  if (!cur) return profile;
  return {
    ...profile,
    entries: {
      ...profile.entries,
      [nodeId]: {
        ...cur,
        status: { ...cur.status, effective: false, present: false, planned: false },
        level: 0,
      },
    },
  };
}

export function effectDelta(
  profile: CustomerProfile,
  nodes: CatalogNode[],
  edges: CatalogEdge[],
  nodeId: string,
): EffectVector {
  const cur = profile.entries[nodeId];
  if (!cur || !cur.status.effective)
    return { time: 0, revenue: 0, risk: 0, ux: 0, data: 0 };
  const withNode = aggregateEffect(profile, nodes, edges).total;
  const without = aggregateEffect(
    clearNode(profile, nodeId),
    nodes,
    edges,
  ).total;
  return vectorDiff(without, withNode);
}
