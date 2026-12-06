# Abdulrehman Zaheer — chess coach portfolio

Next.js (App Router) · TypeScript · Tailwind v4 · GSAP (ScrollTrigger, SplitText) · Lenis · chess.js

```bash
npm install
npm run dev        # http://localhost:3000
npm run validate   # replays both PGNs, checks every move reference, lists placeholders
npm run build      # validate + production build
```

## Editing content

Everything on the site is in **`src/content.ts`**: links, credentials, both games (PGN), key moments, annotations, puzzles, programs and prices.

- Any text in `[SQUARE BRACKETS]` is a placeholder. In development it shows with a dashed oxblood outline. `npm run validate` lists all of them.
- Lines marked `// [REVIEW WITH ABDULREHMAN]` are draft coaching notes to rewrite in his own words.
- Positions are never typed by hand. Key moments point to a ply (half-move number) and the move expected there. The validator stops the build if they don't match the PGN.

## Build phases

1. Tokens, fonts, grid, global chrome, content model ✅
2. Preloader + hero with the 3D king
3. The Board: Game A, scroll-played
4. Record + Game Review card, Brilliant Moves gallery, full-game modal player
5. Method, Programs, Puzzles
6. Contact with the falling king, Footer, 404, Voices
7. Mobile pass, reduced motion, performance, SEO
