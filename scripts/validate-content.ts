/**
 * npm run validate
 * Replays both PGNs with chess.js and checks every reference in content.ts:
 * key-moment plies/SAN, review-card plies, brilliant-move panels, scroll
 * script ranges, puzzle solutions (and whether they are unique), links.
 * Exits non-zero on any error. Lists every remaining [PLACEHOLDER].
 */
import { Chess } from "chess.js";
import * as content from "../src/content";
import { getGame } from "../src/lib/chess/game";

const errors: string[] = [];
const warnings: string[] = [];
const ok = (m: string) => console.log(`  ok   ${m}`);
const fail = (m: string) => errors.push(m);

console.log("\nGAMES");
for (const id of Object.keys(content.games) as (keyof typeof content.games)[]) {
  let g;
  try {
    g = getGame(id);
  } catch (e) {
    fail(`${id}: PGN failed to parse: ${(e as Error).message}`);
    continue;
  }
  const last = g.plies[g.plies.length - 1];
  ok(`${id}: ${g.headers.White} vs ${g.headers.Black} ${g.headers.Result}, ${g.plies.length} plies, ends ${last.label}`);
  if (g.headers.Result !== g.result) fail(`${id}: header result ${g.headers.Result} != ${g.result}`);
  const me = g.side === "w" ? g.headers.White : g.headers.Black;
  if (me !== content.person.handle) fail(`${id}: side "${g.side}" is ${me}, expected ${content.person.handle}`);

  for (const k of g.keyMoments) {
    const p = g.plies[k.ply - 1];
    if (!p) fail(`${id}: key moment ply ${k.ply} out of range`);
    else if (p.san !== k.san) fail(`${id}: ply ${k.ply} is ${p.label}, content says ${k.san}`);
    else ok(`${id}: ${p.label}${k.annotation ?? ""} (${k.tag})`);
  }
}

console.log("\nSIGNATURE GAME CHECKS");
{
  const a = getGame("kingHunt");
  const final = new Chess(a.fens[36]);
  if (!final.isCheckmate()) fail("kingHunt: final position is not checkmate");
  else ok("kingHunt: 18...Qh1# is checkmate");
}

console.log("\nGAME REVIEW");
{
  const g = getGame(content.gameReview.gameId);
  for (const row of content.gameReview.rows)
    for (const ply of row.plies) {
      const p = g.plies[ply - 1];
      if (!p) fail(`review ${row.label}: ply ${ply} missing`);
      else ok(`${row.label}: ${p.label}`);
    }
}

console.log("\nBRILLIANT MOVES");
for (const b of content.brilliantMoves) {
  const g = getGame(b.gameId);
  const p = g.plies[b.ply - 1];
  if (!p) fail(`brilliant ${b.gameId}@${b.ply} missing`);
  else if (!p.keyMoment) fail(`brilliant ${p.label} has no key moment / note`);
  else if (p.color !== g.side) fail(`brilliant ${p.label} was not played by ${content.person.handle}`);
  else ok(`${p.label}${p.keyMoment.annotation ?? ""} vs ${g.opponent}`);
}

console.log("\nSCROLL SCRIPT");
{
  const n = getGame(content.signatureGameId).plies.length;
  let prev = 0;
  for (const s of content.scrollScript) {
    if (s.from < 0 || s.to > n || s.from > s.to) fail(`scroll ${s.id}: bad range ${s.from}-${s.to}`);
    if (s.phase !== "ANALYSIS") {
      if (s.from !== prev) fail(`scroll ${s.id}: starts at ${s.from}, previous ended at ${prev}`);
      prev = s.to;
    }
  }
  if (prev !== n) fail(`scroll script ends at ply ${prev}, game has ${n}`);
  else ok(`live game covers plies 0-${n} without gaps`);
}

console.log("\nPUZZLES");
for (const pz of content.puzzles) {
  const g = getGame(pz.gameId);
  const fen = g.fens[pz.afterPly];
  const chess = new Chess(fen);
  const solverColor = chess.turn();
  // Solution must match what was actually played
  const played = g.plies.slice(pz.afterPly, pz.afterPly + pz.solution.length).map((p) => p.san);
  if (played.join(" ") !== pz.solution.join(" "))
    fail(`${pz.id}: solution ${pz.solution.join(" ")} != game ${played.join(" ")}`);
  try {
    for (const san of [...pz.solution, ...(pz.continuation ?? [])]) chess.move(san);
  } catch (e) {
    fail(`${pz.id}: illegal line: ${(e as Error).message}`);
    continue;
  }
  if (pz.title.startsWith("Mate") && !chess.isCheckmate() && !pz.continuation)
    fail(`${pz.id}: solution does not end in mate`);

  // Uniqueness of the first move
  const start = new Chess(fen);
  const alt: string[] = [];
  if (pz.title === "Mate in 1") {
    for (const m of start.moves()) {
      const c = new Chess(fen);
      c.move(m);
      if (c.isCheckmate()) alt.push(m);
    }
  } else if (pz.title === "Mate in 2") {
    for (const m of start.moves()) {
      const c1 = new Chess(fen);
      c1.move(m);
      if (c1.isGameOver()) continue;
      const forced = c1.moves().every((r) => {
        const c2 = new Chess(c1.fen());
        c2.move(r);
        return c2.moves().some((x) => {
          const c3 = new Chess(c2.fen());
          c3.move(x);
          return c3.isCheckmate();
        });
      });
      if (forced) alt.push(m);
    }
  } else alt.push(pz.solution[0]);
  const side = solverColor === "w" ? "White" : "Black";
  if (!alt.includes(pz.solution[0])) fail(`${pz.id}: ${pz.solution[0]} not found as a solution`);
  else if (alt.length > 1) warnings.push(`${pz.id}: also solved by ${alt.filter((a) => a !== pz.solution[0]).join(", ")} (${pz.acceptAnyMate ? "accepted: acceptAnyMate" : "REJECTED by the puzzle board"})`);
  ok(`${pz.level} ${pz.title}: ${side} to move, ${pz.solution.join(" ")}${pz.continuation ? " → " + pz.continuation.join(" ") : ""}`);
}

console.log("\nLINKS");
for (const l of Object.values(content.links)) {
  if (l.external && !/^https:\/\//.test(l.href)) fail(`link ${l.key} not https`);
  ok(`${l.label.padEnd(10)} ${l.href}`);
}
for (const p of content.programs) if (!p.book.startsWith(content.links.whatsapp.href + "?text=")) fail(`program ${p.name} book link wrong`);
ok(`program links: ${content.programs[0].book}`);

console.log("\nPLACEHOLDERS STILL TO FILL");
const seen = new Set<string>();
const walk = (v: unknown, path: string) => {
  if (typeof v === "string") {
    const ms = v.match(/\[[^\]]+\]/g);
    if (ms) for (const m of ms) if (!seen.has(m + path)) { seen.add(m + path); console.log(`  ${m.padEnd(40)} ${path}`); }
  } else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}[${i}]`));
  else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walk(x, path ? `${path}.${k}` : k);
};
for (const [k, v] of Object.entries(content)) if (typeof v !== "function" && k !== "games") walk(v, k);
if (content.testimonials.length === 0) console.log(`  [TESTIMONIALS]                           testimonials (Voices section hidden)`);

for (const w of warnings) console.log(`\n  note ${w}`);
if (errors.length) {
  console.error(`\n${errors.length} ERROR(S):`);
  for (const e of errors) console.error(`  x ${e}`);
  process.exit(1);
}
console.log("\nAll content valid.\n");
