"use client";
import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { getLenis } from "@/lib/scroll";
import { hasPreloader, startIntro } from "@/lib/intro";
import { FILES } from "@/lib/chess/game";

/**
 * 00. SETTING UP THE BOARD (max ~2s, skippable)
 * Squares fill in a checkerboard along the diagonals from a1 to h8 while a
 * counter runs 00→100. Then they flip away in the same wave; d5 and b3, the
 * first moves of the king hunt, are marked in oxblood and flip last.
 * Rendered on the server so it covers the first paint; shown only when the
 * head script added html.preload (first visit in the session, motion allowed).
 */
const LAST = ["d5", "b3"]; // flipped last, in this order

const squares = Array.from({ length: 64 }, (_, i) => {
  const row = Math.floor(i / 8); // 0 = rank 8 (top)
  const col = i % 8;
  const rank = 8 - row;
  const name = `${FILES[col]}${rank}`;
  return { name, light: (col + rank - 1) % 2 === 1, diag: col + (rank - 1) };
});

export function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = root.current!;
    const finish = () => {
      document.documentElement.classList.remove("preload");
      try {
        sessionStorage.setItem("az-board", "1");
      } catch {}
      getLenis()?.start();
      el.style.display = "none";
      ScrollTrigger.refresh();
    };

    if (!hasPreloader()) {
      el.style.display = "none";
      startIntro();
      return;
    }

    getLenis()?.stop();
    window.scrollTo(0, 0);
    const cells = Array.from(el.querySelectorAll<HTMLElement>("[data-sq]"));
    const byName = (n: string) => cells.find((c) => c.dataset.sq === n)!;
    const wave = cells.filter((c) => !LAST.includes(c.dataset.sq!));
    const diagOf = (c: HTMLElement) => Number(c.dataset.diag);
    const counter = { v: 0 };

    gsap.set(cells, { scale: 0, transformPerspective: 900 });

    const tl = gsap.timeline({ defaults: { ease: "expo.out" }, onComplete: finish });
    // 1. fill along the diagonals a1 → h8
    tl.to(cells, { scale: 1, duration: 0.5, ease: "power4.out", delay: (i) => diagOf(cells[i]) * 0.045 }, 0)
      .to(
        counter,
        {
          v: 100,
          duration: 1.05,
          ease: "power2.inOut",
          onUpdate: () => {
            if (count.current) count.current.textContent = String(Math.round(counter.v)).padStart(2, "0");
          },
        },
        0,
      )
      // the first moves, marked in scoresheet ink
      .to(LAST.map(byName), { backgroundColor: "#7A1F1F", duration: 0.25, ease: "power2.out", stagger: 0.08 }, 0.82)
      .addLabel("flip", 1.12)
      .add(() => startIntro(), "flip")
      .set(el.querySelector(".az-pre-board"), { backgroundColor: "transparent" }, "flip")
      .to(el.querySelector("[data-hud]"), { autoAlpha: 0, duration: 0.25, ease: "power2.out" }, "flip")
      // 2. flip away in the same wave
      .to(
        wave,
        { rotateY: 90, duration: 0.45, ease: "power4.in", delay: (i) => diagOf(wave[i]) * 0.022 },
        "flip",
      )
      .to(byName("d5"), { rotateY: 90, duration: 0.4, ease: "power4.in" }, "flip+=0.5")
      .to(byName("b3"), { rotateY: 90, duration: 0.4, ease: "power4.in" }, "flip+=0.62");

    const skip = () => {
      if (tl.progress() < 1) {
        if (tl.time() < tl.labels.flip) tl.seek("flip");
        tl.timeScale(2.2);
      }
    };
    window.addEventListener("keydown", skip, { once: true });
    el.addEventListener("pointerdown", skip, { once: true });
    return () => {
      tl.kill();
      window.removeEventListener("keydown", skip);
    };
  }, []);

  return (
    <div ref={root} className="az-preloader on-ink" aria-hidden="true">
      <div className="az-pre-board">
        {squares.map((s) => (
          <span
            key={s.name}
            data-sq={s.name}
            data-diag={s.diag}
            style={{ background: s.light ? "#F1ECE2" : "#0F0E0C" }}
          />
        ))}
      </div>
      <div data-hud className="az-pre-hud">
        <span className="mono">Setting up the board</span>
        <span ref={count} className="mono-plain az-pre-count">
          00
        </span>
        <button type="button" className="mono az-pre-skip" tabIndex={-1}>
          Skip
        </button>
      </div>
      <style>{`
        .az-preloader{display:none;position:fixed;inset:0;z-index:150;background:transparent;overflow:hidden;}
        html.preload .az-preloader{display:block}
        html.preload body{overflow:hidden}
        .az-pre-board{position:absolute;left:50%;top:50%;width:max(100vw,100svh);height:max(100vw,100svh);transform:translate(-50%,-50%);display:grid;grid-template-columns:repeat(8,1fr);grid-template-rows:repeat(8,1fr);background:#0F0E0C;}
        html.preload .az-pre-board{background:#0F0E0C}
        .az-pre-board span{display:block;backface-visibility:hidden;will-change:transform}
        .az-pre-hud{position:absolute;inset:auto var(--gutter) calc(var(--gutter) + env(safe-area-inset-bottom)) var(--gutter);display:flex;align-items:flex-end;justify-content:space-between;gap:1rem;color:#F1ECE2;mix-blend-mode:difference;}
        .az-pre-count{font-size:clamp(56px,11vw,150px);line-height:.8;letter-spacing:-.04em}
        .az-pre-skip{padding:.5rem 0}
      `}</style>
    </div>
  );
}
