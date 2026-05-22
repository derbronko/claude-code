import type {
  CatalogEdge,
  CatalogNode,
  CustomerProfile,
  NodeProfileEntry,
} from "../schema";

export type StatusFlag = "available" | "planned" | "present" | "effective";

const FLAG_ORDER: StatusFlag[] = ["available", "planned", "present", "effective"];

export function flagRank(flag: StatusFlag): number {
  return FLAG_ORDER.indexOf(flag);
}

export function highestFlag(entry: NodeProfileEntry): StatusFlag {
  if (entry.status.effective) return "effective";
  if (entry.status.present) return "present";
  if (entry.status.planned) return "planned";
  return "available";
}

export function isEffective(entry: NodeProfileEntry): boolean {
  return entry.status.effective;
}

export function isPresent(entry: NodeProfileEntry): boolean {
  return entry.status.present || entry.status.effective;
}

export function isPlanned(entry: NodeProfileEntry): boolean {
  return entry.status.planned;
}

// Build the prerequisite graph: child -> [parents]
export function buildPrerequisiteIndex(edges: CatalogEdge[]) {
  const parents = new Map<string, string[]>();
  const children = new Map<string, string[]>();
  for (const e of edges) {
    if (e.kind !== "prerequisite") continue;
    if (!parents.has(e.to)) parents.set(e.to, []);
    parents.get(e.to)!.push(e.from);
    if (!children.has(e.from)) children.set(e.from, []);
    children.get(e.from)!.push(e.to);
  }
  return { parents, children };
}

export interface ActivationPreview {
  flag: StatusFlag;
  added: string[]; // nodes that will be set to flag transitively
  alreadyAt: string[]; // nodes that already meet the flag
  extraLicenseCost: number;
  extraImplementationDays: number;
}

// Given a profile and a target node + target flag, compute which nodes
// would be transitively activated to satisfy hard prerequisites.
// "effective" requires the parents to be at least "present" (you can't run
// what you don't have); "present" requires parents present; "planned"
// requires parents planned-or-better.
// Civ-style: when activating a leaf at flag X, ensure all hard prerequisites
// reach the same flag X. "I want this running → make the whole path run."
function requiredParentFlag(target: StatusFlag): StatusFlag {
  switch (target) {
    case "effective":
      return "effective";
    case "present":
      return "present";
    case "planned":
      return "planned";
    case "available":
      return "available";
  }
}

function entryAtLeast(entry: NodeProfileEntry, flag: StatusFlag): boolean {
  if (flag === "available") return entry.status.available;
  if (flag === "planned")
    return entry.status.planned || entry.status.present || entry.status.effective;
  if (flag === "present") return entry.status.present || entry.status.effective;
  return entry.status.effective;
}

export function previewActivation(
  profile: CustomerProfile,
  nodesById: Map<string, CatalogNode>,
  parentIndex: Map<string, string[]>,
  targetId: string,
  targetFlag: StatusFlag,
): ActivationPreview {
  const added: string[] = [];
  const alreadyAt: string[] = [];
  const stack: { id: string; flag: StatusFlag }[] = [
    { id: targetId, flag: targetFlag },
  ];
  const visited = new Map<string, StatusFlag>();
  let extraLicense = 0;
  let extraDays = 0;

  while (stack.length > 0) {
    const { id, flag } = stack.pop()!;
    const cur = visited.get(id);
    if (cur && flagRank(cur) >= flagRank(flag)) continue;
    visited.set(id, flag);

    const entry = profile.entries[id];
    if (!entry) continue;

    if (entryAtLeast(entry, flag)) {
      if (id !== targetId) alreadyAt.push(id);
      continue;
    }

    if (id !== targetId) added.push(id);
    const node = nodesById.get(id);
    if (node) {
      if (flag === "present" && !entry.status.present) {
        extraLicense += node.cost.licenseEurPerMonth;
        extraDays += node.cost.implementationDays;
      } else if (flag === "effective" && !entry.status.effective) {
        if (!entry.status.present) {
          extraLicense += node.cost.licenseEurPerMonth;
          extraDays += node.cost.implementationDays;
        }
      }
    }

    const requiredParent = requiredParentFlag(flag);
    const parents = parentIndex.get(id) ?? [];
    for (const p of parents) {
      stack.push({ id: p, flag: requiredParent });
    }
  }

  return {
    flag: targetFlag,
    added,
    alreadyAt,
    extraLicenseCost: extraLicense,
    extraImplementationDays: extraDays,
  };
}

// Applies cascade activation: sets node + transitive prereqs to the given flag.
// Returns a new profile (immutable update).
export function applyActivation(
  profile: CustomerProfile,
  parentIndex: Map<string, string[]>,
  targetId: string,
  targetFlag: StatusFlag,
): CustomerProfile {
  const newEntries = { ...profile.entries };
  const stack: { id: string; flag: StatusFlag }[] = [
    { id: targetId, flag: targetFlag },
  ];

  while (stack.length > 0) {
    const { id, flag } = stack.pop()!;
    const cur = newEntries[id];
    if (!cur) continue;
    if (entryAtLeast(cur, flag)) continue;

    const next: NodeProfileEntry = {
      ...cur,
      status: { ...cur.status },
    };
    if (flag === "available") next.status.available = true;
    if (flag === "planned") {
      next.status.planned = true;
      if (!next.plannedMeta)
        next.plannedMeta = { confidence: "assumed" };
    }
    if (flag === "present") {
      next.status.present = true;
      next.status.planned = false;
      if (next.level < 1) next.level = 1;
    }
    if (flag === "effective") {
      next.status.present = true;
      next.status.effective = true;
      next.status.planned = false;
      if (next.level < 1) next.level = 1;
    }
    newEntries[id] = next;

    const required = requiredParentFlag(flag);
    const parents = parentIndex.get(id) ?? [];
    for (const p of parents) {
      stack.push({ id: p, flag: required });
    }
  }

  return { ...profile, entries: newEntries };
}

// Deactivate a flag on a node. Optionally cascade-deactivate downstream nodes
// that depend on it.
export function applyDeactivation(
  profile: CustomerProfile,
  childIndex: Map<string, string[]>,
  targetId: string,
  flag: StatusFlag,
  cascadeDown: boolean,
): CustomerProfile {
  const newEntries = { ...profile.entries };
  const stack: string[] = [targetId];

  while (stack.length > 0) {
    const id = stack.pop()!;
    const cur = newEntries[id];
    if (!cur) continue;

    const next: NodeProfileEntry = { ...cur, status: { ...cur.status } };
    let didChange = false;

    if (flag === "effective" && cur.status.effective) {
      next.status.effective = false;
      didChange = true;
    } else if (flag === "present" && cur.status.present) {
      next.status.present = false;
      next.status.effective = false;
      didChange = true;
    } else if (flag === "planned" && cur.status.planned) {
      next.status.planned = false;
      didChange = true;
    } else if (id === targetId) {
      // Nothing to deactivate
      continue;
    }

    if (didChange) newEntries[id] = next;

    if (cascadeDown) {
      const children = childIndex.get(id) ?? [];
      for (const c of children) {
        const cEntry = newEntries[c];
        if (!cEntry) continue;
        // if child has this flag set, cascade
        if (flag === "effective" && cEntry.status.effective) stack.push(c);
        if (flag === "present" && (cEntry.status.present || cEntry.status.effective))
          stack.push(c);
      }
    }
  }

  return { ...profile, entries: newEntries };
}

export function setLevel(
  profile: CustomerProfile,
  nodeId: string,
  level: number,
): CustomerProfile {
  const entry = profile.entries[nodeId];
  if (!entry) return profile;
  return {
    ...profile,
    entries: {
      ...profile.entries,
      [nodeId]: { ...entry, level: Math.max(0, Math.min(5, Math.round(level))) },
    },
  };
}
