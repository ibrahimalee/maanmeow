"use client";
import { useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { KingModel } from "./KingModel";

/** Inputs written by the DOM (pointer, scroll, intro) and read every frame. */
export type KingInputs = {
  /** -1..1 pointer position over the window */
  pointer: { x: number; y: number };
  /** 0..1 hero scroll-out progress */
  scroll: number;
  /** 0..1 intro progress */
  intro: number;
  /** freeze rotation (static render / reduced motion) */
  still?: boolean;
  /** 0..1 the king tips over (contact section) */
  fall?: number;
  /** hide the scroll dolly (contact section) */
  noScroll?: boolean;
};

/** Contact section: wider frame, looking at the board where the king falls. */
export const FALLEN = { position: [1.5, 3.1, 9.4] as [number, number, number], target: [1.5, 0.35, 0] as [number, number, number] };

export const CAMERA = { fov: 26, position: [0, 2.3, 11.4] as [number, number, number], target: 1.72 };

function Rig({ inputs, detail, variant }: { inputs: React.RefObject<KingInputs>; detail: "high" | "low"; variant: "hero" | "fallen" }) {
  const tilt = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const lift = useRef<THREE.Group>(null);
  const pivot = useRef<THREE.Group>(null);
  const { camera } = useThree();
  const look = useRef(new THREE.Vector3(0, CAMERA.target, 0));

  useFrame((_, dt) => {
    const i = inputs.current;
    if (!i || !tilt.current || !spin.current || !lift.current) return;
    const d = Math.min(dt, 1 / 30);
    const k = 1 - Math.pow(0.0025, d); // frame-rate independent ease

    if (!i.still && !(i.fall && i.fall > 0)) spin.current.rotation.y += d * 0.16;
    if (pivot.current) pivot.current.rotation.z = -(i.fall ?? 0) * 1.42;

    // lean toward the pointer, as if someone reached for it
    tilt.current.rotation.x = THREE.MathUtils.lerp(tilt.current.rotation.x, i.pointer.y * 0.09, k);
    tilt.current.rotation.z = THREE.MathUtils.lerp(tilt.current.rotation.z, -i.pointer.x * 0.07, k);
    tilt.current.rotation.y = THREE.MathUtils.lerp(tilt.current.rotation.y, i.pointer.x * 0.35, k);

    // intro: rises onto its square
    const e = 1 - Math.pow(1 - i.intro, 4);
    lift.current.position.y = (1 - e) * -0.9;

    // scroll-out: the king slides aside, the camera dollies down toward the board
    if (i.noScroll) {
      camera.position.set(...FALLEN.position);
      look.current.set(...FALLEN.target);
      camera.lookAt(look.current);
      return;
    }
    const s = i.scroll;
    lift.current.position.x = s * 1.15;
    lift.current.rotation.y = s * -0.5;
    camera.position.y = CAMERA.position[1] - s * 1.6;
    camera.position.z = CAMERA.position[2] - s * 1.2;
    look.current.set(0, CAMERA.target + s * 0.7, 0);
    camera.lookAt(look.current);
  });

  return (
    <group ref={lift}>
      <group ref={tilt}>
        {/* the square it stands on (hero) / a rank of the board (contact) */}
        {(variant === "fallen" ? [-2.8, 0, 2.8] : [0]).map((x) => {
          const light = x === 0;
          return (
            <group key={x} position={[x, 0, 0]}>
              <mesh position={[0, -0.045, 0]}>
                <boxGeometry args={[2.8, 0.09, 2.8]} />
                <meshBasicMaterial color={light ? "#CFC5B1" : "#1d1b18"} toneMapped={false} />
              </mesh>
              <mesh position={[0, 0.0006, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[2.8, 2.8]} />
                <meshBasicMaterial color={light ? "#E6DFD1" : "#2E2A25"} toneMapped={false} />
              </mesh>
            </group>
          );
        })}
        {/* pivot on the base edge so the king tips, not slides */}
        <group ref={pivot} position={[0.98, 0, 0]}>
          <group position={[-0.98, 0, 0]}>
            <group ref={spin} rotation={[0, 0.62, 0]}>
              <KingModel detail={detail} />
            </group>
          </group>
        </group>
        <ContactShadows position={[0, 0.003, 0]} scale={variant === "fallen" ? 8.4 : 2.8} blur={2.2} opacity={0.6} far={1.4} resolution={detail === "high" ? 512 : 256} color="#0F0E0C" />
      </group>
    </group>
  );
}

/** Studio light built from light-formers: nothing is downloaded. */
export function Studio() {
  return (
    <Environment resolution={256} frames={1}>
      <color attach="background" args={["#0b0a09"]} />
      {/* large soft key, left */}
      <Lightformer form="rect" intensity={2.4} color="#fff4e6" position={[-5, 3, 2]} rotation={[0, Math.PI / 2.4, 0]} scale={[4, 6, 1]} />
      {/* narrow rim strip, right back: draws the silhouette */}
      <Lightformer form="rect" intensity={7} color="#ffffff" position={[4.5, 2.5, -2]} rotation={[0, -Math.PI / 2.2, 0]} scale={[0.8, 8, 1]} />
      {/* top softbox */}
      <Lightformer form="rect" intensity={1.2} color="#f3ede2" position={[0, 7, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[6, 6, 1]} />
      {/* faint warm bounce from the board */}
      <Lightformer form="rect" intensity={0.35} color="#b08d57" position={[0, -2, 3]} rotation={[-Math.PI / 2.5, 0, 0]} scale={[6, 2, 1]} />
    </Environment>
  );
}

export default function KingScene({
  inputs,
  detail = "high",
  onReady,
  active = true,
  variant = "hero",
}: {
  inputs: React.RefObject<KingInputs>;
  detail?: "high" | "low";
  onReady?: () => void;
  active?: boolean;
  variant?: "hero" | "fallen";
}) {
  const [dpr] = useState<[number, number]>(detail === "high" ? [1, 2] : [1, 1.5]);
  return (
    <Canvas
      dpr={dpr}
      frameloop={active ? "always" : "never"}
      gl={{ alpha: true, antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: false }}
      camera={{ fov: CAMERA.fov, position: CAMERA.position, near: 0.1, far: 60 }}
      onCreated={({ gl, camera }) => {
        gl.setClearColor(0x000000, 0);
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        camera.lookAt(0, CAMERA.target, 0);
        requestAnimationFrame(() => onReady?.());
      }}
      style={{ background: "transparent" }}
    >
      <directionalLight position={[-4, 6, 4]} intensity={1.4} color="#fff6ea" />
      <Studio />
      <Rig inputs={inputs} detail={detail} variant={variant} />
    </Canvas>
  );
}
