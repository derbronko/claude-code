import type { CustomerProfile, ProfileSnapshot } from "../schema";

export interface NodeDiff {
  nodeId: string;
  status: {
    available?: { from: boolean; to: boolean };
    planned?: { from: boolean; to: boolean };
    present?: { from: boolean; to: boolean };
    effective?: { from: boolean; to: boolean };
  };
  level?: { from: number; to: number };
  hasChange: boolean;
}

export function diffProfiles(
  from: CustomerProfile,
  to: CustomerProfile,
): NodeDiff[] {
  const ids = new Set<string>([
    ...Object.keys(from.entries),
    ...Object.keys(to.entries),
  ]);
  const result: NodeDiff[] = [];
  for (const id of ids) {
    const a = from.entries[id];
    const b = to.entries[id];
    const diff: NodeDiff = { nodeId: id, status: {}, hasChange: false };
    if (a && b) {
      const flags: Array<keyof typeof a.status> = [
        "available",
        "planned",
        "present",
        "effective",
      ];
      for (const k of flags) {
        if (a.status[k] !== b.status[k]) {
          diff.status[k] = { from: a.status[k], to: b.status[k] };
          diff.hasChange = true;
        }
      }
      if (a.level !== b.level) {
        diff.level = { from: a.level, to: b.level };
        diff.hasChange = true;
      }
    } else if (!a && b) {
      diff.hasChange = true;
    } else if (a && !b) {
      diff.hasChange = true;
    }
    if (diff.hasChange) result.push(diff);
  }
  return result;
}

export function snapshotProfile(
  profile: CustomerProfile,
  label: string,
): ProfileSnapshot {
  return {
    id: `${profile.id}-${Date.now()}`,
    label,
    capturedAt: new Date().toISOString(),
    entries: structuredClone(profile.entries),
  };
}
