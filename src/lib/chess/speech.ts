import type { Ply } from "./game";

const NAMES: Record<string, string> = {
  p: "pawn",
  n: "knight",
  b: "bishop",
  r: "rook",
  q: "queen",
  k: "king",
};

/** Screen-reader sentence for a move: "Black plays bishop takes h3, brilliant." */
export function speakMove(p: Ply): string {
  const side = p.color === "w" ? "White" : "Black";
  let body: string;
  if (p.isCastle) {
    body = p.to[0] === "g" ? "castles kingside" : "castles queenside";
  } else {
    const piece = NAMES[p.piece];
    body = `${piece} ${p.captured ? "takes" : "to"} ${p.to}`;
    if (p.promotion) body += `, promotes to ${NAMES[p.promotion]}`;
  }
  const tail: string[] = [];
  if (p.isMate) tail.push("checkmate");
  else if (p.isCheck) tail.push("check");
  const a = p.keyMoment?.annotation;
  if (a === "!!") tail.push("brilliant");
  else if (a === "!") tail.push("great move");
  return `${side} plays ${body}${tail.length ? ", " + tail.join(", ") : ""}.`;
}
