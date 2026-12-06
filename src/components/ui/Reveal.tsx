"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { gsap, ScrollTrigger, SplitText } from "@/lib/gsap";

/** Split headline: lines rise out of masks when scrolled into view. */
export function SplitReveal({ children, as: Tag = "h2", className = "", id }: { children: ReactNode; as?: "h2" | "h3" | "p"; className?: string; id?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const el = ref.current!;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let split: SplitText | null = null;
    const ctx = gsap.context(() => {
      split = SplitText.create(el, { type: "lines,words", mask: "lines", linesClass: "sr-line" });
      gsap.from(split.words, {
        yPercent: 115,
        duration: 1.3,
        ease: "expo.out",
        stagger: 0.04,
        scrollTrigger: { trigger: el, start: "top 85%", once: true },
        onComplete: () => split?.revert(),
      });
    });
    return () => ctx.revert();
  }, []);
  return (
    <Tag ref={ref} id={id} className={className}>
      {children}
    </Tag>
  );
}

/** Clip-path reveal from the bottom edge, like a plaque rising out of a slot. */
export function ClipReveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tw = gsap.fromTo(
      el,
      { clipPath: "inset(100% 0% 0% 0%)", y: 40 },
      { clipPath: "inset(0% 0% 0% 0%)", y: 0, duration: 1.4, ease: "expo.out", delay, scrollTrigger: { trigger: el, start: "top 88%", once: true } },
    );
    return () => {
      tw.scrollTrigger?.kill();
      tw.kill();
    };
  }, [delay]);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/** Number that counts up once in view. */
export function CountUp({ to, decimals = 0, suffix = "", className = "", duration = 1.8 }: { to: number; decimals?: number; suffix?: string; className?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const fmt = (v: number) => v.toFixed(decimals);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = fmt(to) + suffix;
      return;
    }
    const o = { v: 0 };
    el.textContent = fmt(0);
    const tw = gsap.to(o, {
      v: to,
      duration,
      ease: "expo.out",
      scrollTrigger: { trigger: el, start: "top 90%", once: true },
      onUpdate: () => (el.textContent = fmt(o.v)),
      onComplete: () => (el.textContent = fmt(to) + suffix),
    });
    return () => {
      tw.scrollTrigger?.kill();
      tw.kill();
    };
  }, [to, decimals, suffix, duration]);
  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {to.toFixed(decimals)}
      {suffix}
    </span>
  );
}

/** 8x8 tile-flip mosaic that uncovers its child. */
export function MosaicReveal({ children, className = "", tile = "var(--ivory)" }: { children: ReactNode; className?: string; tile?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const tiles = el.querySelectorAll(".mz-tile");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(tiles, { autoAlpha: 0 });
      return;
    }
    const tw = gsap.to(tiles, {
      rotateY: 90,
      autoAlpha: 0,
      duration: 0.6,
      ease: "power4.in",
      stagger: { each: 0.018, grid: [8, 8], from: "end" },
      scrollTrigger: { trigger: el, start: "top 75%", once: true },
    });
    return () => {
      tw.scrollTrigger?.kill();
      tw.kill();
    };
  }, []);
  return (
    <div ref={ref} className={`relative ${className}`}>
      {children}
      <div className="pointer-events-none absolute inset-0 grid grid-cols-8 grid-rows-8 [perspective:800px]" aria-hidden="true">
        {Array.from({ length: 64 }, (_, i) => (
          <span key={i} className="mz-tile block" style={{ background: tile, outline: "1px solid " + tile }} />
        ))}
      </div>
    </div>
  );
}

export { ScrollTrigger };
