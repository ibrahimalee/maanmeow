"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { games, type GameId } from "@/content";
import { getGame, scoresheetRows } from "@/lib/chess/game";
import { trackGame } from "@/lib/chess/tracked";
import { speakMove } from "@/lib/chess/speech";
import { getLenis } from "@/lib/scroll";
import { Board } from "./Board";
import { SiteLink } from "@/components/ui/SiteLink";

/** Full-game modal: board + scoresheet, play/pause, arrow keys, key-moment timeline. */
export function GamePlayer({ gameId, startPly = 0, onClose }: { gameId: GameId; startPly?: number; onClose: () => void }) {
  const game = useMemo(() => getGame(gameId), [gameId]);
  const tracked = useMemo(() => trackGame(game), [game]);
  const rows = useMemo(() => scoresheetRows(game), [game]);
  const [ply, setPly] = useState(startPly);
  const [playing, setPlaying] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const n = game.plies.length;

  const step = useCallback((d: number) => setPly((p) => Math.max(0, Math.min(n, p + d))), [n]);

  useEffect(() => {
    const dl = dialog.current!;
    dl.showModal();
    getLenis()?.stop();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") (e.preventDefault(), step(1));
      if (e.key === "ArrowLeft") (e.preventDefault(), step(-1));
      if (e.key === "Home") setPly(0);
      if (e.key === "End") setPly(n);
      if (e.key === " " && (e.target as HTMLElement).tagName !== "BUTTON") (e.preventDefault(), setPlaying((p) => !p));
    };
    dl.addEventListener("keydown", onKey);
    return () => {
      dl.removeEventListener("keydown", onKey);
      getLenis()?.start();
    };
  }, [step, n]);

  useEffect(() => {
    if (!playing) return;
    if (ply >= n) {
      setPlaying(false);
      return;
    }
    const t = setTimeout(() => step(1), game.plies[ply]?.keyMoment ? 1700 : 900);
    return () => clearTimeout(t);
  }, [playing, ply, n, step, game]);

  const current = game.plies[ply - 1];
  const km = current?.keyMoment;
  const entry = games[gameId];
  const whiteKing = tracked.frames[ply].find((p) => p.type === "k" && p.color === (entry.side === "b" ? "w" : "b"));

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && dialog.current?.close()}
      className="gp m-0 h-[100dvh] max-h-none w-screen max-w-none border-0 bg-transparent p-0 outline-none backdrop:bg-[#0F0E0C]/80"
      aria-label={`${game.headers.White} vs ${game.headers.Black}, full game`}
    >
      <div className="sq-dark on-ink mx-auto flex h-full max-w-[1200px] flex-col overflow-y-auto p-5 md:my-[4vh] md:h-[92vh] md:p-8">
        <div className="flex items-baseline justify-between gap-4 border-b border-[color:var(--color-line-inv)] pb-3">
          <p className="mono text-[color:var(--color-ash)]">
            {game.headers.White} vs {game.headers.Black} // {game.result} // <span className="text-[color:var(--brass)]">{entry.title}</span>
          </p>
          <button type="button" onClick={() => dialog.current?.close()} className="mono roll-host shrink-0 py-2">
            Close [esc]
          </button>
        </div>

        <div className="mt-6 grid flex-1 gap-8 md:grid-cols-[minmax(0,1fr)_300px]">
          <div className="mx-auto w-full max-w-[min(100%,68vh)]">
            <Board
              pieces={tracked.frames[ply]}
              orientation={entry.side}
              lastMove={current ? { from: current.from, to: current.to } : null}
              arrows={km?.arrows ?? []}
              stamp={km?.annotation ? { square: current!.to, text: km.annotation } : null}
              tipKing={current?.isMate ? whiteKing?.id : null}
              label={current ? speakMove(current) : "Start position"}
            />
            {/* timeline */}
            <div className="mt-4 grid gap-[2px]" style={{ gridTemplateColumns: `repeat(${n}, minmax(0,1fr))` }}>
              {game.plies.map((p) => (
                <button
                  key={p.ply}
                  type="button"
                  aria-label={`Go to ${p.label}`}
                  onClick={() => setPly(p.ply)}
                  className={`h-4 ${p.ply <= ply ? (p.keyMoment ? "bg-[color:var(--color-accent-bright)]" : "bg-[color:var(--ivory)]") : p.keyMoment ? "bg-[color:var(--accent)]/70" : "bg-[color:var(--ivory)]/15"}`}
                />
              ))}
            </div>
            <div className="mono mt-4 flex items-center justify-between">
              <div className="flex gap-1">
                {[
                  ["|<", () => setPly(0), "First move"],
                  ["<", () => step(-1), "Previous move"],
                  [playing ? "Pause" : "Play", () => setPlaying((p) => !p), playing ? "Pause" : "Play"],
                  [">", () => step(1), "Next move"],
                  [">|", () => setPly(n), "Last move"],
                ].map(([t, f, l]) => (
                  <button key={l as string} type="button" aria-label={l as string} onClick={f as () => void} className="min-w-11 border border-[color:var(--color-line-inv)] px-3 py-2 hover:bg-[color:var(--ivory)] hover:text-[color:var(--ink)]">
                    {t as string}
                  </button>
                ))}
              </div>
              <span className="hidden text-[color:var(--color-ash)] md:inline">Arrow keys to step</span>
            </div>
          </div>

          <div className="flex min-h-0 flex-col">
            <div className="min-h-[7rem]" aria-live="polite">
              <p className="display text-5xl">
                {current ? current.label : "Start"}
                {km?.annotation && <span className="text-[color:var(--color-accent-bright)]">{km.annotation}</span>}
              </p>
              <p className="mt-2 text-[15px] text-[color:var(--color-ash)]">{km ? km.note : current ? speakMove(current) : "Press play, or use the arrow keys."}</p>
            </div>
            <ol className="mono-plain mt-4 max-h-[40vh] overflow-y-auto border-t border-[color:var(--color-line-inv)] text-[13px] md:max-h-none md:flex-1">
              {rows.map((r) => (
                <li key={r.n} className="grid grid-cols-[2.6em_1fr_1fr] border-b border-[color:var(--color-line-inv)] py-1">
                  <span className="opacity-40">{r.n}.</span>
                  {[r.white, r.black].map((p, i) =>
                    p ? (
                      <button key={i} type="button" onClick={() => setPly(p.ply)} className={`w-max px-1 text-left ${p.ply === ply ? "bg-[color:var(--accent)]" : ""} ${p.keyMoment ? "text-[color:var(--color-accent-bright)]" : ""} ${p.ply === ply ? "!text-[color:var(--ivory)]" : ""}`}>
                        {p.san}
                        {p.keyMoment?.annotation}
                      </button>
                    ) : (
                      <span key={i} />
                    ),
                  )}
                </li>
              ))}
            </ol>
            <SiteLink to="chesscom" className="mono draw-line mt-4 w-max text-[color:var(--brass)]">
              View on Chess.com {"->"}
            </SiteLink>
          </div>
        </div>
      </div>
    </dialog>
  );
}
