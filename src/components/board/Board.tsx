"use client";
import { useEffect, useLayoutEffect, useMemo, useRef, type KeyboardEvent, type PointerEvent as RPointerEvent } from "react";
import type { Color, Square } from "chess.js";
import { gsap } from "@/lib/gsap";
import { squaresFor, isLightSquare } from "@/lib/chess/game";
import { squareXY, type TrackedPiece } from "@/lib/chess/tracked";
import { PieceSvg, PIECE_NAMES } from "./Pieces";

export type BoardEffect = "pulse-king" | "file-dark" | "file-light";

export type BoardProps = {
  pieces: TrackedPiece[];
  orientation?: Color;
  lastMove?: { from: string; to: string } | null;
  arrows?: [string, string][];
  effect?: BoardEffect | null;
  /** file for file effects, default "h" */
  effectFile?: string;
  /** big annotation stamped on a square, e.g. { square: "h3", text: "!!" } */
  stamp?: { square: string; text: string } | null;
  /** id of a king to tip over */
  tipKing?: string | null;
  /** squares to mark (selection, legal targets) */
  selected?: string | null;
  targets?: string[];
  coords?: boolean;
  /** interactive: squares become buttons */
  onSquare?: (sq: Square) => void;
  /** drag & drop: return true if the move was accepted */
  onDrop?: (from: Square, to: Square) => boolean;
  /** ids of pieces that may be dragged */
  draggable?: (p: TrackedPiece) => boolean;
  /** shake a square (wrong move) */
  shake?: { square: string; n: number } | null;
  /** ripple wave from a square (solved) */
  ripple?: { square: string; n: number } | null;
  label: string;
  className?: string;
  dark?: boolean;
};

const centre = (sq: string, o: Color) => {
  const [x, y] = squareXY(sq, o);
  return [x + 0.5, y + 0.5];
};

export function Board({
  pieces,
  orientation = "w",
  lastMove,
  arrows = [],
  effect,
  effectFile = "h",
  stamp,
  tipKing,
  selected,
  targets = [],
  coords = true,
  onSquare,
  onDrop,
  draggable,
  shake,
  ripple,
  label,
  className = "",
}: BoardProps) {
  const root = useRef<HTMLDivElement>(null);
  const prev = useRef<Map<string, string>>(new Map());
  const squares = useMemo(() => squaresFor(orientation), [orientation]);
  const bySquare = useMemo(() => new Map(pieces.map((p) => [p.square, p])), [pieces]);
  const interactive = !!onSquare;

  // Lift → travel → settle for every piece that changed square
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const moved: HTMLElement[] = [];
    for (const p of pieces) {
      const was = prev.current.get(p.id);
      if (was && was !== p.square) {
        const node = el.querySelector<HTMLElement>(`[data-pid="${p.id}"] .pc-inner`);
        if (node) moved.push(node);
      }
    }
    prev.current = new Map(pieces.map((p) => [p.id, p.square]));
    if (reduce || !moved.length) return;
    gsap.killTweensOf(moved);
    gsap
      .timeline()
      .to(moved, { scale: 1.08, y: "-6%", filter: "drop-shadow(0 10px 8px rgba(0,0,0,.35))", duration: 0.14, ease: "power2.out" })
      .to(moved, { scale: 1, y: "0%", filter: "drop-shadow(0 0 0 rgba(0,0,0,0))", duration: 0.5, ease: "back.out(2.2)" }, 0.34);
  }, [pieces]);

  // Wrong move: small shake
  useEffect(() => {
    if (!shake || !root.current) return;
    const node = root.current.querySelector(`[data-psq="${shake.square}"]`);
    if (node) gsap.fromTo(node, { x: 0 }, { keyframes: { x: [-6, 6, -4, 4, 0] }, duration: 0.4, ease: "power2.out" });
  }, [shake]);

  // Solved: squares ripple out from the final square
  useEffect(() => {
    if (!ripple || !root.current) return;
    const [cx, cy] = squareXY(ripple.square, orientation);
    const cells = Array.from(root.current.querySelectorAll<HTMLElement>(".sq-ripple"));
    gsap.fromTo(
      cells,
      { opacity: 0 },
      {
        keyframes: { opacity: [0, 0.75, 0] },
        duration: 0.9,
        ease: "power2.out",
        delay: (i) => {
          const x = i % 8, y = Math.floor(i / 8);
          return Math.hypot(x - cx, y - cy) * 0.06;
        },
      },
    );
  }, [ripple, orientation]);

  // Drag & drop
  const drag = useRef<{ id: string; from: Square; node: HTMLElement; startX: number; startY: number; moved: boolean } | null>(null);
  const toSquare = (clientX: number, clientY: number): Square | null => {
    const r = root.current!.getBoundingClientRect();
    const x = Math.floor(((clientX - r.left) / r.width) * 8);
    const y = Math.floor(((clientY - r.top) / r.height) * 8);
    if (x < 0 || x > 7 || y < 0 || y > 7) return null;
    return squares[y * 8 + x];
  };
  const onPointerDown = (e: RPointerEvent, p: TrackedPiece) => {
    if (!onDrop || !draggable?.(p)) return;
    const node = e.currentTarget as HTMLElement;
    node.setPointerCapture(e.pointerId);
    drag.current = { id: p.id, from: p.square, node, startX: e.clientX, startY: e.clientY, moved: false };
  };
  const onPointerMove = (e: RPointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.startX, dy = e.clientY - d.startY;
    if (!d.moved && Math.hypot(dx, dy) < 6) return;
    d.moved = true;
    d.node.style.zIndex = "30";
    d.node.style.transition = "none";
    d.node.style.translate = `${dx}px ${dy}px`;
    d.node.querySelector<HTMLElement>(".pc-inner")!.style.scale = "1.12";
  };
  const onPointerUp = (e: RPointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    const reset = () => {
      d.node.style.translate = "";
      d.node.style.zIndex = "";
      d.node.style.transition = "";
      d.node.querySelector<HTMLElement>(".pc-inner")!.style.scale = "";
    };
    if (!d.moved) {
      reset();
      onSquare?.(d.from);
      return;
    }
    const to = toSquare(e.clientX, e.clientY);
    const ok = to && to !== d.from ? onDrop!(d.from, to) : false;
    if (ok) {
      // the new position renders at the target; drop the drag offset without a transition
      d.node.style.translate = "";
      requestAnimationFrame(reset);
    } else {
      d.node.style.transition = "translate .45s cubic-bezier(.34,1.4,.5,1)";
      d.node.style.translate = "0px 0px";
      setTimeout(reset, 460);
    }
  };

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, sq: Square) => {
    const idx = squares.indexOf(sq);
    const step: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -8, ArrowDown: 8 };
    if (step[e.key] === undefined) return;
    e.preventDefault();
    const n = idx + step[e.key];
    if (n < 0 || n > 63) return;
    root.current?.querySelector<HTMLButtonElement>(`[data-square="${squares[n]}"]`)?.focus();
  };

  const kingSq = pieces.find((p) => p.type === "k" && p.color === "w")?.square;
  const pulse =
    effect === "pulse-king" && kingSq
      ? squares.filter((s) => Math.abs(s.charCodeAt(0) - kingSq.charCodeAt(0)) <= 1 && Math.abs(+s[1] - +kingSq[1]) <= 1)
      : [];

  return (
    <div
      ref={root}
      className={`board relative aspect-square w-full select-none touch-none ${className}`}
      role={interactive ? "grid" : "img"}
      aria-label={label}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      {/* squares */}
      <div className="absolute inset-0 grid grid-cols-8 grid-rows-8" role={interactive ? "rowgroup" : undefined}>
        {squares.map((sq, i) => {
          const light = isLightSquare(sq);
          const p = bySquare.get(sq);
          const isLast = lastMove && (lastMove.from === sq || lastMove.to === sq);
          const col = i % 8, row = Math.floor(i / 8);
          const content = (
            <>
              {isLast && <span className="absolute inset-0 bg-[color:var(--accent)] opacity-[0.28]" />}
              {selected === sq && <span className="absolute inset-0 bg-[color:var(--brass)] opacity-50" />}
              {targets.includes(sq) && (
                <span className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 ${p ? "h-full w-full border-[3px] border-[color:var(--accent)] opacity-70" : "h-[22%] w-[22%] bg-[color:var(--accent)] opacity-70"}`} />
              )}
              {pulse.includes(sq) && <span className="sq-pulse absolute inset-0 bg-[color:var(--accent)]" />}
              <span className="sq-ripple absolute inset-0 bg-[color:var(--brass)] opacity-0" />
              {coords && col === 0 && (
                <span className={`mono absolute left-[4%] top-[3%] text-[clamp(7px,1.3cqw,11px)] normal-case leading-none ${light ? "text-[#8b7350]" : "text-[color:var(--brass)]"}`}>
                  {sq[1]}
                </span>
              )}
              {coords && row === 7 && (
                <span className={`mono absolute bottom-[3%] right-[5%] text-[clamp(7px,1.3cqw,11px)] normal-case leading-none ${light ? "text-[#8b7350]" : "text-[color:var(--brass)]"}`}>
                  {sq[0]}
                </span>
              )}
            </>
          );
          const cls = `relative ${light ? "bg-[#E9E3D6]" : "bg-[#2E2A25]"}`;
          return interactive ? (
            <button
              key={sq}
              type="button"
              data-square={sq}
              className={cls}
              aria-label={`${sq}${p ? `, ${p.color === "w" ? "white" : "black"} ${PIECE_NAMES[p.type]}` : ""}${selected === sq ? ", selected" : ""}`}
              onClick={() => onSquare?.(sq)}
              onKeyDown={(e) => onKey(e, sq)}
              tabIndex={sq === (selected ?? squares[0]) ? 0 : -1}
            >
              {content}
            </button>
          ) : (
            <span key={sq} data-square={sq} className={cls}>
              {content}
            </span>
          );
        })}
      </div>

      {/* file effects */}
      {(effect === "file-dark" || effect === "file-light") && (
        <div className="pointer-events-none absolute inset-0 grid grid-cols-8">
          {Array.from({ length: 8 }, (_, c) => {
            const file = orientation === "w" ? String.fromCharCode(97 + c) : String.fromCharCode(104 - c);
            const on = file === effectFile;
            if (effect === "file-dark")
              return <span key={c} className={`fx-fade ${on ? "" : "bg-[#0F0E0C]/60"}`} />;
            return (
              <span key={c} className="relative">
                {on && <span className="fx-file absolute inset-0 origin-top bg-[color:var(--accent)] opacity-40" style={{ transformOrigin: orientation === "w" ? "top" : "bottom" }} />}
              </span>
            );
          })}
        </div>
      )}

      {/* pieces */}
      {pieces.map((p) => {
        const [x, y] = squareXY(p.square, orientation);
        const canDrag = !!onDrop && !!draggable?.(p);
        return (
          <div
            key={p.id}
            data-pid={p.id}
            data-psq={p.square}
            className={`pc absolute left-0 top-0 h-[12.5%] w-[12.5%] ${canDrag ? "cursor-grab" : "pointer-events-none"}`}
            style={{ transform: `translate(${x * 100}%, ${y * 100}%)` }}
            onPointerDown={(e) => onPointerDown(e, p)}
          >
            <div
              className="pc-inner h-full w-full p-[7%]"
              style={tipKing === p.id ? { transform: "rotate(84deg) translate(18%, 10%)", transition: "transform 1.1s cubic-bezier(.5,1.6,.5,1) .25s" } : undefined}
            >
              <PieceSvg type={p.type} color={p.color} />
            </div>
          </div>
        );
      })}

      {/* analysis arrows */}
      {arrows.length > 0 && (
        <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 8 8" aria-hidden="true">
          <defs>
            <marker id="az-head" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10 z" fill="#7A1F1F" />
            </marker>
          </defs>
          {arrows.map(([a, b], i) => {
            const [x1, y1] = centre(a, orientation);
            const [x2, y2] = centre(b, orientation);
            const len = Math.hypot(x2 - x1, y2 - y1);
            const k = (len - 0.32) / len;
            return (
              <line
                key={`${a}${b}`}
                className="fx-arrow"
                x1={x1}
                y1={y1}
                x2={x1 + (x2 - x1) * k}
                y2={y1 + (y2 - y1) * k}
                stroke="#7A1F1F"
                strokeOpacity={0.88}
                strokeWidth={0.15}
                strokeLinecap="square"
                markerEnd="url(#az-head)"
                pathLength={1}
                style={{ animationDelay: `${i * 0.22}s` }}
              />
            );
          })}
        </svg>
      )}

      {/* annotation stamp */}
      {stamp && (() => {
        const [x, y] = squareXY(stamp.square, orientation);
        return (
          <span
            key={stamp.square + stamp.text}
            className="fx-stamp display pointer-events-none absolute z-20 text-[color:var(--ivory)]"
            style={{ left: `${(x + 0.62) * 12.5}%`, top: `${(y - 0.38) * 12.5}%` }}
          >
            <span className="block bg-[color:var(--accent)] px-[0.18em] pb-[0.06em] text-[clamp(18px,4.2cqw,44px)] italic leading-[1]">{stamp.text}</span>
          </span>
        );
      })()}

      <style>{`
        .board{container-type:inline-size}
        .pc{transition:transform .62s cubic-bezier(.34,1.18,.5,1);will-change:transform}
        .fx-arrow{stroke-dasharray:1;stroke-dashoffset:1;animation:fxDraw .7s cubic-bezier(.16,1,.3,1) forwards}
        @keyframes fxDraw{to{stroke-dashoffset:0}}
        .fx-stamp{animation:fxStamp .7s cubic-bezier(.34,1.8,.5,1) both}
        @keyframes fxStamp{from{opacity:0;transform:scale(2.2) rotate(-8deg)}to{opacity:1;transform:scale(1) rotate(-4deg)}}
        .sq-pulse{opacity:0;animation:fxPulse 1.2s cubic-bezier(.16,1,.3,1) 2}
        @keyframes fxPulse{0%{opacity:0}30%{opacity:.55}100%{opacity:0}}
        .fx-fade{animation:fxIn .5s ease-out both}
        @keyframes fxIn{from{opacity:0}}
        .fx-file{animation:fxFile .9s cubic-bezier(.76,0,.24,1) both}
        @keyframes fxFile{from{transform:scaleY(0)}to{transform:scaleY(1)}}
        @media (prefers-reduced-motion: reduce){.pc{transition:none}}
      `}</style>
    </div>
  );
}
