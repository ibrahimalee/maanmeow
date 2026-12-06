"use client";
import { useCallback, useMemo, useState } from "react";
import { Chess, type Move, type Square } from "chess.js";

/**
 * Click / tap / drag / keyboard move input for one side.
 * `attempt` receives the legal move and decides; return true to accept.
 */
export function useMoveInput(fen: string, attempt: (m: Move) => boolean, enabled = true) {
  const chess = useMemo(() => new Chess(fen), [fen]);
  const [selected, setSelected] = useState<Square | null>(null);
  const [wrong, setWrong] = useState<{ square: string; n: number } | null>(null);

  const targets = useMemo(
    () => (selected ? chess.moves({ square: selected, verbose: true }).map((m) => m.to) : []),
    [chess, selected],
  );

  const tryMove = useCallback(
    (from: Square, to: Square) => {
      const legal = chess.moves({ square: from, verbose: true }).find((m) => m.to === to && (!m.promotion || m.promotion === "q"));
      if (!legal) return false;
      const ok = attempt(legal);
      setSelected(null);
      if (!ok) setWrong((w) => ({ square: from, n: (w?.n ?? 0) + 1 }));
      return ok;
    },
    [chess, attempt],
  );

  const onSquare = useCallback(
    (sq: Square) => {
      if (!enabled) return;
      if (selected && targets.includes(sq)) {
        tryMove(selected, sq);
        return;
      }
      const p = chess.get(sq);
      if (p && p.color === chess.turn()) setSelected(sq === selected ? null : sq);
      else setSelected(null);
    },
    [enabled, selected, targets, chess, tryMove],
  );

  const onDrop = useCallback((from: Square, to: Square) => (enabled ? tryMove(from, to) : false), [enabled, tryMove]);
  const canDrag = useCallback((p: { color: string }) => enabled && p.color === chess.turn(), [enabled, chess]);

  return { selected, targets, onSquare, onDrop, canDrag, wrong, turn: chess.turn(), reset: () => setSelected(null) };
}
