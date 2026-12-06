import type { Color, PieceSymbol } from "chess.js";

/**
 * The site's own piece set: flat, engraved silhouettes on a 100-unit square.
 * White: ivory with an ink outline. Black: ink with a fine ivory edge so it
 * reads on dark squares.
 */
const BASE = "M24 86h52v6H24z M30 80h40v6H30z";

const SHAPES: Record<PieceSymbol, string> = {
  p: `${BASE} M38 80 L43 56 H57 L62 80 Z M37 50 h26 v6 H37 z M50 24 a13 13 0 1 1 -0.01 0 Z`,
  r: `${BASE} M34 80 V44 H66 V80 Z M30 38 h40 v6 H30 z M30 20 h9 v10 h6 v-10 h10 v10 h6 v-10 h9 v18 H30 z`,
  b: `${BASE} M38 80 L42 58 H58 L62 80 Z M36 52 h28 v6 H36 z M50 18 C64 28 66 40 60 52 H40 C34 40 36 28 50 18 Z M50 8 a5 5 0 1 1 -0.01 0 Z`,
  n: `${BASE} M32 80 C33 70 42 62 47 56 C42 56 36 60 31 62 L25 54 C30 40 40 26 50 20 L50 12 L57 19 C70 26 74 44 72 60 L70 80 Z`,
  q: `${BASE} M37 80 L41 56 H59 L63 80 Z M34 50 h32 v6 H34 z M30 44 L24 20 L38 34 L50 14 L62 34 L76 20 L70 44 Z`,
  k: `${BASE} M37 80 L41 56 H59 L63 80 Z M33 50 h34 v6 H33 z M31 44 C26 30 36 24 50 30 C64 24 74 30 69 44 Z M47 6 h6 v7 h7 v6 h-7 v10 h-6 v-10 h-7 v-6 h7 z`,
};

const DETAILS: Partial<Record<PieceSymbol, string>> = {
  b: "M54 30 L46 40",
  n: "M58 34 h4",
  k: "M38 38 H62",
  q: "M38 40 H62",
};

export function PieceSvg({ type, color }: { type: PieceSymbol; color: Color }) {
  const white = color === "w";
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
      <path
        d={SHAPES[type]}
        fill={white ? "#F7F3EA" : "#0F0E0C"}
        stroke={white ? "#0F0E0C" : "#BDB5A6"}
        strokeWidth={white ? 2.6 : 1.6}
        strokeLinejoin="round"
      />
      {DETAILS[type] && (
        <path d={DETAILS[type]} stroke={white ? "#0F0E0C" : "#BDB5A6"} strokeWidth={2} fill="none" strokeLinecap="square" />
      )}
    </svg>
  );
}

export const PIECE_NAMES: Record<PieceSymbol, string> = {
  p: "pawn",
  n: "knight",
  b: "bishop",
  r: "rook",
  q: "queen",
  k: "king",
};
