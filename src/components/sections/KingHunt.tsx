"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { games, sectionIds, teachingPanels } from "@/content";
import { getGame, type Ply } from "@/lib/chess/game";
import { trackGame } from "@/lib/chess/tracked";
import { speakMove } from "@/lib/chess/speech";
import { ScrollTrigger } from "@/lib/gsap";
import { plyStore } from "@/lib/plyStore";
import { getLenis } from "@/lib/scroll";
import { useReducedMotion } from "@/lib/hooks/useMedia";
import { Board } from "@/components/board/Board";
import { PieceSvg } from "@/components/board/Pieces";
import { SiteLink } from "@/components/ui/SiteLink";

/**
 * 02. THE KING HUNT — pinned, scroll-played. Game A, from Black's side.
 * Key moments get more scroll distance, arrows, a stamped annotation and a
 * board effect. Reduced motion: the key positions as still diagrams.
 */
const START_PAD = 1.2;
const END_PAD = 2.4;

export function KingHunt() {
  const game = useMemo(() => getGame("kingHunt"), []);
  const tracked = useMemo(() => trackGame(game), [game]);
  const reduce = useReducedMotion();

  // cumulative scroll units: slot k starts at starts[k]
  const { starts, total } = useMemo(() => {
    const s: number[] = [];
    let c = START_PAD;
    for (const p of game.plies) {
      s.push(c);
      c += p.keyMoment?.dwell ?? 1;
    }
    return { starts: s, total: c + END_PAD };
  }, [game]);

  const [ply, setPly] = useState(0);
  const section = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const st = useRef<ScrollTrigger | null>(null);

  useEffect(() => {
    if (reduce) return;
    const el = section.current!;
    el.dataset.boardDriven = "true";
    const unit = () => Math.max(46, window.innerHeight * 0.068);
    const trig = ScrollTrigger.create({
      trigger: el,
      pin: pin.current,
      start: "top top",
      end: () => `+=${total * unit()}`,
      scrub: true,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const pos = self.progress * total;
        let n = 0;
        // a move is played a third of the way into its slot, then rests
        for (let k = 0; k < starts.length; k++) if (pos >= starts[k] + 0.3) n = k + 1;
        setPly((old) => (old === n ? old : n));
        plyStore.set({ ply: n, mode: "analysis", phase: "ANALYSIS" });
      },
    });
    st.current = trig;
    return () => {
      trig.kill();
      st.current = null;
    };
  }, [reduce, starts, total]);

  const jump = (n: number) => {
    const t = st.current;
    if (!t) return;
    const pos = n === 0 ? 0 : starts[n - 1] + 0.5;
    const y = t.start + (t.end - t.start) * (pos / total);
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(y, { duration: 1.2 });
    else window.scrollTo({ top: y });
  };

  // Let other sections (review card) jump to a move
  useEffect(() => {
    const on = (e: Event) => jump((e as CustomEvent<number>).detail);
    window.addEventListener("az:jump", on);
    return () => window.removeEventListener("az:jump", on);
  });

  if (reduce) return <StaticKingHunt />;

  const current: Ply | undefined = game.plies[ply - 1];
  const km = current?.keyMoment;
  const panel = teachingPanels.find((t) => ply <= t.untilPly) ?? teachingPanels[teachingPanels.length - 1];
  const mate = ply === game.plies.length;
  const whiteKing = tracked.frames[ply].find((p) => p.type === "k" && p.color === "w");
  const captured = tracked.captured[ply];
  const byBlack = captured.filter((p) => p.color === "w");
  const byWhite = captured.filter((p) => p.color === "b");

  return (
    <section
      ref={section}
      id={sectionIds.board}
      data-surface="dark"
      aria-labelledby="hunt-title"
      className="sq-dark on-ink relative"
    >
      <div ref={pin} className="frame relative flex h-[100svh] flex-col pb-[calc(4rem+env(safe-area-inset-bottom))] pt-[calc(var(--nav-h)+1rem)] md:pb-6">
        {/* header */}
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-[color:var(--color-line-inv)] pb-3">
          <p className="mono text-[color:var(--color-ash)]">
            <span className="text-[color:var(--ivory)]">MaanZaheer (Black)</span> vs {games.kingHunt.opponent} // {games.kingHunt.result}
          </p>
          <SiteLink to="chesscom" className="mono draw-line text-[color:var(--brass)]">
            View on Chess.com {"->"}
          </SiteLink>
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-1 gap-x-10 gap-y-4 pt-4 md:grid-cols-[minmax(0,1fr)_auto] md:pt-8">
          {/* text column (below the board on phones) */}
          <div className="order-2 flex min-h-0 flex-col md:order-1">
            <h2 id="hunt-title" className="mono text-[color:var(--brass)]">
              02 // The king hunt <span className="text-[color:var(--color-ash)]">// {panel.phase}</span>
            </h2>
            <p key={panel.line} className="hunt-swap display mt-3 max-w-[14ch] text-[clamp(1.9rem,5.4vw,5.6rem)] max-md:max-w-none">
              {panel.line.split(". ").map((s, i, a) => (
                <span key={i}>
                  {i === a.length - 1 && a.length > 1 ? <em>{s}</em> : s}
                  {i < a.length - 1 ? ". " : ""}
                </span>
              ))}
            </p>

            <div className="mt-auto pt-2" aria-live="polite">
              <p className="mono text-[color:var(--color-ash)]">
                {ply === 0 ? "Start position" : `Move ${current!.moveNumber} // ${current!.color === "w" ? "White" : "Black"}`}
                {km && <span className="ml-3 bg-[color:var(--accent)] px-2 py-[2px] text-[color:var(--ivory)]">{km.tag}</span>}
              </p>
              <p key={ply} className="hunt-swap display mt-2 text-[clamp(2.6rem,6.4vw,6rem)] leading-[0.95]">
                {ply === 0 ? (
                  <em>1. b3</em>
                ) : (
                  <>
                    {current!.label}
                    {km?.annotation && <span className="text-[color:var(--color-accent-bright)]">{km.annotation}</span>}
                  </>
                )}
              </p>
              <p key={`n${ply}`} className="hunt-swap mt-3 max-w-[46ch] text-[15px] leading-relaxed text-[color:var(--color-ash)] md:text-[17px]">
                {km ? km.note : ply === 0 ? "Scroll to play the game. His moves are the black pieces." : speakMove(current!)}
              </p>
              {/* timeline */}
              <ol className="mt-5 hidden grid-cols-[repeat(36,minmax(0,1fr))] gap-[2px] md:grid" aria-label="Moves">
                {game.plies.map((p) => (
                  <li key={p.ply}>
                    <button
                      type="button"
                      onClick={() => jump(p.ply)}
                      aria-label={`Go to ${p.label}`}
                      className={`block h-5 w-full ${p.ply <= ply ? (p.keyMoment ? "bg-[color:var(--color-accent-bright)]" : "bg-[color:var(--ivory)]") : p.keyMoment ? "bg-[color:var(--accent)]/60" : "bg-[color:var(--ivory)]/15"} ${p.ply === ply ? "outline outline-1 outline-offset-2 outline-[color:var(--brass)]" : ""}`}
                    />
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* board column */}
          <div className="order-1 flex min-h-0 items-start justify-center gap-3 md:order-2">
            <Tray pieces={byWhite} label="Taken by White" />
            <div className="relative w-[min(100%,46svh)] md:w-[min(48vw,calc(100svh-var(--nav-h)-9rem))]">
              <Board
                pieces={tracked.frames[ply]}
                orientation="b"
                lastMove={current ? { from: current.from, to: current.to } : null}
                arrows={km?.arrows ?? []}
                effect={km?.effect ?? null}
                stamp={km?.annotation ? { square: current!.to, text: km.annotation } : null}
                tipKing={mate ? whiteKing?.id : null}
                label={`Board after ${current ? current.label : "the start"}. ${current ? speakMove(current) : ""}`}
              />
              {mate && (
                <p className="hunt-mate display pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-[clamp(2.4rem,7vw,6.5rem)] italic text-[color:var(--ivory)] [text-shadow:0_2px_30px_rgba(15,14,12,.9)]">
                  Checkmate
                </p>
              )}
            </div>
            <Tray pieces={byBlack} label="Taken by Black" bottom />
          </div>
        </div>
      </div>
      <style>{`
        .hunt-swap{animation:huntIn .7s cubic-bezier(.16,1,.3,1) both}
        @keyframes huntIn{from{opacity:0;transform:translateY(.35em);clip-path:inset(0 0 100% 0)}to{opacity:1;transform:none;clip-path:inset(0 0 -20% 0)}}
        .hunt-mate{animation:huntMate 1.2s cubic-bezier(.16,1,.3,1) .6s both}
        @keyframes huntMate{from{opacity:0;letter-spacing:.2em}to{opacity:1;letter-spacing:-.03em}}
        .tray-in{animation:trayIn .6s cubic-bezier(.34,1.5,.5,1) both}
        @keyframes trayIn{from{opacity:0;transform:translateX(-60%) scale(.6)}}
      `}</style>
    </section>
  );
}

function Tray({ pieces, label, bottom = false }: { pieces: { id: string; type: import("chess.js").PieceSymbol; color: "w" | "b" }[]; label: string; bottom?: boolean }) {
  return (
    <div className={`hidden w-7 flex-col gap-1 self-stretch md:flex ${bottom ? "justify-end" : "justify-start"}`} aria-label={label}>
      {pieces.map((p) => (
        <span key={p.id} className="tray-in block h-7 w-7">
          <PieceSvg type={p.type} color={p.color} />
        </span>
      ))}
    </div>
  );
}

/** Reduced motion: no pinning, no scrubbing. The five moments as diagrams. */
function StaticKingHunt() {
  const game = getGame("kingHunt");
  const tracked = trackGame(game);
  const moments = game.plies.filter((p) => p.keyMoment);
  return (
    <section id={sectionIds.board} data-surface="dark" aria-labelledby="hunt-title" className="sq-dark on-ink frame py-28">
      <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[color:var(--color-line-inv)] pb-3">
        <h2 id="hunt-title" className="mono text-[color:var(--brass)]">02 // The king hunt</h2>
        <SiteLink to="chesscom" className="mono draw-line text-[color:var(--brass)]">View on Chess.com {"->"}</SiteLink>
      </div>
      <ol className="mt-10 grid gap-12 md:grid-cols-2 xl:grid-cols-3">
        {moments.map((p) => (
          <li key={p.ply}>
            <Board pieces={tracked.frames[p.ply]} orientation="b" lastMove={{ from: p.from, to: p.to }} arrows={p.keyMoment!.arrows} label={`Position after ${p.label}`} />
            <p className="display mt-4 text-5xl">
              {p.label}
              <span className="text-[color:var(--color-accent-bright)]">{p.keyMoment!.annotation}</span>
            </p>
            <p className="mt-2 text-[color:var(--color-ash)]">{p.keyMoment!.note}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
