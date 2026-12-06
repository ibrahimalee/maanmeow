"use client";
import { useLayoutEffect, useMemo, useRef } from "react";
import { games, scrollScript, signatureGameId } from "@/content";
import { getGame, scoresheetRows, type Ply } from "@/lib/chess/game";
import { usePly } from "@/lib/plyStore";
import { getLenis } from "@/lib/scroll";
import { ChessClock } from "./ChessClock";

/**
 * Desktop scoresheet: Game A written down the right margin. The move just
 * played is set in oxblood; moves not yet reached are faint pencil. Clicking a
 * move scrolls to the point on the page where it is played.
 * Decorative for assistive tech (the Board section carries the accessible game).
 */
export function ScoresheetRail() {
  const game = useMemo(() => getGame(signatureGameId), []);
  const rows = useMemo(() => scoresheetRows(game), [game]);
  const { ply, mode, phase } = usePly();
  const listRef = useRef<HTMLOListElement>(null);
  const viewRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const list = listRef.current;
    const view = viewRef.current;
    if (!list || !view) return;
    const row = list.querySelector<HTMLElement>(`[data-row="${Math.max(1, Math.ceil(ply / 2))}"]`);
    if (!row) return;
    const target = row.offsetTop - view.clientHeight * 0.38;
    const max = list.scrollHeight - view.clientHeight;
    list.style.transform = `translate3d(0, ${-Math.max(0, Math.min(max, target))}px, 0)`;
  }, [ply]);

  const jumpTo = (p: Ply) => {
    const s = scrollScript.find((x) => x.phase !== "ANALYSIS" && p.ply > x.from && p.ply <= x.to);
    const el = s && document.getElementById(s.id);
    if (!s || !el) return;
    const r = el.getBoundingClientRect();
    const top = window.scrollY + r.top;
    const progress = (p.ply - s.from) / Math.max(1, s.to - s.from);
    const y = top + progress * el.offsetHeight - window.innerHeight * 0.55;
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(y, { duration: 1.4 });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  const cell = (p?: Ply) => {
    if (!p) return <span />;
    const state = p.ply === ply ? "now" : p.ply < ply ? "played" : "ahead";
    const a = p.keyMoment?.annotation ?? "";
    return (
      <button
        type="button"
        tabIndex={-1}
        onClick={() => jumpTo(p)}
        data-state={state}
        className="rail-move text-left"
      >
        {p.san}
        {a && <span className="rail-ann">{a}</span>}
      </button>
    );
  };

  const white = games[signatureGameId].side === "b" ? game.headers.White : game.headers.Black;

  return (
    <aside
      aria-hidden="true"
      className="chrome-mid fixed bottom-0 right-0 top-0 z-40 hidden w-[var(--rail)] flex-col border-l pt-[calc(var(--nav-h)+12px)] min-[1100px]:flex"
    >
      <div className="px-4 pb-3">
        <p className="mono opacity-60">Scoresheet</p>
        <dl className="mono-plain mt-3 grid grid-cols-[1.2em_1fr] gap-y-1 text-[10.5px] opacity-70">
          <dt>W</dt>
          <dd className="truncate">{white}</dd>
          <dt>B</dt>
          <dd className="truncate">{game.headers.Black}</dd>
        </dl>
        <p className="mono mt-3 flex items-center gap-2 text-[10px]">
          <span className="sq-bullet" style={{ color: "var(--brass)" }} />
          <span key={mode + phase} className="rail-phase">
            {mode === "analysis" ? "Analysis" : phase}
          </span>
        </p>
      </div>
      <div ref={viewRef} className="relative min-h-0 flex-1 overflow-hidden border-t border-[color:var(--chrome-line)]">
        <ol ref={listRef} className="rail-list px-4 py-3">
          {rows.map((r) => (
            <li key={r.n} data-row={r.n} className="rail-row mono-plain">
              <span className="opacity-40">{r.n}.</span>
              {cell(r.white)}
              {cell(r.black)}
            </li>
          ))}
          <li className="rail-row mono-plain">
            <span />
            <span className="col-span-2 opacity-40" data-state={ply >= game.plies.length ? "played" : "ahead"}>
              {game.result}
            </span>
          </li>
        </ol>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[color:var(--chrome-bg)] to-transparent" />
      </div>
      <div className="border-t border-[color:var(--chrome-line)] px-4 pb-5 pt-4">
        <ChessClock />
      </div>
      <style>{`
        .rail-list{transition:transform .9s var(--ease-expo);will-change:transform}
        .rail-row{display:grid;grid-template-columns:2.6em 1fr 1fr;align-items:baseline;font-size:11.5px;line-height:2rem;border-bottom:1px solid var(--chrome-line)}
        .rail-move{position:relative;padding:0 3px;margin-left:-3px;width:max-content;transition:color .4s, background-color .4s, opacity .4s}
        .rail-move[data-state="ahead"]{opacity:.28}
        .rail-move[data-state="now"]{background:var(--accent);color:var(--ivory)}
        .rail-move:hover{opacity:1}
        .rail-ann{color:var(--accent);margin-left:1px}
        .rail-move[data-state="now"] .rail-ann{color:var(--ivory)}
        html[data-mid="dark"] .rail-ann{color:var(--color-accent-bright)}
        .rail-phase{animation:railIn .6s var(--ease-expo)}
        @keyframes railIn{from{opacity:0;transform:translateY(60%)}to{opacity:1;transform:none}}
      `}</style>
    </aside>
  );
}
