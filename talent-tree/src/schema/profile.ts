import type { ConfidenceLevel } from "./primitives";

export interface NodeStatusFlags {
  available: boolean;
  planned: boolean;
  present: boolean;
  effective: boolean;
}

export interface PlannedMeta {
  targetDate?: string;
  confidence: ConfidenceLevel;
  note?: string;
}

export interface NodeProfileEntry {
  nodeId: string;
  status: NodeStatusFlags;
  level: number;
  plannedMeta?: PlannedMeta;
  presentConfidence?: ConfidenceLevel;
  notes?: string;
  customSopChecks?: Record<string, string[]>;
}

export interface CustomerProfile {
  id: string;
  customer: string;
  industry: string;
  description?: string;
  baselineSnapshot?: {
    label: string;
    capturedAt: string;
  };
  entries: Record<string, NodeProfileEntry>;
  budgetEurPerMonth?: number;
  implementationDayBudget?: number;
  notes?: string;
}

export interface ProfileSnapshot {
  id: string;
  label: string;
  capturedAt: string;
  entries: Record<string, NodeProfileEntry>;
}
