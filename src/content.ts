/**
 * content.ts — every word, link, game and price on the site lives here.
 * Edit this file; you never need to touch a component.
 *
 * Conventions
 * - Any string wrapped in square brackets, e.g. "[UNIVERSITY NAME]", is a
 *   PLACEHOLDER. In development it renders with a dashed oxblood outline so it
 *   cannot slip into production unnoticed. `npm run validate` lists them all.
 * - Lines marked  // [REVIEW WITH ABDULREHMAN]  are draft coaching copy written
 *   for him to rewrite in his own words.
 * - Games are stored as PGN only. Every position on the site is derived by
 *   replaying the PGN with chess.js (src/lib/chess/game.ts). Never hand-write a
 *   FEN. Key moments reference a ply (half-move) number and the SAN expected at
 *   that ply; the validator fails the build if they ever disagree.
 *
 * Ply numbering: ply 0 = starting position. White's move N is ply 2N-1,
 * Black's move N is ply 2N. "fenAfter(ply)" is the position after that move.
 */

/* ------------------------------------------------------------------ */
/* Person                                                              */
/* ------------------------------------------------------------------ */

export const person = {
  firstName: "Abdulrehman",
  lastName: "Zaheer",
  fullName: "Abdulrehman Zaheer",
  handle: "MaanZaheer",
  role: "Chess coach",
  city: "Islamabad",
  country: "Pakistan",
  timeZone: "Asia/Karachi",
  timeZoneLabel: "PKT",
  utcOffset: "UTC+5",
  university: "[UNIVERSITY NAME]",
  ratingType: "RAPID",
  languages: "English, Hindi, Urdu",
  coachingStat: "[NUMBER OF STUDENTS / YEARS COACHING]", // or set to null to remove
  replyTime: "[24 hours]",
  lessonPlatforms: "Zoom, Google Meet, Chess.com, Lichess or any platform you prefer",
  currency: "[PKR / USD]",
} as const;

/* ------------------------------------------------------------------ */
/* Links — the single source for every URL on the site                 */
/* ------------------------------------------------------------------ */

export type SiteLink = {
  key: LinkKey;
  label: string;
  display: string;
  href: string;
  external: boolean;
};

export type LinkKey = "whatsapp" | "phone" | "email" | "fiverr" | "linkedin" | "chesscom";

const WHATSAPP_NUMBER = "923110797777";

export const links: Record<LinkKey, SiteLink> = {
  whatsapp: {
    key: "whatsapp",
    label: "WhatsApp",
    display: "+92 311 0797777",
    href: `https://wa.me/${WHATSAPP_NUMBER}`,
    external: true,
  },
  phone: {
    key: "phone",
    label: "Phone",
    display: "+92 311 0797777",
    href: "tel:+923110797777",
    external: false,
  },
  email: {
    key: "email",
    label: "Email",
    display: "Abdulrehmanzaheer313@gmail.com",
    href: "mailto:Abdulrehmanzaheer313@gmail.com",
    external: false,
  },
  fiverr: {
    key: "fiverr",
    label: "Fiverr",
    display: "fiverr.com/s/jyoPzB9",
    href: "https://www.fiverr.com/s/jyoPzB9",
    external: true,
  },
  linkedin: {
    key: "linkedin",
    label: "LinkedIn",
    display: "in/abdulrehman-zaheer",
    href: "https://www.linkedin.com/in/abdulrehman-zaheer-8521a340b",
    external: true,
  },
  chesscom: {
    key: "chesscom",
    label: "Chess.com",
    display: "MaanZaheer",
    href: "https://www.chess.com/member/MaanZaheer",
    external: true,
  },
};

/** WhatsApp deep link with a prefilled message. */
export function whatsappMessage(text: string): string {
  return `${links.whatsapp.href}?text=${encodeURIComponent(text)}`;
}

/** Link groups, in the order each place on the site shows them. */
export const linkSets = {
  heroRow: ["whatsapp", "fiverr", "chesscom"],
  contact: ["whatsapp", "email", "fiverr", "linkedin", "chesscom"],
  footer: ["whatsapp", "email", "fiverr", "linkedin", "chesscom"],
  /** JSON-LD sameAs */
  sameAs: ["linkedin", "fiverr", "chesscom"],
} as const satisfies Record<string, readonly LinkKey[]>;

/* ------------------------------------------------------------------ */
/* Navigation                                                          */
/* ------------------------------------------------------------------ */

/** Section ids are used by nav, scoresheet rail and the review-card jump links. */
export const sectionIds = {
  hero: "opening",
  ladder: "path",
  board: "games",
  intro: "intro",
  record: "record",
  brilliant: "brilliant",
  method: "method",
  programs: "programs",
  puzzles: "puzzles",
  voices: "voices",
  contact: "contact",
} as const;

export const nav = {
  items: [
    { n: 1, label: "Coaching", target: sectionIds.programs },
    { n: 2, label: "Record", target: sectionIds.record },
    { n: 3, label: "Games", target: sectionIds.board },
    { n: 4, label: "Method", target: sectionIds.method },
  ],
  cta: { label: "Book a lesson", target: sectionIds.contact },
} as const;

/* ------------------------------------------------------------------ */
/* Intro — who he is, in his voice                                      */
/* ------------------------------------------------------------------ */

export const intro = {
  kicker: "Every move is a lesson",
  // [REVIEW WITH ABDULREHMAN]
  lead: "I teach chess the way I play it: with a plan, with patience, and with every move explained.",
  // [REVIEW WITH ABDULREHMAN]
  body: "Lessons are one to one, online or in person in Islamabad. We work on your own games, the openings you actually play, and the tactics and endgames that decide results at your level. You leave each lesson knowing what to practise next.",
  facts: [
    { k: "Levels", v: "First lesson to 1800" },
    { k: "Students", v: "Kids, parents, university players" },
    { k: "Format", v: "Online + in person, Islamabad" },
    { k: "Languages", v: person.languages },
    { k: "Time zone", v: `${person.timeZoneLabel} (${person.utcOffset})` },
  ],
} as const;

/* ------------------------------------------------------------------ */
/* Credentials                                                         */
/* ------------------------------------------------------------------ */

export const credentials = {
  rating: {
    value: 2000,
    suffix: "+",
    label: `CHESS.COM ${person.ratingType}`,
    href: links.chesscom.href,
    /** Rating history for the drawn line. Replace with real data points,
     *  e.g. [{ date: "2023-01", rating: 1450 }, ...]. Empty = placeholder line. */
    history: [] as { date: string; rating: number }[],
  },
  captain: {
    value: "CAPTAIN",
    label: `${person.university} CHESS TEAM`,
  },
  hec: {
    value: "TOP 3",
    label: "ALL PAKISTAN 17TH HEC INTER-UNIVERSITY CHESS CHAMPIONSHIP",
    stamp: "HEC INTER-UNI TOP 3",
  },
  heroLine: ["CHESS COACH", "ISLAMABAD", "2000+ RAPID ON CHESS.COM", "HEC TOP 3"],
} as const;

/* ------------------------------------------------------------------ */
/* Games — real PGNs                                                    */
/* ------------------------------------------------------------------ */

export type Annotation = "!!" | "!" | "+" | "#";

export type KeyMoment = {
  /** Half-move index, 1-based. White's move N = 2N-1, Black's move N = 2N. */
  ply: number;
  /** SAN expected at that ply. Validated against the PGN. */
  san: string;
  annotation?: "!!" | "!";
  /** Short label, e.g. "Brilliant", used in the review card and timeline. */
  tag: "Brilliant" | "Great" | "Discovered check" | "Checkmate" | "The hunt";
  /** One human line explaining the idea.  [REVIEW WITH ABDULREHMAN] */
  note: string;
  /** Extra scroll distance in the Board section (1 = normal move). */
  dwell?: number;
  /** Analysis arrows drawn on the board at this moment: [from, to]. */
  arrows?: [string, string][];
  /** Board effect at this moment. */
  effect?: "pulse-king" | "file-dark" | "file-light";
};

export type GameId = "kingHunt" | "doubleSacrifice";

export type GameEntry = {
  id: GameId;
  title: string;
  /** Which side MaanZaheer played. Boards are oriented from this side. */
  side: "w" | "b";
  opponent: string;
  result: "1-0" | "0-1";
  pgn: string;
  keyMoments: KeyMoment[];
};

export const games: Record<GameId, GameEntry> = {
  kingHunt: {
    id: "kingHunt",
    title: "The King Hunt",
    side: "b",
    opponent: "Titanswilldie",
    result: "0-1",
    pgn: `[Event "Live Chess"]
[Site "Chess.com"]
[White "Titanswilldie"]
[Black "MaanZaheer"]
[Result "0-1"]
[WhiteElo "1762"]
[BlackElo "1758"]

1. b3 d5 2. Bb2 Nc6 3. e3 a6 4. Ne2 e5 5. Ng3 Bd6 6. Be2 Nf6 7. Nc3 Be6 8. O-O h5 9. Nxh5 Nxh5 10. Bxh5 Qh4 11. Bxf7+ Kxf7 12. Qf3+ Ke7 13. h3 e4 14. Qe2 Bxh3 15. Nxd5+ Kd7 16. Bxg7 Bh2+ 17. Kxh2 Bg4+ 18. Kg1 Qh1# 0-1`,
    keyMoments: [
      {
        ply: 16,
        san: "h5",
        annotation: "!",
        tag: "Great",
        // [REVIEW WITH ABDULREHMAN]
        note: "Open the file before the king knows it is in danger.",
        dwell: 2.5,
        arrows: [["h5", "h4"], ["h8", "h5"]],
      },
      {
        ply: 28,
        san: "Bxh3",
        annotation: "!!",
        tag: "Brilliant",
        // [REVIEW WITH ABDULREHMAN]
        note: "The bishop is worth less than the pawns around the king. Remove them and the queen walks in.",
        dwell: 3,
        arrows: [["h3", "g2"]],
        effect: "pulse-king",
      },
      {
        ply: 32,
        san: "Bh2+",
        annotation: "!!",
        tag: "Brilliant",
        // [REVIEW WITH ABDULREHMAN]
        note: "A second bishop, given away to pull the king onto the h-file, the one file my queen already owns.",
        dwell: 3,
        arrows: [["h4", "h2"]],
        effect: "file-dark",
      },
      {
        ply: 34,
        san: "Bg4+",
        tag: "Discovered check",
        // [REVIEW WITH ABDULREHMAN]
        note: "The bishop steps aside: the queen on h4 gives check, and the bishop now hits the queen on e2.",
        dwell: 2.5,
        arrows: [["h4", "h2"], ["g4", "e2"]],
      },
      {
        ply: 36,
        san: "Qh1#",
        tag: "Checkmate",
        // [REVIEW WITH ABDULREHMAN]
        note: "The rook on h8 has waited the whole game for this square. The queen lands, protected. Mate.",
        dwell: 3,
        arrows: [["h8", "h1"]],
        effect: "file-light",
      },
    ],
  },
  doubleSacrifice: {
    id: "doubleSacrifice",
    title: "The Double Sacrifice",
    side: "w",
    opponent: "Eduardomq4",
    result: "1-0",
    pgn: `[Event "Live Chess"]
[Site "Chess.com"]
[White "MaanZaheer"]
[Black "Eduardomq4"]
[Result "1-0"]
[WhiteElo "1764"]
[BlackElo "1741"]

1. e4 c5 2. Nf3 Na6 3. Bxa6 bxa6 4. d4 cxd4 5. Nxd4 Bb7 6. Nc3 e6 7. f4 Ne7 8. O-O g6 9. Qe2 f5 10. exf5 gxf5 11. Be3 Rg8 12. Nf3 Ng6 13. Rad1 Qc7 14. Nd5 Bxd5 15. Rxd5 exd5 16. Bb6+ Ne7 17. Bxc7 Rc8 18. Bd6 Kf7 19. Ne5+ Kf6 20. Nxd7+ 1-0`,
    keyMoments: [
      {
        ply: 27,
        san: "Nd5",
        annotation: "!!",
        tag: "Brilliant",
        // [REVIEW WITH ABDULREHMAN]
        note: "The knight goes where it can be taken, because taking it costs Black the bishop that guards the e-file.",
        arrows: [["c3", "d5"], ["e2", "e6"]],
      },
      {
        ply: 29,
        san: "Rxd5",
        annotation: "!!",
        tag: "Brilliant",
        // [REVIEW WITH ABDULREHMAN]
        note: "A whole rook for one pawn of time. When Black takes back, the e-file opens straight to his king.",
        arrows: [["d1", "d5"], ["e2", "e8"]],
      },
      {
        ply: 31,
        san: "Bb6+",
        annotation: "!",
        tag: "Discovered check",
        // [REVIEW WITH ABDULREHMAN]
        note: "One move, two threats: the queen on e2 checks down the open file and the bishop attacks the queen. Black can only answer one.",
        arrows: [["e2", "e8"], ["b6", "c7"]],
      },
      {
        ply: 37,
        san: "Ne5+",
        tag: "The hunt",
        // [REVIEW WITH ABDULREHMAN]
        note: "The king has no shelter left. Every knight move now comes with check.",
      },
      {
        ply: 39,
        san: "Nxd7+",
        tag: "The hunt",
        // [REVIEW WITH ABDULREHMAN]
        note: "Another pawn, another check. Black resigns.",
      },
    ],
  },
};

/** Signature game played by the scroll and written down the scoresheet rail. */
export const signatureGameId: GameId = "kingHunt";

/* ------------------------------------------------------------------ */
/* Scroll script — which part of Game A each section "plays"           */
/* ------------------------------------------------------------------ */

/**
 * The scoresheet rail follows the page like a game in progress. Each section
 * advances the signature game from `from` to `to` (plies) as it scrolls past.
 * The Board section is an "analysis" replay: while it is pinned the rail
 * mirrors the board's own position and shows an ANALYSIS tag, then returns to
 * the live game, exactly like stepping into and out of an analysis board.
 */
export const scrollScript: {
  id: (typeof sectionIds)[keyof typeof sectionIds];
  phase: "OPENING" | "ANALYSIS" | "MIDDLEGAME" | "ENDGAME" | "CHECKMATE";
  from: number;
  to: number;
}[] = [
  { id: sectionIds.hero, phase: "OPENING", from: 0, to: 4 }, //       through 2...Nc6
  { id: sectionIds.ladder, phase: "OPENING", from: 4, to: 8 }, //     through 4...e5
  { id: sectionIds.board, phase: "ANALYSIS", from: 0, to: 36 }, //   driven by the board
  { id: sectionIds.intro, phase: "OPENING", from: 8, to: 12 }, //   through 6...Nf6
  { id: sectionIds.record, phase: "MIDDLEGAME", from: 12, to: 18 }, // through 9...Nxh5
  { id: sectionIds.brilliant, phase: "MIDDLEGAME", from: 18, to: 26 }, // through 13...e4
  { id: sectionIds.method, phase: "MIDDLEGAME", from: 26, to: 30 }, // through 15...Kd7
  { id: sectionIds.programs, phase: "ENDGAME", from: 30, to: 34 }, // through 17...Bg4+
  { id: sectionIds.puzzles, phase: "ENDGAME", from: 34, to: 35 }, //  18.Kg1
  { id: sectionIds.contact, phase: "CHECKMATE", from: 35, to: 36 }, // 18...Qh1#
];

/* ------------------------------------------------------------------ */
/* Game Review (Game A, real Chess.com Game Review numbers)             */
/* ------------------------------------------------------------------ */

export const gameReview = {
  gameId: "kingHunt" as GameId,
  header: "MAANZAHEER VS TITANSWILLDIE // 0-1 // 18...QH1#",
  accuracy: 96.1,
  opponentAccuracy: 71.3,
  middlegameAccuracy: 99.8,
  playedAt: 2400,
  rows: [
    { label: "BRILLIANT", count: 2, plies: [28, 32] },
    { label: "GREAT", count: 1, plies: [16] },
    { label: "BEST", count: 7, plies: [] },
    { label: "MISTAKES", count: 0, plies: [] },
    { label: "MISSES", count: 0, plies: [] },
    { label: "BLUNDERS", count: 0, plies: [] },
  ],
} as const;

/* ------------------------------------------------------------------ */
/* Board section side panels (how he teaches, by phase)                 */
/* ------------------------------------------------------------------ */

export const teachingPanels = [
  // [REVIEW WITH ABDULREHMAN]
  { phase: "Opening", untilPly: 16, line: "Develop with a plan, not from memory." },
  // [REVIEW WITH ABDULREHMAN]
  { phase: "Middlegame", untilPly: 27, line: "Calculate. Then trust the calculation." },
  // [REVIEW WITH ABDULREHMAN]
  { phase: "Attack", untilPly: 36, line: "A sacrifice is just a calculation you believe in." },
] as const;

/* ------------------------------------------------------------------ */
/* Brilliant moves gallery                                              */
/* ------------------------------------------------------------------ */

/** Each panel shows the position BEFORE `ply` and plays the move on hover. */
export const brilliantMoves: { gameId: GameId; ply: number }[] = [
  { gameId: "kingHunt", ply: 28 }, //        14...Bxh3!!
  { gameId: "kingHunt", ply: 32 }, //        16...Bh2+!!
  { gameId: "doubleSacrifice", ply: 27 }, // 14.Nd5!!
  { gameId: "doubleSacrifice", ply: 29 }, // 15.Rxd5!!
  { gameId: "doubleSacrifice", ply: 31 }, // 16.Bb6+!
];

/* ------------------------------------------------------------------ */
/* Openings marquee                                                     */
/* ------------------------------------------------------------------ */

export const openings = [
  "Sicilian Defence",
  "Queen's Gambit",
  "Ruy Lopez",
  "King's Indian",
  "Caro-Kann",
  "London System",
  "Nimzo-Larsen",
];

/* ------------------------------------------------------------------ */
/* Piece by piece — the travelling piece changes shape at each stage    */
/* ------------------------------------------------------------------ */

export const ladder = {
  title: "Piece by piece",
  steps: [
    // [REVIEW WITH ABDULREHMAN] all five stages
    {
      piece: "k",
      stage: "How I teach",
      title: "Every piece learns its job.",
      em: "So will you.",
      body: "Lessons grow the way a game does: from a pawn's first step to a queen on the last rank. Keep scrolling to walk the path.",
      program: null,
    },
    {
      piece: "p",
      stage: "Stage 01 // Foundations",
      title: "Everyone starts",
      em: "as a pawn.",
      body: "How the pieces move and work together, the first checkmates, and opening principles that keep you out of trouble. No rating needed.",
      program: "Beginner Foundations",
    },
    {
      piece: "b",
      stage: "Stage 02 // Tactics",
      title: "Learn to see",
      em: "the long diagonal.",
      body: "Forks, pins, skewers and discovered attacks, drilled until you spot them in your own games before your opponent does.",
      program: "Club Player",
    },
    {
      piece: "r",
      stage: "Stage 03 // Endgames",
      title: "Endgames turn good positions",
      em: "into wins.",
      body: "King activity, rook endings and technique: converting the advantage you worked for instead of letting it slip.",
      program: "Club Player",
    },
    {
      piece: "q",
      stage: "Stage 04 // Competition",
      title: "Reach the last rank.",
      em: "Promote.",
      body: "An opening repertoire you understand, calculation under the clock, and preparation for rated games and tournaments.",
      program: "Competitive Prep",
    },
  ],
} as const;

/* ------------------------------------------------------------------ */
/* Method — [EDIT to match how he actually coaches]                     */
/* ------------------------------------------------------------------ */

export const method = [
  {
    n: 1,
    title: "Assessment",
    body: "We play a game together and analyse how you think.",
    figure: "knight",
  },
  {
    n: 2,
    title: "Personal plan",
    body: "Openings, tactics and endgames matched to your level and goals.",
    figure: "arrow",
  },
  {
    n: 3,
    title: "Live lessons",
    body: "Real positions, puzzles and games, including my own.",
    figure: "board",
  },
  {
    n: 4,
    title: "Review and homework",
    body: "Your games analysed, with clear next steps.",
    figure: "promotion",
  },
] as const;

/* ------------------------------------------------------------------ */
/* Programs                                                             */
/* ------------------------------------------------------------------ */

export const programs = [
  {
    name: "Beginner Foundations",
    forWho: "New to the game, or never had a teacher",
    includes: ["HOW PIECES WORK TOGETHER", "BASIC TACTICS", "SIMPLE ENDGAMES"],
    duration: "[DURATION]",
    price: "[PRICE]",
  },
  {
    name: "Club Player",
    forWho: "Rated 1000 to 1600",
    includes: ["OPENING REPERTOIRE", "CALCULATION TRAINING", "GAME REVIEW"],
    duration: "[DURATION]",
    price: "[PRICE]",
  },
  {
    name: "Competitive Prep",
    forWho: "Rated 1600 and above",
    includes: ["TOURNAMENT PREPARATION", "DEEP ANALYSIS", "OPPONENT PREP"],
    duration: "[DURATION]",
    price: "[PRICE]",
  },
  {
    name: "Game Review",
    forWho: "A single session on your own games",
    includes: ["YOUR GAMES, MOVE BY MOVE", "WRITTEN NEXT STEPS"],
    duration: "SINGLE SESSION",
    price: "[PRICE]",
  },
  {
    name: "University / Group",
    forWho: "Teams, clubs and university societies",
    includes: ["TEAM TRAINING", "TOURNAMENT PREP"],
    duration: "ON REQUEST",
    price: "On request",
  },
].map((p) => ({
  ...p,
  book: whatsappMessage(`Hi Abdulrehman, I'm interested in the ${p.name} program`),
}));

/* ------------------------------------------------------------------ */
/* Puzzles — all from his real games                                    */
/* ------------------------------------------------------------------ */

export type Puzzle = {
  id: string;
  level: "EASY" | "MEDIUM" | "HARD";
  title: string;
  gameId: GameId;
  /** Puzzle starts from the position AFTER this ply. */
  afterPly: number;
  prompt: string;
  /** Moves in SAN, alternating solver / auto-reply, starting with the solver. */
  solution: string[];
  /** Played automatically after the solution, as an animated continuation. */
  continuation?: string[];
  hints: string[];
  /** Mate puzzles: accept any move that forces mate in the stated number of
   *  moves, not only the one he played (the validator lists the alternatives). */
  acceptAnyMate?: boolean;
};

export const puzzles: Puzzle[] = [
  {
    id: "mate-in-1",
    level: "EASY",
    title: "Mate in 1",
    gameId: "kingHunt",
    afterPly: 35, // after 18. Kg1
    prompt: "Black to move. Find the checkmate.",
    solution: ["Qh1#"],
    acceptAnyMate: true, // 18...Qh2# also mates
    hints: ["Look for checks.", "Look at the h-file."],
  },
  {
    id: "mate-in-2",
    level: "MEDIUM",
    title: "Mate in 2",
    gameId: "kingHunt",
    afterPly: 33, // after 17. Kxh2
    prompt: "Black to move. Find the checkmate.",
    solution: ["Bg4+", "Kg1", "Qh1#"],
    acceptAnyMate: true, // Bf5+, Be6+, Bxg2+ also force mate
    hints: ["Look for checks.", "The queen on h4 is waiting for the bishop to move."],
  },
  {
    id: "find-the-brilliant",
    level: "HARD",
    title: "Find the brilliant move",
    gameId: "doubleSacrifice",
    afterPly: 26, // after 13...Qc7
    prompt: "White to move. Find the move he played.",
    solution: ["Nd5"],
    continuation: ["Bxd5", "Rxd5", "exd5", "Bb6+"],
    hints: ["Look at the e-file.", "Which black piece guards it? Make it move."],
  },
];

/* ------------------------------------------------------------------ */
/* Voices — real testimonials only. Empty = section hidden.             */
/* ------------------------------------------------------------------ */

export const testimonials: {
  quote: string;
  name: string;
  /** e.g. { from: 1150, to: 1420 } — only if real */
  ratingChange?: { from: number; to: number };
}[] = [];

/* ------------------------------------------------------------------ */
/* Contact form                                                         */
/* ------------------------------------------------------------------ */

export const contactForm = {
  /** "[SPECIFY]" Formspree endpoint, e.g. https://formspree.io/f/xxxxxxx */
  endpoint: "[FORMSPREE ENDPOINT]",
  deliversTo: links.email.display,
  levels: ["Beginner", "Under 1000", "1000 to 1500", "1500 to 1800", "1800+", "Not sure"],
  submit: "Send move",
  success: "Move received.",
} as const;

/* ------------------------------------------------------------------ */
/* Photos                                                               */
/* ------------------------------------------------------------------ */

export const photos = {
  atTheBoard: {
    src: "/images/at-the-board.jpg",
    alt: "Abdulrehman Zaheer thinking over a wooden chess board during an outdoor game",
  },
  cuiWin: {
    src: "/images/cui-tech-fest.jpg",
    alt: "Abdulrehman Zaheer holding the winner cheque at CUI Tech Fest FA'26, COMSATS University Islamabad",
    /** What he won at the Tech Fest — fill in, e.g. "Chess Competition" */
    competition: "[CUI TECH FEST COMPETITION NAME]",
  },
  hecTrophy: {
    src: "/images/hec-top-3-trophy.jpg",
    alt: "Abdulrehman Zaheer and his university team holding the 3rd position trophy at the All Pakistan HEC Inter-University Chess Championship",
  },
} as const;

/* ------------------------------------------------------------------ */
/* SEO                                                                  */
/* ------------------------------------------------------------------ */

export const seo = {
  siteUrl: "https://[DOMAIN]", // set once deployed, e.g. https://abdulrehmanzaheer.com
  title: "Abdulrehman Zaheer | Chess Coach in Islamabad | Online Chess Lessons",
  description:
    "Chess lessons online and in Islamabad with Abdulrehman Zaheer: 2000+ on Chess.com, university chess captain, HEC Inter-University Top 3. Beginners to 1800, kids, university players.",
  tabAway: "Your move...",
} as const;

/** Returns true for "[LIKE THIS]" placeholder strings. */
export function isPlaceholder(value: unknown): boolean {
  return typeof value === "string" && /\[[^\]]+\]/.test(value);
}
