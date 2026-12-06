"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Chess, type Move } from "chess.js";
import { nav, puzzles, sectionIds, type Puzzle } from "@/content";
import { getGame } from "@/lib/chess/game";
import { applyTracked, trackGame, type TrackedPiece } from "@/lib/chess/tracked";
import { Board } from "@/components/board/Board";
import { useMoveInput } from "@/components/board/useMoveInput";
import { Coordinates } from "@/components/ui/Coordinates";
import { ScrollLink } from "@/components/ui/ScrollLink";
import { SplitReveal } from "@/components/ui/Reveal";

/** Does `fen` (side to move) have a forced mate in one move? */
const mateInOne = (fen: string) =>
  new Chess(fen).moves().some((m) => {
    const c = new Chess(fen);
    c.move(m);
    return c.isCheckmate();
  });

/** 07. YOUR TURN — three puzzles from his own games. */
export function Puzzles() {
  const [idx, setIdx] = useState(0);
  return (
    <section id={sectionIds.puzzles} data-surface="light" aria-labelledby="puzzles-title" className="sq-light relative pb-28 pt-[calc(var(--nav-h)+4rem)] md:pb-36">
      <Coordinates />
      <div className="frame board-grid items-end gap-y-6">
        <p className="mono col-span-8 text-[color:var(--accent)] md:col-span-2">07 // Your turn</p>
        <SplitReveal id="puzzles-title" className="display col-span-8 text-[clamp(3rem,8vw,8.5rem)] md:col-span-6">
          Find the <em>move.</em>
        </SplitReveal>
      </div>
      <div className="frame mt-12 md:mt-16">
        <div role="tablist" aria-label="Puzzles" className="mono flex flex-wrap gap-2">
          {puzzles.map((p, i) => (
            <button
              key={p.id}
              role="tab"
              aria-selected={i === idx}
              onClick={() => setIdx(i)}
              className={`border px-4 py-3 ${i === idx ? "border-[color:var(--ink)] bg-[color:var(--ink)] text-[color:var(--ivory)]" : "border-[color:var(--line)] text-[color:var(--graphite)] hover:text-[color:var(--ink)]"}`}
            >
              {p.level} // {p.title}
            </button>
          ))}
        </div>
        <PuzzleBoard key={puzzles[idx].id} puzzle={puzzles[idx]} />
      </div>
    </section>
  );
}

function PuzzleBoard({ puzzle }: { puzzle: Puzzle }) {
  const game = useMemo(() => getGame(puzzle.gameId), [puzzle.gameId]);
  const startFen = game.fens[puzzle.afterPly];
  const startPieces = useMemo(() => trackGame(game).frames[puzzle.afterPly], [game, puzzle.afterPly]);
  const solver = new Chess(startFen).turn();

  const chess = useRef(new Chess(startFen));
  const [fen, setFen] = useState(startFen);
  const [pieces, setPieces] = useState<TrackedPiece[]>(startPieces);
  const [step, setStep] = useState(0); // index into solver moves played
  const [status, setStatus] = useState<"play" | "wait" | "solved">("play");
  const [misses, setMisses] = useState(0);
  const [last, setLast] = useState<{ from: string; to: string } | null>(null);
  const [said, setSaid] = useState("");
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const push = (m: Move) => {
    setPieces((p) => applyTracked(p, m));
    setFen(chess.current.fen());
    setLast({ from: m.from, to: m.to });
  };
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));

  const finish = useCallback(() => {
    setStatus("solved");
    setSaid("Solved. This is how we train in lessons.");
  }, []);

  const autoPlay = useCallback(
    (sans: string[], done: () => void) => {
      let t = 650;
      for (const san of sans) {
        later(() => push(chess.current.move(san)), t);
        t += 900;
      }
      later(done, t - 400);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const attempt = useCallback(
    (m: Move) => {
      const expected = puzzle.solution[step * 2];
      const c = new Chess(chess.current.fen());
      c.move(m.san);
      let ok = m.san === expected;
      if (!ok && puzzle.acceptAnyMate) {
        const movesLeft = Math.ceil((puzzle.solution.length - step * 2) / 2);
        if (movesLeft === 1) ok = c.isCheckmate();
        else ok = !c.isGameOver() && c.moves().every((r) => {
          const c2 = new Chess(c.fen());
          c2.move(r);
          return mateInOne(c2.fen());
        });
      }
      if (!ok) {
        setMisses((x) => x + 1);
        setSaid("Not that one.");
        return false;
      }
      push(chess.current.move(m.san));
      setSaid(`Good: ${m.san}.`);
      if (chess.current.isCheckmate()) {
        finish();
        return true;
      }
      const reply = puzzle.solution[step * 2 + 1];
      if (reply !== undefined && m.san === expected) {
        setStatus("wait");
        autoPlay([reply], () => {
          setStep((s) => s + 1);
          setStatus("play");
        });
      } else if (!chess.current.isGameOver() && puzzle.acceptAnyMate && step * 2 + 1 < puzzle.solution.length) {
        // an alternative mating line: answer with any reply, then the solver mates
        setStatus("wait");
        autoPlay([chess.current.moves()[0]], () => {
          setStep((s) => s + 1);
          setStatus("play");
        });
      } else if (puzzle.continuation) {
        setStatus("wait");
        setSaid(`${m.san}!! That is the move he played. Watch what follows.`);
        autoPlay(puzzle.continuation, finish);
      } else finish();
      return true;
    },
    [puzzle, step, autoPlay, finish],
  );

  const input = useMoveInput(fen, attempt, status === "play");

  const showSolution = () => {
    timers.current.forEach(clearTimeout);
    chess.current = new Chess(startFen);
    setPieces(startPieces);
    setFen(startFen);
    setLast(null);
    setStatus("wait");
    autoPlay([...puzzle.solution, ...(puzzle.continuation ?? [])], () => {
      setStatus("solved");
      setSaid("Here is the line he played.");
    });
  };
  const reset = () => {
    timers.current.forEach(clearTimeout);
    chess.current = new Chess(startFen);
    setPieces(startPieces);
    setFen(startFen);
    setStep(0);
    setStatus("play");
    setMisses(0);
    setLast(null);
    setSaid("");
  };

  const hint = misses === 0 ? null : puzzle.hints[Math.min(misses, puzzle.hints.length) - 1];
  const mated = chess.current.isCheckmate();
  const loser = mated ? pieces.find((p) => p.type === "k" && p.color === chess.current.turn()) : null;

  return (
    <div className="mt-8 grid gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] md:gap-16">
      <div className="w-full max-w-[640px]">
        <Board
          pieces={pieces}
          orientation={solver}
          lastMove={last}
          selected={input.selected}
          targets={input.targets}
          onSquare={input.onSquare}
          onDrop={input.onDrop}
          draggable={input.canDrag}
          shake={input.wrong}
          ripple={status === "solved" && last ? { square: last.to, n: 1 } : null}
          tipKing={loser?.id ?? null}
          label={`${puzzle.title}. ${puzzle.prompt} Use arrow keys to move between squares and Enter to select.`}
        />
      </div>
      <div className="flex flex-col">
        <p className="mono text-[color:var(--graphite)]">
          From {game.headers.White} vs {game.headers.Black} // after {game.plies[puzzle.afterPly - 1].label}
        </p>
        <p className="display mt-4 text-[clamp(2.4rem,4.4vw,4.4rem)] leading-[0.95]">{puzzle.prompt}</p>
        <p className="mono mt-6 min-h-[3em] text-[color:var(--accent)]" aria-live="polite">
          {said}
          {hint && status === "play" && <span className="block text-[color:var(--ink)]">Hint: {hint}</span>}
        </p>
        {status === "solved" ? (
          <div className="solved mt-4">
            <p className="display text-4xl italic">This is how we train in lessons.</p>
            <div className="mt-6 flex flex-wrap items-center gap-6">
              <ScrollLink target={nav.cta.target} className="btn-accent">
                <span className="btn-sq" aria-hidden="true" />
                {nav.cta.label}
              </ScrollLink>
              <button type="button" onClick={reset} className="mono draw-line">
                Try again
              </button>
            </div>
          </div>
        ) : (
          <div className="mono mt-auto flex gap-6 pt-6">
            <button type="button" onClick={showSolution} className="draw-line text-[color:var(--graphite)]">
              Show solution
            </button>
            <button type="button" onClick={reset} className="draw-line text-[color:var(--graphite)]">
              Reset
            </button>
          </div>
        )}
        <p className="mono mt-8 text-[10px] text-[color:var(--graphite)]/70">Drag, tap or use the keyboard to move.</p>
      </div>
      <style>{`.solved{animation:huntIn .8s cubic-bezier(.16,1,.3,1) both}@keyframes huntIn{from{opacity:0;transform:translateY(.4em)}}`}</style>
    </div>
  );
}
