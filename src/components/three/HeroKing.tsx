"use client";
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { onIntro } from "@/lib/intro";

/**
 * The hero king's square. A still render is painted here first (and stays
 * for reduced motion / low-power devices). When the travelling 3D piece
 * (PieceStage) is ready it takes over this square, framed identically, and
 * the still render fades out.
 */
export function HeroKing({ className = "" }: { className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const poster = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const el = box.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    gsap.set(el, { autoAlpha: 0, y: 40 });
    const off = onIntro(() => {
      gsap.to(el, { autoAlpha: 1, y: 0, duration: reduce ? 0.01 : 1.6, ease: "expo.out", delay: reduce ? 0 : 0.35 });
    });
    const handOff = () => gsap.to(poster.current, { autoAlpha: 0, duration: 0.8, ease: "power2.out", delay: 0.1 });
    if (document.documentElement.classList.contains("stage-3d")) handOff();
    window.addEventListener("az:stage-ready", handOff);
    return () => {
      off();
      window.removeEventListener("az:stage-ready", handOff);
    };
  }, []);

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
    </div>
  );
}
