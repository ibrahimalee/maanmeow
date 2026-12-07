"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { onIntro } from "@/lib/intro";
import { morphAt, pickStageDetail, stage } from "@/lib/stage";
import type { StageInputs } from "./StageScene";

const StageScene = dynamic(() => import("./StageScene"), { ssr: false });

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * The travelling piece. One fixed box, one canvas, drawn at the size of the
 * Ladder's square. In the hero it is scaled down onto the king's square
 * (where the still render sits until WebGL is ready); scrolling carries it
 * across to the Ladder, where it changes shape step by step, then it leaves
 * with the section. Phones skip the hero part and ride in with the Ladder.
 */
export function PieceStage() {
  const box = useRef<HTMLDivElement>(null);
  const inputs = useRef<StageInputs>({ pointer: { x: 0, y: 0 }, travel: 0, morph: 0 });
  const [detail, setDetail] = useState<"high" | "low" | null>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [active, setActive] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const d = pickStageDetail();
    if (!d) return;
    const el = box.current!;

    const off = onIntro(() => {
      const idle = (window as Window & { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback;
      const go = () => setDetail(d);
      if (idle) idle(go);
      else setTimeout(go, 200);
    });

    let vis = true;
    let w = 0;
    let h = 0;
    const tick = () => {
      const L = stage.layout;
      if (!L) return;
      if (L.slot.w !== w || L.slot.h !== h) {
        w = L.slot.w;
        h = L.slot.h;
        setSize({ w, h });
      }
      const y = window.scrollY;
      const vh = window.innerHeight;

      // the Ladder square, wherever the section is right now
      const tx = L.slot.x;
      let ty = L.slot.y;
      if (y < L.start) ty += L.start - y;
      else if (y > L.end) ty -= y - L.end;

      let x = tx;
      let top = ty;
      let s = 1;
      let travel: number;
      if (L.heroSlot && L.start > 0) {
        // desktop: from the hero square to the Ladder square
        travel = clamp(y / L.start);
        const e = ease(travel);
        // leave the hero quickly (vertically) so it never rides up out of view
        const ey = 1 - Math.pow(1 - travel, 2.6);
        x = lerp(L.heroSlot.x, tx, e);
        top = lerp(L.heroSlot.y - y, ty, ey);
        s = lerp(L.heroSlot.h / L.slot.h, 1, e);
      } else {
        travel = clamp((y - (L.start - vh)) / vh);
      }
      inputs.current.travel = travel;
      inputs.current.morph = morphAt(clamp((y - L.start) / Math.max(1, L.end - L.start)));

      el.style.transform = `translate3d(${x.toFixed(1)}px,${top.toFixed(1)}px,0) scale(${s.toFixed(4)})`;
      const nowVis = top + h * s > -40 && top < vh + 40;
      if (nowVis !== vis) {
        vis = nowVis;
        el.style.visibility = vis ? "visible" : "hidden";
        setActive(vis);
      }
    };
    gsap.ticker.add(tick);

    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const move = (e: PointerEvent) => {
      inputs.current.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      inputs.current.pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    if (fine) window.addEventListener("pointermove", move, { passive: true });

    return () => {
      off();
      gsap.ticker.remove(tick);
      window.removeEventListener("pointermove", move);
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    gsap.to(box.current, { opacity: 1, duration: 0.8, ease: "power2.out", delay: 0.1 });
    document.documentElement.classList.add("stage-3d");
    window.dispatchEvent(new Event("az:stage-ready"));
  }, [ready]);

  return (
    <div
      ref={box}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-30 origin-top-left opacity-0"
      style={size ? { width: size.w, height: size.h } : { width: 0, height: 0 }}
    >
      {detail && size && <StageScene inputs={inputs} detail={detail} active={active} onReady={() => setReady(true)} />}
    </div>
  );
}
