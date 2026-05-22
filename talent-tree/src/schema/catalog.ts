import type {
  AxisDefinition,
  CatalogEdge,
  CatalogNode,
  SpecializationAxis,
} from "./node";
import type { SOP } from "./sop";

export interface MasterCatalog {
  version: string;
  name: string;
  axes: AxisDefinition[];
  nodes: CatalogNode[];
  edges: CatalogEdge[];
  sops: SOP[];
  specializations: SpecializationAxis[];
}
