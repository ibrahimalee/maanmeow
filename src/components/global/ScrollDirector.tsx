"use client";
import { useEffect } from "react";
import { scrollScript } from "@/content";
import { ScrollTrigger } from "@/lib/gsap";
import { plyStore } from "@/lib/plyStore";

/**
 * Plays the signature game down the page.
 * - Each section in `scrollScript` advances the live game from `from` to `to`.
 * - Sections marked ANALYSIS switch the rail to analysis mode. The Board
 *   section writes its own ply to the store (phase 3); until it exists the
 *   director maps its scroll progress across the whole game.
 * - Tracks which surface (light/dark) sits under the nav and mid-screen,
 *   so fixed chrome can invert: html[data-top] / html[data-mid].
 */
export function ScrollDirector() {
  useEffect(() => {
    const triggers: ScrollTrigger[] = [];
    let raf = requestAnimationFrame(() => {
      raf = 0;
      build();
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    });
    const build = () => {
    const html = document.documentElement;

    for (const s of scrollScript) {
      const el = document.getElementById(s.id);
      if (!el) continue;
      const analysis = s.phase === "ANALYSIS";
      triggers.push(
        ScrollTrigger.create({
          trigger: el,
          start: "top 55%",
          end: "bottom 55%",
          refreshPriority: -10, // after the pinned sections have added their spacing
          onToggle: (self) => {
            if (self.isActive) plyStore.set({ mode: analysis ? "analysis" : "live", phase: s.phase });
          },
          onUpdate: (self) => {
            if (analysis && el.dataset.boardDriven === "true") return;
            const ply = Math.round(s.from + (s.to - s.from) * self.progress);
            plyStore.set({ ply, mode: analysis ? "analysis" : "live", phase: s.phase });
          },
        }),
      );
    }

    const surfaces = Array.from(document.querySelectorAll<HTMLElement>("[data-surface]"));
    for (const el of surfaces) {
      const surface = el.dataset.surface!;
      triggers.push(
        ScrollTrigger.create({
          trigger: el,
          start: "top top+=32",
          end: "bottom top+=32",
          refreshPriority: -10,
          onToggle: (self) => self.isActive && (html.dataset.top = surface),
        }),
        ScrollTrigger.create({
          trigger: el,
          start: "top 50%",
          end: "bottom 50%",
          refreshPriority: -10,
          onToggle: (self) => self.isActive && (html.dataset.mid = surface),
        }),
      );
    }
    };

    // Fonts and images change layout: refresh once everything has loaded
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener("load", refresh);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      triggers.forEach((t) => t.kill());
      window.removeEventListener("load", refresh);
    };
  }, []);
  return null;
}
