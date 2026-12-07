"use client";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import { CAMERA, Studio } from "./KingScene";
import { useEbony, useEbonyMatte } from "./KingModel";
import { shapeWeights, useMorphGeometry } from "./MorphPiece";

export type StageInputs = {
  pointer: { x: number; y: number };
  /** 0..1: carried from the hero square to the Ladder square */
  travel: number;
  /** 0..4: king, pawn, bishop, rook, queen */
  morph: number;
};

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function Piece({ inputs, detail }: { inputs: React.RefObject<StageInputs>; detail: "high" | "low" }) {
  const geometry = useMorphGeometry(detail);
  const ebony = useEbony();
  const matte = useEbonyMatte();
  const hop = useRef<THREE.Group>(null);
  const lean = useRef<THREE.Group>(null);
  const tilt = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const body = useRef<THREE.Mesh>(null);
  const cross = useRef<THREE.Group>(null);
  const merlons = useRef<THREE.Group>(null);
  const crown = useRef<THREE.Group>(null);
  const state = useRef({ morph: 0, travel: 0, idle: 0 });

  // the mesh was built before its geometry arrived: give it morph slots
  useLayoutEffect(() => {
    body.current?.updateMorphTargets();
  }, [geometry]);

  const ring = (n: number, r: number) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      return { a, x: Math.sin(a) * r, z: Math.cos(a) * r };
    });
  const merlonRing = useMemo(() => ring(6, 0.61), []);
  const crownRing = useMemo(() => ring(8, 0.5), []);

  useFrame((_, dt) => {
    const i = inputs.current;
    const s = state.current;
    if (!i || !hop.current || !lean.current || !tilt.current || !spin.current || !body.current) return;
    const d = Math.min(dt, 1 / 30);
    const k = 1 - Math.pow(0.004, d); // frame-rate independent damping
    s.morph += (i.morph - s.morph) * k;
    s.travel += (i.travel - s.travel) * Math.min(1, k * 1.6);
    s.idle += d * 0.16;

    // shape
    const w = shapeWeights(s.morph);
    const inf = body.current.morphTargetInfluences;
    if (inf) for (let n = 0; n < 4; n++) inf[n] = w[n + 1];
    const pop = (x: number) => THREE.MathUtils.smoothstep(x, 0.35, 1);
    cross.current?.scale.setScalar(Math.max(0.0001, pop(w[0])));
    merlons.current?.scale.setScalar(Math.max(0.0001, pop(w[3])));
    crown.current?.scale.setScalar(Math.max(0.0001, pop(w[4])));

    // carried: lifted off its square, leaning into the move, turning once
    const carry = Math.sin(Math.PI * s.travel);
    // changing shape: a small hop and a half turn per change
    const between = s.morph - Math.floor(s.morph);
    const change = Math.sin(Math.PI * between);
    hop.current.position.y = carry * 0.5 + change * 0.38;
    lean.current.rotation.z = -carry * 0.3 + change * 0.1;
    lean.current.rotation.x = carry * 0.08;
    spin.current.rotation.y = 0.62 + s.idle + ease(s.travel) * Math.PI * 2 + s.morph * Math.PI;

    // lean toward the pointer, as if someone reached for it
    tilt.current.rotation.x = THREE.MathUtils.lerp(tilt.current.rotation.x, i.pointer.y * 0.08, k);
    tilt.current.rotation.z = THREE.MathUtils.lerp(tilt.current.rotation.z, -i.pointer.x * 0.06, k);
  });

  return (
    <group ref={tilt}>
      <mesh position={[0, -0.045, 0]}>
        <boxGeometry args={[2.8, 0.09, 2.8]} />
        <meshBasicMaterial color="#CFC5B1" toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.0006, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.8, 2.8]} />
        <meshBasicMaterial color="#E6DFD1" toneMapped={false} />
      </mesh>
      <group ref={hop}>
        <group ref={lean}>
          <group ref={spin} rotation={[0, 0.62, 0]}>
            <mesh ref={body} geometry={geometry} material={ebony} castShadow />
            {/* king: the cross */}
            <group ref={cross} position={[0, 3.0, 0]}>
              <mesh material={matte} position={[0, 0.24, 0]}>
                <boxGeometry args={[0.13, 0.5, 0.13]} />
              </mesh>
              <mesh material={matte} position={[0, 0.31, 0]}>
                <boxGeometry args={[0.4, 0.13, 0.13]} />
              </mesh>
            </group>
            {/* rook: battlements */}
            <group ref={merlons} position={[0, 2.38, 0]}>
              {merlonRing.map((m) => (
                <mesh key={m.a} material={ebony} position={[m.x, 0.12, m.z]} rotation={[0, m.a, 0]}>
                  <boxGeometry args={[0.34, 0.26, 0.18]} />
                </mesh>
              ))}
            </group>
            {/* queen: the coronet */}
            <group ref={crown} position={[0, 2.97, 0]}>
              {crownRing.map((m) => (
                <mesh key={m.a} material={ebony} position={[m.x, 0, m.z]}>
                  <sphereGeometry args={[0.085, 16, 12]} />
                </mesh>
              ))}
            </group>
          </group>
        </group>
      </group>
      <ContactShadows position={[0, 0.003, 0]} scale={2.8} blur={2.2} opacity={0.6} far={1.4} resolution={detail === "high" ? 512 : 256} color="#0F0E0C" />
    </group>
  );
}

export default function StageScene({
  inputs,
  detail,
  active,
  onReady,
}: {
  inputs: React.RefObject<StageInputs>;
  detail: "high" | "low";
  active: boolean;
  onReady: () => void;
}) {
  const [dpr] = useState<[number, number]>(detail === "high" ? [1, 2] : [1, 1.5]);
  return (
    <Canvas
      dpr={dpr}
      frameloop={active ? "always" : "never"}
      // offset size: the box is scaled with a CSS transform while it travels
      resize={{ offsetSize: true, scroll: false }}
      gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
      camera={{ fov: CAMERA.fov, position: CAMERA.position, near: 0.1, far: 60 }}
      onCreated={({ gl, camera }) => {
        gl.setClearColor(0x000000, 0);
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        camera.lookAt(0, CAMERA.target, 0);
        requestAnimationFrame(() => onReady());
      }}
      style={{ background: "transparent" }}
    >
      <directionalLight position={[-4, 6, 4]} intensity={1.4} color="#fff6ea" />
      <Studio />
      <Piece inputs={inputs} detail={detail} />
    </Canvas>
  );
}
