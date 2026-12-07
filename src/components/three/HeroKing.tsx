"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { onIntro } from "@/lib/intro";
import type { KingInputs } from "./KingScene";

const KingScene = dynamic(() => import("./KingScene"), { ssr: false });

type Mode = "static" | "3d";

/** Decide whether this device should run WebGL at all. */
function pickMode(): { mode: Mode; detail: "high" | "low" } {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  const saveData = nav.connection?.saveData === true;
  const cores = nav.hardwareConcurrency ?? 8;
  const memory = nav.deviceMemory ?? 8;
  const touch = window.matchMedia("(pointer: coarse)").matches;
  let webgl = false;
  try {
    const c = document.createElement("canvas");
    webgl = !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {}
  const narrow = window.matchMedia("(max-width: 767px)").matches; // the hero king is hidden on phones
  if (narrow || reduce || saveData || !webgl || (cores <= 4 && memory <= 4)) return { mode: "static", detail: "low" };
  return { mode: "3d", detail: touch || cores <= 6 ? "low" : "high" };
}

/**
 * The hero king: a still render is painted first (and stays for reduced
 * motion / low-power devices); the WebGL king is lazy-loaded after the intro
 * and cross-fades in over it, framed identically.
 */
export function HeroKing({ heroId, className = "" }: { heroId: string; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const poster = useRef<HTMLImageElement>(null);
  const inputs = useRef<KingInputs>({ pointer: { x: 0, y: 0 }, scroll: 0, intro: 0 });
  const [mode, setMode] = useState<{ mode: Mode; detail: "high" | "low" } | null>(null);
  const [load3d, setLoad3d] = useState(false);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(true);

  useEffect(() => {
    const m = pickMode();
    setMode(m);
    const el = box.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Intro: the poster / canvas rises onto its square
    gsap.set(el, { autoAlpha: 0, y: 40 });
    const off = onIntro(() => {
      gsap.to(el, { autoAlpha: 1, y: 0, duration: reduce ? 0.01 : 1.6, ease: "expo.out", delay: reduce ? 0 : 0.35 });
      gsap.to(inputs.current, { intro: 1, duration: reduce ? 0.01 : 2.2, ease: "expo.out", delay: 0.25 });
      if (m.mode === "3d") {
        const idle = (window as Window & { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback;
        if (idle) idle(() => setLoad3d(true));
        else setTimeout(() => setLoad3d(true), 200);
      }
    });

    // Scroll-out: king slides aside, camera dollies down; the box drifts up slower (parallax)
    const st = ScrollTrigger.create({
      trigger: `#${heroId}`,
      start: "top top",
      end: "bottom top",
      scrub: reduce ? false : true,
      onUpdate: (self) => {
        inputs.current.scroll = self.progress;
      },
      onToggle: (self) => setActive(self.isActive || self.progress === 0),
    });

    // Pointer tilt (fine pointers only)
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const move = (e: PointerEvent) => {
      inputs.current.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      inputs.current.pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    if (fine && !reduce) window.addEventListener("pointermove", move, { passive: true });

    return () => {
      off();
      st.kill();
      window.removeEventListener("pointermove", move);
    };
  }, [heroId]);

  useEffect(() => {
    if (ready && poster.current) gsap.to(poster.current, { autoAlpha: 0, duration: 0.8, ease: "power2.out", delay: 0.1 });
  }, [ready]);

  return (
    <div ref={box} className={`pointer-events-none aspect-[3/4] ${className}`} aria-hidden="true" data-intro>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={poster}
        src="/images/king.webp"
        alt=""
        width={900}
        height={1200}
        fetchPriority="high"
        decoding="async"
        className="absolute inset-0 h-full w-full object-contain"
      />
      {mode?.mode === "3d" && load3d && (
        <div className="absolute inset-0">
          <KingScene inputs={inputs} detail={mode.detail} active={active} onReady={() => setReady(true)} />
        </div>
      )}
    </div>
  );
}
