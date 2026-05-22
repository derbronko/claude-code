import type { Bereich, EffectDimensionKey, JourneyPhase, NodeKind } from "./primitives";

export interface EffectVector {
  time: number;
  revenue: number;
  risk: number;
  ux: number;
  data: number;
}

export type EffectVectorPartial = Partial<EffectVector>;

export interface ConcreteEffect {
  hoursPerWeek?: number;
  revenueEurPerMonth?: number;
  note?: string;
}

export interface CostProfile {
  licenseEurPerMonth: number;
  implementationDays: number;
  prerequisites?: string[];
}

export interface LevelMilestone {
  level: number;
  name: string;
  acceptanceCriteria?: string[];
  unlocks?: string[];
}

export interface NodePosition {
  axis: string;
  tier: number;
  laneOffset?: number;
}

export interface CatalogNode {
  id: string;
  kind: NodeKind;
  name: string;
  vendor?: string;
  summary: string;
  description?: string;
  bereich: Bereich;
  journeyPhases?: JourneyPhase[];
  axis: string;
  position: NodePosition;
  effect: EffectVector;
  concreteEffect?: ConcreteEffect;
  effectAtLevel?: Record<string, EffectVectorPartial>;
  cost: CostProfile;
  maxLevel: number;
  milestones?: LevelMilestone[];
  capabilities?: string[];
  sopRefs?: string[];
  coverageTags?: string[];
}

export interface CatalogEdge {
  id: string;
  from: string;
  to: string;
  kind: "prerequisite" | "recommendation" | "synergy" | "conflict";
  note?: string;
  synergyBoost?: EffectVectorPartial;
}

export interface AxisDefinition {
  id: string;
  label: string;
  vendor?: string;
  description?: string;
  bereich: Bereich;
  primaryColor: string;
  iconHint?: string;
}

export interface SpecializationAxis {
  id: string;
  label: string;
  description: string;
  color: string;
  weights: Record<string, number>;
}

export type EffectDimensionEnum = EffectDimensionKey;
