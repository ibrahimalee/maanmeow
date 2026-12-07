"use client";
import { useMemo } from "react";
import * as THREE from "three";
import type { ThreeElements } from "@react-three/fiber";

/**
 * A Staunton-style king built procedurally: one lathe for the body, two
 * bevelled boxes for the cross. No model file to download. Units: the king
 * stands 3.5 tall with its base on y = 0.
 *
 * Profile points are (radius, height), traced bottom to top.
 */
export const PROFILE: [number, number][] = [
  [0.0, 0.0],
  [0.98, 0.0],
  [1.0, 0.05],
  [0.99, 0.13],
  [0.93, 0.18],
  [0.9, 0.22],
  [0.92, 0.27],
  [0.86, 0.33],
  [0.72, 0.38],
  [0.64, 0.44],
  [0.66, 0.5],
  [0.6, 0.55],
  [0.53, 0.62],
  [0.46, 0.82],
  [0.4, 1.1],
  [0.35, 1.45],
  [0.32, 1.75],
  [0.33, 1.86],
  [0.5, 1.92],
  [0.53, 1.98],
  [0.5, 2.03],
  [0.38, 2.07],
  [0.36, 2.1],
  [0.46, 2.15],
  [0.48, 2.2],
  [0.37, 2.25],
  [0.35, 2.33],
  [0.41, 2.52],
  [0.48, 2.7],
  [0.52, 2.79],
  [0.5, 2.84],
  [0.4, 2.88],
  [0.3, 2.93],
  [0.17, 2.98],
  [0.1, 3.0],
  [0.0, 3.01],
];

export function useKingGeometry(detail: "high" | "low" = "high") {
  return useMemo(() => {
    const pts = PROFILE.map(([x, y]) => new THREE.Vector2(x, y));
    // Centripetal Catmull-Rom keeps the collars crisp without overshoot
    const curve = new THREE.SplineCurve(pts);
    const smooth = curve.getSpacedPoints(detail === "high" ? 240 : 110);
    smooth[0].set(0, 0);
    smooth[smooth.length - 1].set(0, PROFILE[PROFILE.length - 1][1]);
    const lathe = new THREE.LatheGeometry(smooth, detail === "high" ? 128 : 56);
    lathe.computeVertexNormals();
    return lathe;
  }, [detail]);
}

export function useEbony() {
  return useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#141210"),
        roughness: 0.34,
        metalness: 0,
        clearcoat: 1,
        clearcoatRoughness: 0.22,
        sheen: 0.25,
        sheenColor: new THREE.Color("#3a3530"),
        sheenRoughness: 0.6,
      }),
    [],
  );
}

/** Flat faces mirror the studio lights; the cross gets a softer finish. */
export function useEbonyMatte() {
  return useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: new THREE.Color("#141210"), roughness: 0.55, clearcoat: 0.35, clearcoatRoughness: 0.5 }),
    [],
  );
}

/** The king, base at the origin. */
export function KingModel({ detail = "high", ...props }: { detail?: "high" | "low" } & ThreeElements["group"]) {
  const body = useKingGeometry(detail);
  const ebony = useEbony();
  const matte = useEbonyMatte();
  return (
    <group {...props}>
      <mesh geometry={body} material={ebony} castShadow receiveShadow />
      {/* cross */}
      <mesh material={matte} position={[0, 3.24, 0]} castShadow>
        <boxGeometry args={[0.13, 0.5, 0.13]} />
      </mesh>
      <mesh material={matte} position={[0, 3.31, 0]} castShadow>
        <boxGeometry args={[0.4, 0.13, 0.13]} />
      </mesh>
    </group>
  );
}
