"use client";
import { useSyncExternalStore } from "react";

/**
 * Global "where are we in the game" state, read by the scoresheet rail and
 * written by the ScrollDirector (live game) or the Board section (analysis).
 */
export type PlyState = {
  ply: number;
  mode: "live" | "analysis";
  phase: string;
};

let state: PlyState = { ply: 0, mode: "live", phase: "OPENING" };
const listeners = new Set<() => void>();

export const plyStore = {
  get: () => state,
  set(next: Partial<PlyState>) {
    const merged = { ...state, ...next };
    if (merged.ply === state.ply && merged.mode === state.mode && merged.phase === state.phase) return;
    state = merged;
    listeners.forEach((l) => l());
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
};

const serverState: PlyState = { ply: 0, mode: "live", phase: "OPENING" };

export function usePly(): PlyState {
  return useSyncExternalStore(plyStore.subscribe, plyStore.get, () => serverState);
}
