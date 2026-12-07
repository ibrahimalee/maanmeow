"use client";

/**
 * Shared state for the travelling piece (PieceStage) and the section it lands
 * in (Ladder). The Ladder measures its layout on every ScrollTrigger refresh;
 * the stage reads it every frame and works out where to draw the piece.
 */
export type Rect = { x: number; y: number; w: number; h: number };

export type StageLayout = {
  /** the hero king's square, in document coordinates (null on phones) */
  heroSlot: Rect | null;
  /** scroll positions where the Ladder pins and unpins */
  start: number;
  end: number;
  /** the piece's square inside the pinned Ladder, in viewport coordinates */
  slot: Rect;
};

export const stage: { layout: StageLayout | null } = { layout: null };

/** Number of shapes the piece takes: king, pawn, bishop, rook, queen. */
export const LADDER_STEPS = 5;
const PAD = 0.45; // scroll held on the first and last shape, in steps

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * Ladder progress (0..1) -> morph value (0..4). Each shape holds for a while,
 * then changes in the middle of its slot.
 */
export function morphAt(q: number): number {
  const last = LADDER_STEPS - 1;
  const seg = Math.min(last, Math.max(0, q * (last + PAD * 2) - PAD));
  const b = Math.min(last - 1, Math.floor(seg));
  return b + smooth(0.28, 0.72, seg - b);
}

/** Should this device run the WebGL piece? null = no (use the drawings). */
export function pickStageDetail(): "high" | "low" | null {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  const saveData = nav.connection?.saveData === true;
  const cores = nav.hardwareConcurrency ?? 8;
  const memory = nav.deviceMemory ?? 8;
  let webgl = false;
  try {
    const c = document.createElement("canvas");
    webgl = !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {}
  if (reduce || saveData || !webgl || (cores <= 4 && memory <= 4)) return null;
  const touch = window.matchMedia("(pointer: coarse)").matches;
  return touch || cores <= 6 ? "low" : "high";
}
