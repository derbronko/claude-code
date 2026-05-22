import type {
  CatalogNode,
  CustomerProfile,
  SpecializationAxis,
} from "../schema";

export interface CoverageScores {
  axisId: string;
  label: string;
  description: string;
  color: string;
  theoretical: number; // 0..1 – Anteil im Master-Katalog (immer 1, wenn axis vollständig)
  available: number; // 0..1 – Katalog-Nodes mit available true
  present: number; // 0..1 – tatsächlich vorhanden
  effective: number; // 0..1 – tatsächlich wirksam (Level-gewichtet)
  potentialUntapped: number; // present - effective (Lücke "haben aber nicht nutzen")
  planningGap: number; // available - present (was wäre noch möglich)
}

export function computeCoverage(
  profile: CustomerProfile,
  nodes: CatalogNode[],
  specs: SpecializationAxis[],
): CoverageScores[] {
  const nodesById = new Map(nodes.map((n) => [n.id, n]));
  return specs.map((spec) => {
    let denom = 0;
    let available = 0;
    let present = 0;
    let effective = 0;
    for (const [nodeId, weight] of Object.entries(spec.weights)) {
      const node = nodesById.get(nodeId);
      if (!node) continue;
      denom += weight;
      const entry = profile.entries[nodeId];
      if (!entry) continue;
      if (entry.status.available) available += weight;
      if (entry.status.present) present += weight;
      if (entry.status.effective) {
        const levelFactor = node.maxLevel === 0 ? 1 : entry.level / node.maxLevel;
        effective += weight * Math.max(0.1, levelFactor);
      }
    }
    const norm = denom > 0 ? denom : 1;
    const ava = available / norm;
    const pre = present / norm;
    const eff = effective / norm;
    return {
      axisId: spec.id,
      label: spec.label,
      description: spec.description,
      color: spec.color,
      theoretical: 1,
      available: clamp01(ava),
      present: clamp01(pre),
      effective: clamp01(eff),
      potentialUntapped: clamp01(pre - eff),
      planningGap: clamp01(ava - pre),
    };
  });
}

function clamp01(x: number): number {
  if (Number.isNaN(x)) return 0;
  return Math.max(0, Math.min(1, x));
}
