"use client";
import { useEffect, useRef } from "react";
import { method, sectionIds } from "@/content";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { PieceSvg } from "@/components/board/Pieces";
import { Coordinates } from "@/components/ui/Coordinates";

/** 05. HOW I COACH — four panels; pinned horizontal scroll on desktop, stacked on phones. */
export function Method() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 900px) and (prefers-reduced-motion: no-preference)");
    let st: ScrollTrigger | null = null;
    let tw: gsap.core.Tween | null = null;
    const setup = () => {
      st?.kill();
      tw?.kill();
      gsap.set(track.current, { x: 0 });
      if (!mq.matches) return;
      const dist = () => track.current!.scrollWidth - window.innerWidth + 32;
      tw = gsap.to(track.current, { x: () => -dist(), ease: "none" });
      st = ScrollTrigger.create({
        trigger: section.current,
        start: "top top",
        end: () => `+=${dist()}`,
        pin: true,
        scrub: 0.6,
        animation: tw,
        invalidateOnRefresh: true,
      });
    };
    setup();
    mq.addEventListener("change", setup);
    return () => {
      mq.removeEventListener("change", setup);
      st?.kill();
      tw?.kill();
    };
  }, []);

  return (
    <section ref={section} id={sectionIds.method} data-surface="dark" aria-labelledby="method-title" className="sq-dark on-ink relative overflow-hidden min-[900px]:h-[100svh]">
      <Coordinates ranks={false} />
      <div className="flex h-full flex-col pb-20 pt-[calc(var(--nav-h)+4rem)] min-[900px]:pb-10">
        <div className="frame flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="mono text-[color:var(--brass)]">05 // Method</p>
            <h2 id="method-title" className="display mt-4 text-[clamp(3rem,8vw,8.5rem)]">
              How I <em>coach.</em>
            </h2>
          </div>
          <p className="max-w-[34ch] text-[color:var(--color-ash)]">Four steps, in the order a game is played. Every lesson builds on the one before.</p>
        </div>

        <ol ref={track} className="mt-10 flex flex-col gap-5 px-[var(--gutter)] min-[900px]:mt-auto min-[900px]:w-max min-[900px]:flex-row min-[900px]:gap-6 min-[900px]:pr-[calc(var(--gutter)+var(--rail)+12vw)]">
          {method.map((m) => (
            <li key={m.n} className="m-panel flex flex-col border border-[color:var(--color-line-inv)] p-6 min-[900px]:aspect-square min-[900px]:w-[min(56svh,480px)] md:p-8">
              <div className="flex items-start justify-between">
                <span className="display text-[clamp(4rem,8vw,7rem)] leading-[0.8] text-[color:var(--brass)]">{m.n}.</span>
                <Figure kind={m.figure} />
              </div>
              <h3 className="display mt-auto pt-8 text-[clamp(2.2rem,3.6vw,3.4rem)] leading-none">{m.title}</h3>
              <p className="mt-3 max-w-[30ch] text-[color:var(--color-ash)]">{m.body}</p>
            </li>
          ))}
          <li className="flex items-end p-6 min-[900px]:w-[min(40svh,360px)]">
            <p className="display text-[clamp(2rem,3vw,3rem)] italic leading-tight text-[color:var(--color-ash)]">
              Then we play again, and you notice the difference.
            </p>
          </li>
        </ol>
      </div>
      <style>{`
        .fig{display:grid;grid-template-columns:repeat(3,28px);grid-template-rows:repeat(3,28px)}
        .fig>span:not(.fig-pc){position:relative}
        .fig .l{background:#E9E3D6}.fig .d{background:#2E2A25}
        .fig-pc{position:absolute;left:0;top:0;width:28px;height:28px}
        .fig-knight{animation:figKnight 3.2s cubic-bezier(.76,0,.24,1) infinite}
        @keyframes figKnight{0%,20%{transform:translate(0,56px)}45%,70%{transform:translate(28px,0)}95%,100%{transform:translate(0,56px)}}
        .fig-arrow{stroke-dasharray:1;stroke-dashoffset:1;animation:figArrow 3s cubic-bezier(.76,0,.24,1) infinite}
        @keyframes figArrow{0%{stroke-dashoffset:1}40%,80%{stroke-dashoffset:0}100%{stroke-dashoffset:-1}}
        .fig-pulse{animation:figPulse 2.4s ease-in-out infinite}
        @keyframes figPulse{0%,100%{opacity:0}50%{opacity:.6}}
        .fig-pawn{animation:figPawn 3.6s cubic-bezier(.76,0,.24,1) infinite}
        @keyframes figPawn{0%,15%{transform:translate(28px,56px)}50%,100%{transform:translate(28px,0)}}
        .fig-pawn .p{animation:figP 3.6s steps(1) infinite}.fig-pawn .q{animation:figQ 3.6s steps(1) infinite}
        @keyframes figP{0%{opacity:1}55%{opacity:0}100%{opacity:1}}
        @keyframes figQ{0%{opacity:0}55%{opacity:1}100%{opacity:0}}
        @media (prefers-reduced-motion: reduce){.fig *{animation:none!important}}
      `}</style>
    </section>
  );
}

function Grid({ children }: { children?: React.ReactNode }) {
  return (
    <div className="fig relative" aria-hidden="true">
      {Array.from({ length: 9 }, (_, i) => (
        <span key={i} className={(Math.floor(i / 3) + (i % 3)) % 2 ? "d" : "l"} />
      ))}
      {children}
    </div>
  );
}

function Figure({ kind }: { kind: string }) {
  if (kind === "knight")
    return (
      <Grid>
        <span className="fig-pc fig-knight">
          <PieceSvg type="n" color="b" />
        </span>
      </Grid>
    );
  if (kind === "arrow")
    return (
      <Grid>
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 3 3">
          <line x1="0.5" y1="2.5" x2="2.4" y2="0.6" stroke="#a33a32" strokeWidth="0.14" pathLength={1} className="fig-arrow" />
        </svg>
        <span className="fig-pc" style={{ transform: "translate(0,56px)" }}>
          <PieceSvg type="b" color="w" />
        </span>
      </Grid>
    );
  if (kind === "board")
    return (
      <Grid>
        <span className="fig-pulse absolute left-[28px] top-[28px] h-[28px] w-[28px] bg-[color:var(--accent)]" />
        <span className="fig-pc" style={{ transform: "translate(56px,0)" }}>
          <PieceSvg type="k" color="b" />
        </span>
        <span className="fig-pc" style={{ transform: "translate(0,56px)" }}>
          <PieceSvg type="q" color="w" />
        </span>
      </Grid>
    );
  return (
    <Grid>
      <span className="fig-pc fig-pawn">
        <span className="p absolute inset-0">
          <PieceSvg type="p" color="w" />
        </span>
        <span className="q absolute inset-0">
          <PieceSvg type="q" color="w" />
        </span>
      </span>
    </Grid>
  );
}
