"use client";
import { useEffect, useRef, useState } from "react";
import { ladder, sectionIds } from "@/content";
import { ScrollTrigger } from "@/lib/gsap";
import { LADDER_STEPS, morphAt, stage } from "@/lib/stage";
import { useReducedMotion } from "@/lib/hooks/useMedia";
import { PieceSvg } from "@/components/board/Pieces";
import { ScrollLink } from "@/components/ui/ScrollLink";

/**
 * 02. PIECE BY PIECE — pinned. The king from the hero is carried here and
 * changes shape as you scroll: king, pawn, bishop, rook, queen, one teaching
 * stage each. Text on the left, the piece on its square on the right (on
 * phones: piece above, text below). The square below is also the fallback:
 * engraved drawings of each piece, hidden once the 3D piece is running.
 */
export function Ladder() {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  const section = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const slot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reduce) return;
    const measure = (self: ScrollTrigger) => {
      const p = pin.current!.getBoundingClientRect();
      const s = slot.current!.getBoundingClientRect();
      const king = document.querySelector<HTMLElement>(".hero-king");
      const hero = king?.offsetParent as HTMLElement | null;
      let heroSlot = null;
      if (king && hero && king.offsetWidth > 0) {
        const h = hero.getBoundingClientRect();
        heroSlot = { x: h.left + king.offsetLeft, y: h.top + window.scrollY + king.offsetTop, w: king.offsetWidth, h: king.offsetHeight };
      }
      stage.layout = { heroSlot, start: self.start, end: self.end, slot: { x: s.left, y: s.top - p.top, w: s.width, h: s.height } };
    };
    const trig = ScrollTrigger.create({
      trigger: section.current,
      pin: pin.current,
      start: "top top",
      end: () => `+=${window.innerHeight * 4.2}`,
      scrub: true,
      invalidateOnRefresh: true,
      onUpdate: (self) => setStep(Math.round(morphAt(self.progress))),
      onRefresh: measure,
    });
    measure(trig);
    return () => {
      trig.kill();
      stage.layout = null;
    };
  }, [reduce]);

  if (reduce) return <StaticLadder />;

  const s = ladder.steps[step];
  return (
    <section ref={section} id={sectionIds.ladder} data-surface="light" aria-labelledby="ladder-title" className="sq-light relative">
      <div ref={pin} className="frame relative flex h-[100svh] flex-col pb-[calc(4.5rem+env(safe-area-inset-bottom))] pt-[calc(var(--nav-h)+1rem)] md:pb-8">
        <div className="flex items-baseline justify-between gap-6 border-b border-[color:var(--line)] pb-3">
          <h2 id="ladder-title" className="mono text-[color:var(--accent)]">02 // {ladder.title}</h2>
          <p className="mono text-[color:var(--graphite)]" aria-hidden="true">
            {String(step + 1).padStart(2, "0")} / {String(LADDER_STEPS).padStart(2, "0")}
          </p>
        </div>

        <div className="board-grid min-h-0 flex-1 grid-rows-[auto_1fr] md:grid-rows-1">
          {/* the piece's square (the 3D piece is drawn over it) */}
          <div className="col-span-8 flex items-center justify-center pt-3 md:order-2 md:col-span-4 md:pt-0">
            <div ref={slot} className="ladder-slot relative">
              {ladder.steps.map((t, i) => (
                <div key={t.piece} className="ladder-fallback absolute inset-[18%_14%_10%] transition-opacity duration-500" style={{ opacity: i === step ? 1 : 0 }}>
                  <PieceSvg type={t.piece} color="b" />
                </div>
              ))}
            </div>
          </div>

          {/* the stage */}
          <div className="col-span-8 flex min-h-0 flex-col justify-end pb-1 md:order-1 md:col-span-4 md:justify-center md:pr-8">
            <ol className="flex gap-0" aria-label="Stages">
              {ladder.steps.map((t, i) => (
                <li
                  key={t.piece}
                  className={`relative h-9 w-9 p-[5px] md:h-11 md:w-11 ${i % 2 ? "bg-[#cfc5b1]" : "bg-[#e6dfd1]"}`}
                  aria-current={i === step ? "step" : undefined}
                >
                  <span className={`block h-full w-full transition-opacity duration-300 ${i === step ? "opacity-100" : "opacity-35"}`}>
                    <PieceSvg type={t.piece} color="b" />
                  </span>
                  {i === step && <span className="absolute inset-x-0 -bottom-[5px] h-[3px] bg-[color:var(--accent)]" />}
                </li>
              ))}
            </ol>

            <div aria-live="polite">
              <p key={`s${step}`} className="ladder-swap mono mt-6 text-[color:var(--accent)] md:mt-10">{s.stage}</p>
              <p key={`t${step}`} className="ladder-swap display mt-3 text-[clamp(2.1rem,4.6vw,5rem)] leading-[0.98]">
                {s.title} <em>{s.em}</em>
              </p>
              <p key={`b${step}`} className="ladder-swap mt-4 max-w-[44ch] text-[15px] leading-relaxed text-[color:var(--graphite)] md:mt-6 md:text-[17px]">
                {s.body}
              </p>
              <p key={`p${step}`} className="ladder-swap mono mt-4 h-5 md:mt-6">
                {s.program && (
                  <ScrollLink target={sectionIds.programs} className="draw-line">
                    Program: {s.program} {"->"}
                  </ScrollLink>
                )}
              </p>
            </div>
          </div>
        </div>
      </div>
      <style>{`
        .ladder-slot{height:min(40svh,calc(100vw - var(--gutter) * 2));aspect-ratio:3/4}
        @media (min-width:768px){.ladder-slot{height:min(calc(100svh - var(--nav-h) - 6.5rem),calc(var(--col) * 4 / .75))}}
        html.stage-3d .ladder-fallback{visibility:hidden}
        .ladder-swap{animation:ladderIn .7s cubic-bezier(.16,1,.3,1) both}
        .ladder-swap:nth-child(2){animation-delay:.05s}.ladder-swap:nth-child(3){animation-delay:.1s}
        @keyframes ladderIn{from{opacity:0;transform:translateY(.4em);clip-path:inset(0 0 100% 0)}to{opacity:1;transform:none;clip-path:inset(0 0 -20% 0)}}
      `}</style>
    </section>
  );
}

/** Reduced motion: the five stages as a plain list, drawn pieces, no pinning. */
function StaticLadder() {
  return (
    <section id={sectionIds.ladder} data-surface="light" aria-labelledby="ladder-title" className="sq-light frame py-24">
      <h2 id="ladder-title" className="mono border-b border-[color:var(--line)] pb-3 text-[color:var(--accent)]">02 // {ladder.title}</h2>
      <ol className="mt-10 grid gap-12 md:grid-cols-2 xl:grid-cols-3">
        {ladder.steps.map((s) => (
          <li key={s.piece} className="grid grid-cols-[72px_1fr] gap-5">
            <span className="block h-[72px] w-[72px]">
              <PieceSvg type={s.piece} color="b" />
            </span>
            <div>
              <p className="mono text-[color:var(--accent)]">{s.stage}</p>
              <p className="display mt-2 text-4xl">
                {s.title} <em>{s.em}</em>
              </p>
              <p className="mt-3 text-[color:var(--graphite)]">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
