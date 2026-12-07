"use client";
import { useMemo } from "react";
import * as THREE from "three";
import { PROFILE as KING } from "./KingModel";

/**
 * One lathe that morphs between five Staunton silhouettes:
 * king (base shape) -> pawn -> bishop -> rook -> queen.
 * Every profile is resampled to the same number of points by arc length,
 * so vertex i of each shape corresponds; the morph is a straight blend.
 * Profiles are (radius, height), traced bottom to top.
 */
const PAWN: [number, number][] = [
  [0, 0], [0.9, 0], [0.92, 0.05], [0.91, 0.12], [0.85, 0.17], [0.82, 0.21], [0.84, 0.26], [0.76, 0.32],
  [0.6, 0.38], [0.52, 0.46], [0.44, 0.7], [0.36, 1.0], [0.31, 1.22], [0.46, 1.28], [0.49, 1.33],
  [0.44, 1.38], [0.3, 1.42], [0.34, 1.5], [0.44, 1.6], [0.49, 1.72], [0.48, 1.84], [0.42, 1.95],
  [0.3, 2.03], [0.15, 2.08], [0, 2.1],
];

const BISHOP: [number, number][] = [
  [0, 0], [0.94, 0], [0.96, 0.05], [0.95, 0.13], [0.89, 0.18], [0.86, 0.22], [0.88, 0.27], [0.8, 0.33],
  [0.64, 0.39], [0.56, 0.46], [0.47, 0.7], [0.4, 1.0], [0.34, 1.35], [0.31, 1.6], [0.47, 1.66],
  [0.5, 1.72], [0.45, 1.78], [0.32, 1.82], [0.36, 1.88], [0.45, 1.98], [0.5, 2.12], [0.49, 2.28],
  [0.43, 2.45], [0.32, 2.6], [0.2, 2.7], [0.12, 2.74], [0.15, 2.78], [0.17, 2.85], [0.15, 2.92],
  [0.09, 2.97], [0, 2.99],
];

const ROOK: [number, number][] = [
  [0, 0], [0.98, 0], [1.0, 0.05], [0.99, 0.13], [0.93, 0.18], [0.9, 0.22], [0.92, 0.27], [0.84, 0.33],
  [0.7, 0.4], [0.62, 0.5], [0.58, 0.8], [0.56, 1.2], [0.56, 1.6], [0.6, 1.72], [0.7, 1.8], [0.72, 1.88],
  [0.68, 1.95], [0.66, 2.0], [0.68, 2.08], [0.7, 2.34], [0.68, 2.4], [0.56, 2.41], [0.52, 2.33],
  [0.3, 2.3], [0, 2.3],
];

const QUEEN: [number, number][] = [
  [0, 0], [0.98, 0], [1.0, 0.05], [0.99, 0.13], [0.93, 0.18], [0.9, 0.22], [0.92, 0.27], [0.86, 0.33],
  [0.72, 0.38], [0.64, 0.44], [0.66, 0.5], [0.6, 0.55], [0.52, 0.64], [0.44, 0.86], [0.38, 1.15],
  [0.33, 1.5], [0.3, 1.8], [0.31, 1.9], [0.48, 1.96], [0.51, 2.02], [0.48, 2.07], [0.36, 2.11],
  [0.34, 2.15], [0.44, 2.2], [0.46, 2.25], [0.35, 2.3], [0.33, 2.38], [0.42, 2.6], [0.52, 2.82],
  [0.58, 2.94], [0.54, 2.98], [0.4, 3.0], [0.26, 3.02], [0.18, 3.08], [0.2, 3.16], [0.18, 3.24],
  [0.1, 3.29], [0, 3.3],
];

/** Order of the morph: index 0 is the base geometry. */
export const SHAPES = ["k", "p", "b", "r", "q"] as const;

function sample(profile: [number, number][], n: number) {
  const curve = new THREE.SplineCurve(profile.map(([x, y]) => new THREE.Vector2(x, y)));
  const pts = curve.getSpacedPoints(n);
  pts[0].set(0, 0);
  pts[n].set(0, profile[profile.length - 1][1]);
  return pts;
}

function lathe(profile: [number, number][], n: number, seg: number) {
  const g = new THREE.LatheGeometry(sample(profile, n), seg);
  g.computeVertexNormals();
  return g;
}

export function useMorphGeometry(detail: "high" | "low") {
  return useMemo(() => {
    const n = detail === "high" ? 220 : 130;
    const seg = detail === "high" ? 112 : 56;
    const base = lathe(KING, n, seg);
    const targets = [PAWN, BISHOP, ROOK, QUEEN].map((p) => lathe(p, n, seg));
    base.morphAttributes.position = targets.map((g) => g.attributes.position);
    base.morphAttributes.normal = targets.map((g) => g.attributes.normal);
    return base;
  }, [detail]);
}

/**
 * Weight of each shape for a morph value 0..4 (0 = king, 4 = queen).
 * Only two neighbours are ever blended.
 */
export function shapeWeights(m: number): number[] {
  const v = Math.min(4, Math.max(0, m));
  const a = Math.min(3, Math.floor(v));
  const f = v - a;
  const w = [0, 0, 0, 0, 0];
  w[a] = 1 - f;
  w[a + 1] += f;
  return w;
}
