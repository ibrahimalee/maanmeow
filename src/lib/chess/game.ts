import { Chess, type Move, type Square, type PieceSymbol, type Color } from "chess.js";
import { games, type GameEntry, type GameId, type KeyMoment } from "@/content";

export type Ply = {
  /** 1-based half-move index */
  ply: number;
  moveNumber: number;
  color: Color;
  san: string;
  from: Square;
  to: Square;
  piece: PieceSymbol;
  captured?: PieceSymbol;
  promotion?: PieceSymbol;
  isCheck: boolean;
  isMate: boolean;
  isCastle: boolean;
  isEnPassant: boolean;
  fenBefore: string;
  fenAfter: string;
  /** Scoresheet label: "8...h5" / "14.Nd5" */
  label: string;
  keyMoment?: KeyMoment;
};

export type ParsedGame = GameEntry & {
  headers: Record<string, string>;
  startFen: string;
  plies: Ply[];
  /** fens[0] = start, fens[n] = after ply n */
  fens: string[];
};

export function moveLabel(moveNumber: number, color: Color, san: string): string {
  return color === "w" ? `${moveNumber}.${san}` : `${moveNumber}...${san}`;
}

export function parseGame(entry: GameEntry): ParsedGame {
  const chess = new Chess();
  chess.loadPgn(entry.pgn, { strict: false });
  const headers = chess.getHeaders() as Record<string, string>;
  const history: Move[] = chess.history({ verbose: true });
  const startFen = history[0]?.before ?? new Chess().fen();
  const momentsByPly = new Map(entry.keyMoments.map((k) => [k.ply, k]));

  const plies: Ply[] = history.map((m, i) => {
    const ply = i + 1;
    const moveNumber = Math.ceil(ply / 2);
    return {
      ply,
      moveNumber,
      color: m.color,
      san: m.san,
      from: m.from,
      to: m.to,
      piece: m.piece,
      captured: m.captured,
      promotion: m.promotion,
      isCheck: m.san.includes("+") || m.san.includes("#"),
      isMate: m.san.includes("#"),
      isCastle: m.isKingsideCastle() || m.isQueensideCastle(),
      isEnPassant: m.isEnPassant(),
      fenBefore: m.before,
      fenAfter: m.after,
      label: moveLabel(moveNumber, m.color, m.san),
      keyMoment: momentsByPly.get(ply),
    };
  });

  return {
    ...entry,
    headers,
    startFen,
    plies,
    fens: [startFen, ...plies.map((p) => p.fenAfter)],
  };
}

const cache = new Map<GameId, ParsedGame>();

export function getGame(id: GameId): ParsedGame {
  let g = cache.get(id);
  if (!g) {
    g = parseGame(games[id]);
    cache.set(id, g);
  }
  return g;
}

/** Scoresheet rows: [{ n: 1, white: Ply, black?: Ply }, ...] */
export function scoresheetRows(game: ParsedGame) {
  const rows: { n: number; white?: Ply; black?: Ply }[] = [];
  for (const p of game.plies) {
    if (p.color === "w") rows.push({ n: p.moveNumber, white: p });
    else {
      const last = rows[rows.length - 1];
      if (last && last.n === p.moveNumber) last.black = p;
      else rows.push({ n: p.moveNumber, black: p });
    }
  }
  return rows;
}

export type BoardPiece = { square: Square; type: PieceSymbol; color: Color };

/** Pieces on the board for a FEN, as a flat list. */
export function piecesFromFen(fen: string): BoardPiece[] {
  const c = new Chess(fen);
  const out: BoardPiece[] = [];
  for (const row of c.board()) for (const sq of row) if (sq) out.push(sq);
  return out;
}

export const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"] as const;
export const RANKS = ["1", "2", "3", "4", "5", "6", "7", "8"] as const;

/** All 64 squares in display order (top-left first) for an orientation. */
export function squaresFor(orientation: Color): Square[] {
  const files = orientation === "w" ? FILES : [...FILES].reverse();
  const ranks = orientation === "w" ? [...RANKS].reverse() : RANKS;
  const out: Square[] = [];
  for (const r of ranks) for (const f of files) out.push(`${f}${r}` as Square);
  return out;
}

export function isLightSquare(sq: Square): boolean {
  const f = sq.charCodeAt(0) - 97;
  const r = Number(sq[1]) - 1;
  return (f + r) % 2 === 1;
}
