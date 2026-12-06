"use client";
import { useEffect, useRef } from "react";
import { linkSets, links, nav, sectionIds } from "@/content";
import { gsap } from "@/lib/gsap";
import { getLenis } from "@/lib/scroll";
import { ScrollLink } from "@/components/ui/ScrollLink";
import { SiteLink } from "@/components/ui/SiteLink";

/**
 * Full-screen menu: an 8x8 board of squares cascades in along the diagonals,
 * then each link rises out of a line mask.
 */
export function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    const el = root.current!;
    const squares = el.querySelectorAll(".mm-sq");
    const lines = el.querySelectorAll(".mm-line > *");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    gsap.set(el, { autoAlpha: 0 });
    gsap.set(squares, { scaleY: 0, transformOrigin: "top" });
    gsap.set(lines, { yPercent: 110 });
    tl.current = gsap
      .timeline({ paused: true, defaults: { ease: "expo.out" } })
      .set(el, { autoAlpha: 1 })
      .to(squares, {
        scaleY: 1,
        duration: reduce ? 0.01 : 0.55,
        ease: "power4.inOut",
        stagger: reduce ? 0 : { each: 0.012, from: "start", grid: [8, 8] },
      })
      .to(lines, { yPercent: 0, duration: reduce ? 0.01 : 1, stagger: reduce ? 0 : 0.05 }, reduce ? 0 : "-=0.35");
    return () => {
      tl.current?.kill();
    };
  }, []);

  useEffect(() => {
    const t = tl.current;
    if (!t) return;
    const lenis = getLenis();
    if (open) {
      t.timeScale(1).play();
      lenis?.stop();
      document.body.style.overflow = "hidden";
      requestAnimationFrame(() => root.current?.querySelector<HTMLElement>("[data-close]")?.focus());
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") onClose();
        if (e.key === "Tab") {
          const f = Array.from(root.current!.querySelectorAll<HTMLElement>("a, button"));
          const first = f[0], last = f[f.length - 1];
          if (e.shiftKey && document.activeElement === first) (e.preventDefault(), last.focus());
          else if (!e.shiftKey && document.activeElement === last) (e.preventDefault(), first.focus());
        }
      };
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
    } else {
      t.timeScale(2.2).reverse();
      lenis?.start();
      document.body.style.overflow = "";
    }
  }, [open, onClose]);

  return (
    <div
      ref={root}
      id="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      aria-hidden={!open}
      className="on-ink fixed inset-0 z-[60] text-[color:var(--ivory)] md:hidden"
      style={{ visibility: "hidden" }}
    >
      <div className="absolute inset-0 grid grid-cols-8 grid-rows-8" aria-hidden="true">
        {Array.from({ length: 64 }, (_, i) => {
          const dark = (Math.floor(i / 8) + (i % 8)) % 2 === 1;
          return <span key={i} className="mm-sq" style={{ background: dark ? "#0f0e0c" : "#191714" }} />;
        })}
      </div>

      <div className="relative flex h-full flex-col px-[var(--gutter)] pb-8">
        <div className="flex h-[var(--nav-h)] items-center justify-between">
          <span className="mm-line overflow-hidden">
            <span className="mono block opacity-60">Moves</span>
          </span>
          <button type="button" data-close onClick={onClose} className="mono flex h-11 items-center gap-2">
            <span aria-hidden="true" className="relative block h-3 w-3">
              <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 rotate-45 bg-current" />
              <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 -rotate-45 bg-current" />
            </span>
            Close
          </button>
        </div>

        <ul className="mt-6 flex flex-1 flex-col justify-center gap-1">
          {nav.items.map((item) => (
            <li key={item.target} className="mm-line overflow-hidden">
              <ScrollLink target={item.target} onNavigate={onClose} className="display flex items-baseline gap-4 py-1 text-[15vw] leading-[1]">
                <span className="mono text-[11px] opacity-50">{item.n}.</span>
                {item.label}
              </ScrollLink>
            </li>
          ))}
          <li className="mm-line mt-6 overflow-hidden">
            <ScrollLink target={sectionIds.contact} onNavigate={onClose} className="btn-accent">
              <span className="btn-sq" aria-hidden="true" />
              {nav.cta.label}
            </ScrollLink>
          </li>
        </ul>

        <ul className="mono flex flex-wrap gap-x-5 gap-y-2 text-[color:var(--color-ash)]">
          {linkSets.contact.map((k) => (
            <li key={k} className="mm-line overflow-hidden">
              <SiteLink to={k} className="block py-1">
                {links[k].label}
              </SiteLink>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
