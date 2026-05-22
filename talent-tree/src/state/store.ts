import {
  type Dispatch,
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useMemo,
  useReducer,
  createElement,
} from "react";
import type {
  CatalogNode,
  CustomerProfile,
  MasterCatalog,
} from "../schema";
import {
  applyActivation,
  applyDeactivation,
  buildPrerequisiteIndex,
  setLevel,
  type StatusFlag,
} from "../lib/activation";
import {
  canRedo,
  canUndo,
  initHistory,
  pushHistory,
  redo,
  undo,
  type HistoryState,
} from "../lib/history";
import type { PivotMode } from "../lib/layout";

export type UiMode = "explore" | "diff";

export interface State {
  catalog: MasterCatalog;
  history: HistoryState;
  baseline: CustomerProfile;
  pivot: PivotMode;
  selectedNodeId: string | null;
  hoveredNodeId: string | null;
  uiMode: UiMode;
  showOnlyEffective: boolean;
  zoom: number;
  pan: { x: number; y: number };
}

export type Action =
  | { type: "SELECT"; id: string | null }
  | { type: "HOVER"; id: string | null }
  | { type: "SET_PIVOT"; pivot: PivotMode }
  | { type: "SET_UI_MODE"; mode: UiMode }
  | { type: "SET_PROFILE"; profile: CustomerProfile; label: string }
  | { type: "ACTIVATE"; id: string; flag: StatusFlag }
  | { type: "DEACTIVATE"; id: string; flag: StatusFlag; cascade: boolean }
  | { type: "SET_LEVEL"; id: string; level: number }
  | { type: "UNDO" }
  | { type: "REDO" }
  | { type: "SET_BASELINE"; profile?: CustomerProfile }
  | { type: "TOGGLE_ONLY_EFFECTIVE" }
  | { type: "SET_ZOOM"; zoom: number }
  | { type: "SET_PAN"; x: number; y: number }
  | { type: "RESET_VIEW" };

function reducer(state: State, action: Action): State {
  const parentIndex = buildPrerequisiteIndex(state.catalog.edges).parents;
  const childIndex = buildPrerequisiteIndex(state.catalog.edges).children;
  const currentProfile = state.history.present.profile;
  switch (action.type) {
    case "SELECT":
      return { ...state, selectedNodeId: action.id };
    case "HOVER":
      return { ...state, hoveredNodeId: action.id };
    case "SET_PIVOT":
      return { ...state, pivot: action.pivot, pan: { x: 0, y: 0 } };
    case "SET_UI_MODE":
      return { ...state, uiMode: action.mode };
    case "SET_PROFILE": {
      const history = pushHistory(state.history, action.profile, action.label);
      return { ...state, history };
    }
    case "ACTIVATE": {
      const next = applyActivation(
        currentProfile,
        parentIndex,
        action.id,
        action.flag,
      );
      const history = pushHistory(state.history, next, `Aktivieren: ${action.id}`);
      return { ...state, history };
    }
    case "DEACTIVATE": {
      const next = applyDeactivation(
        currentProfile,
        childIndex,
        action.id,
        action.flag,
        action.cascade,
      );
      const history = pushHistory(
        state.history,
        next,
        `Deaktivieren: ${action.id}`,
      );
      return { ...state, history };
    }
    case "SET_LEVEL": {
      const next = setLevel(currentProfile, action.id, action.level);
      const history = pushHistory(
        state.history,
        next,
        `Level ${action.id} → ${action.level}`,
      );
      return { ...state, history };
    }
    case "UNDO":
      return { ...state, history: undo(state.history) };
    case "REDO":
      return { ...state, history: redo(state.history) };
    case "SET_BASELINE":
      return { ...state, baseline: action.profile ?? currentProfile };
    case "TOGGLE_ONLY_EFFECTIVE":
      return { ...state, showOnlyEffective: !state.showOnlyEffective };
    case "SET_ZOOM":
      return { ...state, zoom: Math.max(0.3, Math.min(2.5, action.zoom)) };
    case "SET_PAN":
      return { ...state, pan: { x: action.x, y: action.y } };
    case "RESET_VIEW":
      return { ...state, zoom: 1, pan: { x: 0, y: 0 } };
  }
}

interface StoreContextValue extends State {
  dispatch: Dispatch<Action>;
  canUndo: boolean;
  canRedo: boolean;
  profile: CustomerProfile;
  nodesById: Map<string, CatalogNode>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export interface StoreProviderProps {
  catalog: MasterCatalog;
  initialProfile: CustomerProfile;
  children: ReactNode;
}

export function StoreProvider({
  catalog,
  initialProfile,
  children,
}: StoreProviderProps) {
  const [state, dispatch] = useReducer(reducer, undefined, () => ({
    catalog,
    history: initHistory(initialProfile, "Baseline"),
    baseline: initialProfile,
    pivot: "software" as PivotMode,
    selectedNodeId: null,
    hoveredNodeId: null,
    uiMode: "explore" as UiMode,
    showOnlyEffective: false,
    zoom: 0.85,
    pan: { x: 0, y: 0 },
  }));

  const nodesById = useMemo(
    () => new Map(state.catalog.nodes.map((n) => [n.id, n])),
    [state.catalog.nodes],
  );

  const value: StoreContextValue = {
    ...state,
    dispatch,
    canUndo: canUndo(state.history),
    canRedo: canRedo(state.history),
    profile: state.history.present.profile,
    nodesById,
  };

  return createElement(StoreContext.Provider, { value }, children);
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("StoreProvider missing");
  return ctx;
}

export function useDispatch() {
  return useStore().dispatch;
}

export const actions = {
  select: (id: string | null): Action => ({ type: "SELECT", id }),
  hover: (id: string | null): Action => ({ type: "HOVER", id }),
  setPivot: (pivot: PivotMode): Action => ({ type: "SET_PIVOT", pivot }),
  setUiMode: (mode: UiMode): Action => ({ type: "SET_UI_MODE", mode }),
  setProfile: (profile: CustomerProfile, label: string): Action => ({
    type: "SET_PROFILE",
    profile,
    label,
  }),
  activate: (id: string, flag: StatusFlag): Action => ({
    type: "ACTIVATE",
    id,
    flag,
  }),
  deactivate: (id: string, flag: StatusFlag, cascade = false): Action => ({
    type: "DEACTIVATE",
    id,
    flag,
    cascade,
  }),
  setLevel: (id: string, level: number): Action => ({
    type: "SET_LEVEL",
    id,
    level,
  }),
  undo: (): Action => ({ type: "UNDO" }),
  redo: (): Action => ({ type: "REDO" }),
  setBaseline: (profile?: CustomerProfile): Action => ({
    type: "SET_BASELINE",
    profile,
  }),
  toggleOnlyEffective: (): Action => ({ type: "TOGGLE_ONLY_EFFECTIVE" }),
  setZoom: (zoom: number): Action => ({ type: "SET_ZOOM", zoom }),
  setPan: (x: number, y: number): Action => ({ type: "SET_PAN", x, y }),
  resetView: (): Action => ({ type: "RESET_VIEW" }),
};

export function useAction() {
  const dispatch = useDispatch();
  return useCallback(
    <T extends keyof typeof actions>(
      key: T,
      ...args: Parameters<(typeof actions)[T]>
    ) => {
      // @ts-expect-error – variadic generics workaround
      dispatch(actions[key](...args));
    },
    [dispatch],
  );
}
