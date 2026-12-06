import { Hero } from "@/components/sections/Hero";
import { KingHunt } from "@/components/sections/KingHunt";
import { Intro } from "@/components/sections/Intro";
import { Record } from "@/components/sections/Record";
import { Brilliant } from "@/components/sections/Brilliant";
import { Method } from "@/components/sections/Method";
import { Programs } from "@/components/sections/Programs";
import { Puzzles } from "@/components/sections/Puzzles";
import { Contact } from "@/components/sections/Contact";
import { Footer } from "@/components/sections/Footer";

/**
 * The page is one game: light and dark squares alternate down the page.
 * Opening (hero, the king hunt, intro) → Middlegame (record, brilliant
 * moves, method) → Endgame (programs, puzzles) → Checkmate (contact).
 * Voices appears only when real testimonials exist in content.ts.
 */
export default function Home() {
  return (
    <>
      <Hero />
      <KingHunt />
      <Intro />
      <Record />
      <Brilliant />
      <Method />
      <Programs />
      <Puzzles />
      <Contact />
      <Footer />
    </>
  );
}
