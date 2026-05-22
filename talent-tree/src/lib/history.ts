import type { CustomerProfile } from "../schema";

export interface HistoryFrame {
  label: string;
  profile: CustomerProfile;
  capturedAt: number;
}

export interface HistoryState {
  past: HistoryFrame[];
  present: HistoryFrame;
  future: HistoryFrame[];
}

const MAX_FRAMES = 100;

export function initHistory(
  profile: CustomerProfile,
  label = "Initial",
): HistoryState {
  return {
    past: [],
    present: { profile, label, capturedAt: Date.now() },
    future: [],
  };
}

export function pushHistory(
  state: HistoryState,
  next: CustomerProfile,
  label: string,
): HistoryState {
  if (state.present.profile === next) return state;
  const past = [...state.past, state.present].slice(-MAX_FRAMES);
  return {
    past,
    present: { profile: next, label, capturedAt: Date.now() },
    future: [],
  };
}

export function undo(state: HistoryState): HistoryState {
  if (state.past.length === 0) return state;
  const past = [...state.past];
  const previous = past.pop()!;
  const future = [state.present, ...state.future].slice(0, MAX_FRAMES);
  return { past, present: previous, future };
}

export function redo(state: HistoryState): HistoryState {
  if (state.future.length === 0) return state;
  const [next, ...rest] = state.future;
  const past = [...state.past, state.present].slice(-MAX_FRAMES);
  return { past, present: next, future: rest };
}

export function canUndo(state: HistoryState): boolean {
  return state.past.length > 0;
}

export function canRedo(state: HistoryState): boolean {
  return state.future.length > 0;
}
