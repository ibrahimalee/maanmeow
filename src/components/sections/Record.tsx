"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { credentials, gameReview, openings, person, photos, sectionIds } from "@/content";
import { getGame } from "@/lib/chess/game";
import { gsap } from "@/lib/gsap";
import { Coordinates } from "@/components/ui/Coordinates";
import { ClipReveal, CountUp, MosaicReveal, SplitReveal } from "@/components/ui/Reveal";
import { SiteLink } from "@/components/ui/SiteLink";
import { Ph } from "@/components/ui/Ph";

/** Draws every [data-draw] path (pathLength=1) when it scrolls into view. */
function useDraw(ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current!;
    const paths = el.querySelectorAll<SVGElement>("[data-draw]");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(paths, { strokeDashoffset: 0 });
      return;
    }
    const tw = gsap.to(paths, { strokeDashoffset: 0, duration: 2, ease: "power4.inOut", stagger: 0.12, scrollTrigger: { trigger: el, start: "top 80%", once: true } });
    return () => {
      tw.scrollTrigger?.kill();
      tw.kill();
    };
  }, [ref]);
}

const dash = { pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 } as const;

export function Record() {
  const root = useRef<HTMLElement>(null);
  useDraw(root);
  return (
    <section ref={root} id={sectionIds.record} data-surface="dark" aria-labelledby="record-title" className="sq-dark on-ink relative overflow-hidden pt-[calc(var(--nav-h)+4rem)]">
      <Coordinates />
      <div className="frame">
        <div className="board-grid items-end gap-y-6">
          <p className="mono col-span-8 text-[color:var(--brass)] md:col-span-2">03 // Middlegame</p>
          <SplitReveal id="record-title" className="display col-span-8 text-[clamp(3.2rem,9vw,9.5rem)] md:col-span-6">
            The <em>record.</em>
          </SplitReveal>
        </div>

        {/* PLAQUES ------------------------------------------------------- */}
        <div className="board-grid mt-16 gap-y-14 md:mt-24">
          {/* a) rating */}
          <ClipReveal className="plaque col-span-8 md:col-span-5">
            <SiteLink to="chesscom" className="group block" aria-label={`2000+ ${person.ratingType} on Chess.com, view profile`}>
              <p className="mono flex justify-between text-[color:var(--color-ash)]">
                <span>a // {credentials.rating.label}</span>
                <span className="text-[color:var(--brass)] transition-transform duration-500 group-hover:translate-x-1">MaanZaheer {"->"}</span>
              </p>
              <div className="mt-4 flex items-end gap-6">
                <p className="display text-[clamp(6rem,19vw,17rem)] leading-[0.78] text-[color:var(--ivory)]">
                  <CountUp to={credentials.rating.value} />
                  <em className="text-[color:var(--brass)]">+</em>
                </p>
                {/* rating ladder: an honest scale, not invented history */}
                <svg viewBox="0 0 60 200" className="mb-2 h-[clamp(7rem,15vw,13rem)] w-auto shrink-0" aria-hidden="true">
                  <line x1="30" y1="4" x2="30" y2="196" stroke="#A39E93" strokeWidth="0.8" {...dash} data-draw />
                  {[800, 1200, 1600, 2000, 2400].map((r) => {
                    const y = 196 - ((r - 600) / 1800) * 192;
                    return (
                      <g key={r}>
                        <line x1={r === 2000 ? 12 : 22} y1={y} x2={38} y2={y} stroke={r === 2000 ? "#B08D57" : "#A39E93"} strokeWidth={r === 2000 ? 2 : 0.8} {...dash} data-draw />
                        <text x="42" y={y + 3} fontSize="8" fill={r === 2000 ? "#B08D57" : "#6b675f"} fontFamily="var(--font-mono)">
                          {r}
                        </text>
                      </g>
                    );
                  })}
                  <rect x="25" y={196 - ((2000 - 600) / 1800) * 192 - 5} width="10" height="10" fill="#7A1F1F" />
                </svg>
              </div>
              <p className="mt-5 max-w-[40ch] text-[color:var(--color-ash)]">
                Rated above 2000 in {person.ratingType.toLowerCase()} on Chess.com. Every game is public on the profile.
              </p>
            </SiteLink>
          </ClipReveal>

          {/* b) captain */}
          <ClipReveal className="plaque col-span-8 md:col-span-3 md:col-start-6 md:mt-40" delay={0.12}>
            <p className="mono text-[color:var(--color-ash)]">b // <Ph>{credentials.captain.label}</Ph></p>
            <div className="mt-4 flex items-end justify-between gap-4">
              <p className="display text-[clamp(3.4rem,7vw,7rem)] leading-[0.85]">
                Cap<em>tain</em>
              </p>
              <svg viewBox="0 0 64 96" className="h-28 w-auto shrink-0 md:h-36" fill="none" stroke="#B08D57" strokeWidth="1.2" aria-hidden="true">
                <path d="M10 90 H54 M14 84 H50 V90 M14 84 L18 74 H46 L50 84 M20 74 L23 40 H41 L44 74 M17 40 H47 V34 H17 Z M17 34 V16 H25 V24 H29 V16 H35 V24 H39 V16 H47 V34" {...dash} data-draw />
              </svg>
            </div>
            <p className="mt-5 text-[color:var(--color-ash)]">Captain of the university chess team, leading it in inter-university competition.</p>
          </ClipReveal>

          {/* c) HEC top 3 */}
          <ClipReveal className="plaque col-span-8 md:col-span-4 md:col-start-2" delay={0.2}>
            <div className="flex items-start gap-6">
              <div className="medal shrink-0" aria-hidden="true">
                <div className="medal-face">
                  <span className="display text-[44px] italic leading-none">3</span>
                  <span className="mono text-[8px]">HEC</span>
                </div>
              </div>
              <div>
                <p className="mono text-[color:var(--color-ash)]">c // {credentials.hec.label}</p>
                <p className="display mt-4 text-[clamp(3.4rem,7vw,7rem)] leading-[0.85]">
                  Top <em>3</em>
                </p>
                <p className="mt-5 text-[color:var(--color-ash)]">Led the university team to a top three finish, among universities from across Pakistan.</p>
              </div>
            </div>
          </ClipReveal>
        </div>

        {/* PHOTOGRAPHS + REVIEW CARD --------------------------------------- */}
        <div className="board-grid mt-24 gap-y-14 md:mt-36">
          <figure className="col-span-8 md:col-span-5">
            <MosaicReveal className="duo duo-ink aspect-[4/5] w-full" tile="#0F0E0C">
              <Image src={photos.hecTrophy.src} alt={photos.hecTrophy.alt} fill sizes="(min-width: 768px) 52vw, 100vw" className="object-cover object-[50%_45%]" />
            </MosaicReveal>
            <figcaption className="mono mt-3 flex justify-between gap-4 text-[color:var(--color-ash)]">
              <span>Fig. 2 // Team captain, 3rd position trophy</span>
              <span className="shrink-0">17th HEC</span>
            </figcaption>
          </figure>
          <div className="col-span-8 md:col-span-3 md:col-start-6 md:pl-[10%]">
            <div className="md:sticky md:top-[calc(var(--nav-h)+2rem)]">
              <ReviewCard />
            </div>
          </div>
        </div>

        {/* CUI Tech Fest -------------------------------------------------- */}
        <div className="board-grid mt-24 items-end gap-y-8 md:mt-36">
          <ClipReveal className="plaque col-span-8 md:col-span-2">
            <p className="mono text-[color:var(--color-ash)]">d // CUI Tech Fest FA&apos;26</p>
            <p className="display mt-4 text-[clamp(3.4rem,6vw,6rem)] leading-[0.85]">
              Win<em>ner</em>
            </p>
            <p className="mt-5 text-[color:var(--color-ash)]">
              <Ph>{photos.cuiWin.competition}</Ph>, COMSATS University Islamabad.
            </p>
          </ClipReveal>
          <figure className="col-span-8 md:col-span-5 md:col-start-4">
            <MosaicReveal className="duo duo-ink aspect-[4/3] w-full" tile="#0F0E0C">
              <Image src={photos.cuiWin.src} alt={photos.cuiWin.alt} fill sizes="(min-width: 768px) 60vw, 100vw" className="object-cover object-[45%_50%]" />
            </MosaicReveal>
            <figcaption className="mono mt-3 flex justify-between text-[color:var(--color-ash)]">
              <span>Fig. 3 // Winner cheque</span>
              <span>Islamabad</span>
            </figcaption>
          </figure>
        </div>
      </div>

      <Marquee items={openings} />

      <style>{`
        .plaque{border-top:1px solid rgba(241,236,226,.16);padding-top:1.25rem}
        .medal{perspective:600px;width:88px;height:88px}
        .medal-face{width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;background:linear-gradient(135deg,#c9a66d,#8c6c3e);color:#0F0E0C;box-shadow:inset 0 0 0 4px rgba(15,14,12,.25),inset 0 0 0 5px rgba(241,236,226,.35);transition:transform 1.1s cubic-bezier(.16,1,.3,1);transform-style:preserve-3d}
        .plaque:hover .medal-face{transform:rotateY(180deg) rotateX(8deg)}
        .duo-ink{background:#0F0E0C}
      `}</style>
    </section>
  );
}

/** Game Review of the king hunt, set as a tournament scoresheet summary. */
function ReviewCard() {
  const game = getGame(gameReview.gameId);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const rows = el.querySelectorAll(".rv-row");
    const zeros = el.querySelectorAll(".rv-zero");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 75%", once: true } });
    tl.from(rows, { clipPath: "inset(0 100% 0 0)", duration: 0.7, ease: "power4.out", stagger: 0.12 }, 0.6).fromTo(
      zeros,
      { color: "#F1ECE2", backgroundColor: "rgba(122,31,31,0)" },
      { keyframes: { backgroundColor: ["rgba(122,31,31,0)", "rgba(122,31,31,1)", "rgba(122,31,31,0)"] }, duration: 1.1, ease: "power2.out", stagger: 0.1 },
      ">-0.2",
    );
    return () => {
      tl.scrollTrigger?.kill();
      tl.kill();
    };
  }, []);
  const jump = (ply: number) => window.dispatchEvent(new CustomEvent("az:jump", { detail: ply }));
  return (
    <div ref={ref} className="border border-[color:var(--color-line-inv)] bg-[#141310] p-6 md:p-8">
      <p className="mono border-b border-[color:var(--color-line-inv)] pb-3 text-[10px] text-[color:var(--brass)] md:text-[11px]">{gameReview.header}</p>
      <p className="mono mt-6 text-[color:var(--color-ash)]">Game review // accuracy</p>
      <div className="mt-2 flex items-end gap-5">
        <p className="display text-[clamp(5rem,10vw,8.5rem)] leading-[0.8]">
          <CountUp to={gameReview.accuracy} decimals={1} duration={2.2} />
        </p>
        <p className="mb-2 text-[color:var(--color-ash)]/70">
          <span className="display text-4xl">{gameReview.opponentAccuracy}</span>
          <span className="mono ml-2 block text-[10px]">Opponent</span>
        </p>
      </div>
      <p className="mono mt-4">
        <span className="text-[color:var(--ivory)]">{gameReview.middlegameAccuracy}</span> <span className="text-[color:var(--color-ash)]">Middlegame</span>
      </p>
      <ul className="mono mt-6 border-t border-[color:var(--color-line-inv)]">
        {gameReview.rows.map((r) => (
          <li key={r.label} className="rv-row flex items-baseline gap-2 border-b border-[color:var(--color-line-inv)] py-[0.6rem]">
            <span>{r.label}</span>
            <span className="flex-1 translate-y-[-3px] border-b border-dotted border-[color:var(--color-ash)]/40" />
            <span className={`px-1 ${r.count === 0 ? "rv-zero" : ""}`}>{r.count}</span>
            {r.plies.length > 0 && (
              <span className="normal-case text-[color:var(--color-ash)]">
                (
                {r.plies.map((p, i) => (
                  <span key={p}>
                    {i > 0 && ", "}
                    <button type="button" onClick={() => jump(p)} className="draw-line text-[color:var(--color-accent-bright)]">
                      {game.plies[p - 1].label}
                    </button>
                  </span>
                ))}
                )
              </span>
            )}
          </li>
        ))}
      </ul>
      <p className="mono mt-6">
        Played at a <span className="text-[color:var(--brass)]">{gameReview.playedAt}</span> level
      </p>
      <SiteLink to="chesscom" className="mono draw-line mt-6 inline-block text-[color:var(--brass)]">
        View on Chess.com {"->"}
      </SiteLink>
    </div>
  );
}

/** Openings in serif italic; speed and direction follow scroll velocity. */
function Marquee({ items }: { items: string[] }) {
  const track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = track.current!;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let x = 0, dir = -1, boost = 0, raf = 0, lastY = window.scrollY;
    const loop = () => {
      const y = window.scrollY;
      const v = y - lastY;
      lastY = y;
      if (Math.abs(v) > 0.5) dir = v > 0 ? -1 : 1;
      boost += (Math.min(Math.abs(v), 60) * 0.12 - boost) * 0.08;
      x += dir * (0.6 + boost);
      const half = el.scrollWidth / 2;
      if (x <= -half) x += half;
      if (x > 0) x -= half;
      el.style.transform = `translate3d(${x}px,0,0)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  const row = items.flatMap((t) => [
    <span key={t} className="display px-[0.35em] italic">{t}</span>,
    <span key={t + "sq"} className="inline-block h-[0.16em] w-[0.16em] translate-y-[-0.2em] bg-[color:var(--brass)]" aria-hidden="true" />,
  ]);
  return (
    <div className="mt-28 overflow-hidden border-y border-[color:var(--color-line-inv)] py-6 md:mt-40" aria-label={`Openings: ${items.join(", ")}`}>
      <div ref={track} className="flex w-max items-center whitespace-nowrap text-[clamp(3rem,8vw,7.5rem)] leading-none will-change-transform" aria-hidden="true">
        {row}
        {items.flatMap((t) => [
          <span key={t + "2"} className="display px-[0.35em] italic">{t}</span>,
          <span key={t + "sq2"} className="inline-block h-[0.16em] w-[0.16em] translate-y-[-0.2em] bg-[color:var(--brass)]" />,
        ])}
      </div>
    </div>
  );
}
