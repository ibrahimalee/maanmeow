"use client";
import { useRef, useState } from "react";
import KingScene, { type KingInputs } from "@/components/three/KingScene";

export function KingRender() {
  const inputs = useRef<KingInputs>({ pointer: { x: 0, y: 0 }, scroll: 0, intro: 1, still: true });
  const [ready, setReady] = useState(false);
  return (
    <div style={{ position: "fixed", inset: 0, background: "transparent", zIndex: 999 }} data-ready={ready ? "1" : "0"} id="king-render">
      <KingScene inputs={inputs} detail="high" onReady={() => setTimeout(() => setReady(true), 1200)} />
    </div>
  );
}
