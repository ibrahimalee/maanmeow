"use client";
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

const COLORS = { light: "#F1ECE2", dark: "#0F0E0C" } as const;

/**
 * The seam between a light and a dark square of the page: two ranks of
 * squares that flip from one colour to the next in a diagonal wave as you
 * scroll through. Between two sections of the same colour it is a still
 * checkered rank, like the edge of a board.
 */
export function CheckerSeam({ from, to }: { from: "light" | "dark"; to: "light" | "dark" }) {
  const ref = useRef<HTMLDivElement>(null);
  const cols = 24;
  const same = from === to;

  useEffect(() => {
    if (same) return;
    const el = ref.current!;
    const cells = el.querySelectorAll<HTMLElement>("[data-flip]");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(cells, { scaleY: 1 });
      return;
    }
    const tw = gsap.to(cells, {
      scaleY: 1,
      ease: "power2.inOut",
      stagger: { each: 0.03, from: "start" },
      scrollTrigger: { trigger: el, start: "top 95%", end: "bottom 35%", scrub: 0.4 },
    });
    return () => {
      tw.scrollTrigger?.kill();
      tw.kill();
    };
  }, [same]);

  const base = same ? (from === "light" ? COLORS.dark : COLORS.light) : COLORS[from];
  const top = same ? COLORS[from] : COLORS[to];
  return (
    <div ref={ref} aria-hidden="true" className="relative grid w-full" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, background: base }}>
      {Array.from({ length: cols * 2 }, (_, i) => {
        const row = Math.floor(i / cols), col = i % cols;
        const on = (row + col) % 2 === 0;
        return (
          <span key={i} className="relative block aspect-square">
            <span
              data-flip={!same && !on ? "" : undefined}
              className="absolute inset-0 origin-bottom"
              style={{ background: top, transform: same ? (on ? "none" : "scaleY(0)") : on ? "none" : "scaleY(0)" }}
            />
          </span>
        );
      })}
    </div>
  );
}
