"use client";
import { useCallback, useMemo, useRef, useState } from "react";
import type { Move } from "chess.js";
import { brilliantMoves, games, sectionIds, type GameId } from "@/content";
import { getGame, type Ply } from "@/lib/chess/game";
import { applyTracked, trackGame } from "@/lib/chess/tracked";
import { Board } from "@/components/board/Board";
import { GamePlayer } from "@/components/board/GamePlayer";
import { useMoveInput } from "@/components/board/useMoveInput";
import { Coordinates } from "@/components/ui/Coordinates";
import { SplitReveal } from "@/components/ui/Reveal";

/** 04. Moves worth a double exclamation — a draggable strip of his brilliant moments. */
export function Brilliant() {
  const strip = useRef<HTMLOListElement>(null);
  const [modal, setModal] = useState<{ gameId: GameId; ply: number } | null>(null);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);

  const items = useMemo(
    () =>
      brilliantMoves.map((b) => {
        const g = getGame(b.gameId);
        return { ...b, game: g, ply: g.plies[b.ply - 1] };
      }),
    [],
  );

  // Mouse drag-to-scroll with momentum from the native scroller and CSS snap
  const onDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || (e.target as HTMLElement).closest("button, a, [data-square]")) return;
    drag.current = { x: e.clientX, left: strip.current!.scrollLeft, moved: false };
    strip.current!.style.scrollSnapType = "none";
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 4) d.moved = true;
    strip.current!.scrollLeft = d.left - dx;
  };
  const onUp = () => {
    if (!drag.current) return;
    drag.current = null;
    const el = strip.current!;
    const w = (el.firstElementChild as HTMLElement).offsetWidth + 24;
    el.scrollTo({ left: Math.round(el.scrollLeft / w) * w, behavior: "smooth" });
    setTimeout(() => (el.style.scrollSnapType = ""), 500);
  };
  const by = (d: number) => {
    const el = strip.current!;
    const w = (el.firstElementChild as HTMLElement).offsetWidth + 24;
    el.scrollBy({ left: d * w, behavior: "smooth" });
  };

  return (
    <section id={sectionIds.brilliant} data-surface="light" aria-labelledby="brilliant-title" className="sq-light relative overflow-hidden pb-28 pt-[calc(var(--nav-h)+4rem)] md:pb-36">
      <Coordinates />
      <div className="frame board-grid items-end gap-y-6">
        <p className="mono col-span-8 text-[color:var(--accent)] md:col-span-2">04 // His games</p>
        <SplitReveal id="brilliant-title" className="display col-span-8 text-[clamp(3rem,7.6vw,8rem)] md:col-span-6">
          Moves worth a double <em>exclamation.</em>
        </SplitReveal>
        <p className="col-span-8 max-w-[46ch] text-[color:var(--graphite)] md:col-span-4 md:col-start-3">
          Five moments from two of his games. Hover or tap a board to see the move played, or switch on <em>Can you find it?</em> and play it yourself.
        </p>
        <div className="mono col-span-8 flex gap-2 md:col-span-2 md:col-start-7 md:justify-end">
          <button type="button" onClick={() => by(-1)} className="border border-[color:var(--line)] px-4 py-3 hover:bg-[color:var(--ink)] hover:text-[color:var(--ivory)]" aria-label="Previous">
            {"<-"}
          </button>
          <button type="button" onClick={() => by(1)} className="border border-[color:var(--line)] px-4 py-3 hover:bg-[color:var(--ink)] hover:text-[color:var(--ivory)]" aria-label="Next">
            {"->"}
          </button>
        </div>
      </div>

      <ol
        ref={strip}
        className="strip mt-12 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-6 pl-[var(--gutter)] pr-[calc(var(--gutter)+var(--rail))] md:mt-16"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerLeave={onUp}
        aria-label="Brilliant moves"
      >
        {items.map((it, i) => (
          <MovePanel key={`${it.gameId}${it.ply.ply}`} index={i + 1} gameId={it.gameId} ply={it.ply} onWatch={() => setModal({ gameId: it.gameId, ply: it.ply.ply })} />
        ))}
      </ol>

      {modal && <GamePlayer gameId={modal.gameId} startPly={modal.ply - 1} onClose={() => setModal(null)} />}
      <style>{`
        .strip{scrollbar-width:none;scroll-padding-left:var(--gutter);cursor:grab}
        .strip::-webkit-scrollbar{display:none}
        .strip:active{cursor:grabbing}
      `}</style>
    </section>
  );
}

function MovePanel({ index, gameId, ply, onWatch }: { index: number; gameId: GameId; ply: Ply; onWatch: () => void }) {
  const entry = games[gameId];
  const game = getGame(gameId);
  const tracked = trackGame(game);
  const before = tracked.frames[ply.ply - 1];
  const after = tracked.frames[ply.ply];
  const km = ply.keyMoment!;

  const [shown, setShown] = useState(false); // move played on the board
  const [quiz, setQuiz] = useState(false);
  const [solved, setSolved] = useState(false);
  const [tries, setTries] = useState(0);
  const [pieces, setPieces] = useState(before);

  const attempt = useCallback(
    (m: Move) => {
      if (m.san === ply.san) {
        setPieces(applyTracked(before, m));
        setSolved(true);
        setShown(true);
        return true;
      }
      setTries((t) => t + 1);
      return false;
    },
    [ply.san, before],
  );
  const input = useMoveInput(ply.fenBefore, attempt, quiz && !solved);

  const play = (on: boolean) => {
    if (quiz) return;
    setShown(on);
    setPieces(on ? after : before);
  };
  const toggleQuiz = () => {
    const q = !quiz;
    setQuiz(q);
    setSolved(false);
    setTries(0);
    setShown(false);
    setPieces(before);
  };

  const reveal = shown && (!quiz || solved);
  const side = ply.color === "w" ? "White" : "Black";

  return (
    <li className="panel w-[min(84vw,440px)] shrink-0 snap-start border-t border-[color:var(--ink)] pt-4 md:w-[min(34vw,480px)]">
      <div className="mono flex justify-between text-[color:var(--graphite)]">
        <span>
          {String(index).padStart(2, "0")} // vs {entry.opponent}
        </span>
        <span>{entry.result}</span>
      </div>

      <div
        className="mt-4"
        onMouseEnter={() => play(true)}
        onMouseLeave={() => play(false)}
        onClick={() => !quiz && play(!shown)}
      >
        <Board
          pieces={pieces}
          orientation={entry.side}
          lastMove={reveal ? { from: ply.from, to: ply.to } : null}
          arrows={reveal ? [[ply.from, ply.to]] : []}
          stamp={reveal && km.annotation ? { square: ply.to, text: km.annotation } : null}
          selected={quiz ? input.selected : null}
          targets={quiz ? input.targets : []}
          onSquare={quiz && !solved ? input.onSquare : undefined}
          onDrop={quiz && !solved ? input.onDrop : undefined}
          draggable={input.canDrag}
          shake={input.wrong}
          ripple={solved ? { square: ply.to, n: 1 } : null}
          label={quiz ? `Puzzle. ${side} to move. Find the move he played.` : `Position before ${ply.label}`}
        />
      </div>

      <div className="mt-5 flex items-start justify-between gap-4">
        <p className="display text-[clamp(3rem,5vw,4.6rem)] leading-[0.9]">
          {quiz && !solved ? (
            <span className="text-[color:var(--graphite)]">
              {ply.moveNumber}
              {ply.color === "w" ? "." : "..."}
              <em>?</em>
            </span>
          ) : (
            <>
              {ply.label}
              <span className="text-[color:var(--accent)]">{km.annotation}</span>
            </>
          )}
        </p>
        <button type="button" onClick={toggleQuiz} aria-pressed={quiz} className="mono mt-2 flex shrink-0 items-center gap-2">
          <span className={`inline-block h-3 w-3 border border-current ${quiz ? "bg-[color:var(--accent)]" : ""}`} />
          Can you find it?
        </button>
      </div>

      <p className="mt-3 min-h-[4.5em] text-[16px] leading-relaxed text-[color:var(--graphite)]">
        {quiz && !solved
          ? tries === 0
            ? `${side} to move. Find the move he played.`
            : tries === 1
              ? "Not that one. Look for the move your opponent least wants to see."
              : `Look at ${ply.piece === "n" ? "the knight" : ply.piece === "r" ? "the rook" : ply.piece === "b" ? "the bishop" : "the pieces"} that can reach ${ply.to[0]}-file.`
          : km.note}
      </p>

      <button type="button" onClick={onWatch} className="mono draw-line mt-4 text-[color:var(--accent)]">
        Watch full game {"->"}
      </button>
    </li>
  );
}
