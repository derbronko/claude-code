export interface SOPRequirement {
  label: string;
  detail?: string;
}

export interface SOPDeliverable {
  label: string;
  detail?: string;
}

export interface SOPChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

export interface SOP {
  id: string;
  code: string;
  name: string;
  summary: string;
  labels?: string[];
  requirements?: SOPRequirement[];
  prerequisites?: string[];
  deliverables?: SOPDeliverable[];
  steps?: string[];
  checklist?: SOPChecklistItem[];
  estimatedHours?: number;
}
