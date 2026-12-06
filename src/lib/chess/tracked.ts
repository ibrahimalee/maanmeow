import { Chess, type Color, type PieceSymbol, type Square } from "chess.js";
import type { ParsedGame } from "./game";

/** A piece with a stable identity across a game, so moves can animate. */
export type TrackedPiece = { id: string; type: PieceSymbol; color: Color; square: Square };

/** Positions keyed by stable piece ids from a FEN. */
export function trackFen(fen: string): TrackedPiece[] {
  const out: TrackedPiece[] = [];
  const board = new Chess(fen).board();
  for (const row of board) for (const p of row) if (p) out.push({ id: `${p.color}${p.type}-${p.square}`, ...p });
  return out;
}

export type TrackedGame = {
  /** frames[n] = pieces after ply n */
  frames: TrackedPiece[][];
  /** captured[n] = pieces captured up to and including ply n */
  captured: TrackedPiece[][];
};

const cache = new WeakMap<ParsedGame, TrackedGame>();

export function trackGame(game: ParsedGame): TrackedGame {
  const hit = cache.get(game);
  if (hit) return hit;
  let pieces = trackFen(game.startFen);
  const frames: TrackedPiece[][] = [pieces];
  const captured: TrackedPiece[][] = [[]];
  let taken: TrackedPiece[] = [];

  for (const p of game.plies) {
    const next = pieces.map((x) => ({ ...x }));
    // capture (en passant: victim is behind the destination)
    const victimSq = p.isEnPassant ? ((p.to[0] + p.from[1]) as Square) : p.to;
    const victim = p.captured ? next.find((x) => x.square === victimSq) : undefined;
    const moving = next.find((x) => x.square === p.from)!;
    let after = next.filter((x) => x !== victim);
    if (victim) taken = [...taken, victim];
    moving.square = p.to;
    if (p.promotion) moving.type = p.promotion;
    if (p.isCastle) {
      const rank = p.from[1];
      const [rf, rt] = p.to[0] === "g" ? ["h", "f"] : ["a", "d"];
      const rook = after.find((x) => x.square === `${rf}${rank}`);
      if (rook) rook.square = `${rt}${rank}` as Square;
    }
    pieces = after;
    after = [];
    frames.push(pieces);
    captured.push(taken);
  }
  const t = { frames, captured };
  cache.set(game, t);
  return t;
}

/** Board-space geometry: square → [col, row] from the top-left for an orientation. */
export function squareXY(sq: string, orientation: Color): [number, number] {
  const f = sq.charCodeAt(0) - 97;
  const r = Number(sq[1]) - 1;
  return orientation === "w" ? [f, 7 - r] : [7 - f, r];
}

/** Apply a verbose chess.js move to a tracked piece list, keeping identities. */
export function applyTracked(
  pieces: TrackedPiece[],
  m: { from: string; to: string; flags: string; promotion?: PieceSymbol; captured?: PieceSymbol },
): TrackedPiece[] {
  const next = pieces.map((x) => ({ ...x }));
  const ep = m.flags.includes("e");
  const victimSq = ep ? m.to[0] + m.from[1] : m.to;
  const out = m.captured ? next.filter((x) => x.square !== victimSq) : next;
  const mover = out.find((x) => x.square === m.from)!;
  mover.square = m.to as Square;
  if (m.promotion) mover.type = m.promotion;
  if (m.flags.includes("k") || m.flags.includes("q")) {
    const rank = m.from[1];
    const [rf, rt] = m.flags.includes("k") ? ["h", "f"] : ["a", "d"];
    const rook = out.find((x) => x.square === `${rf}${rank}`);
    if (rook) rook.square = `${rt}${rank}` as Square;
  }
  return out;
}
