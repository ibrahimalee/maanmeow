import { Hero } from "@/components/sections/Hero";
import { Ladder } from "@/components/sections/Ladder";
import { PieceStage } from "@/components/three/PieceStage";
import { KingHunt } from "@/components/sections/KingHunt";
import { Intro } from "@/components/sections/Intro";
import { Record } from "@/components/sections/Record";
import { Brilliant } from "@/components/sections/Brilliant";
import { Method } from "@/components/sections/Method";
import { Programs } from "@/components/sections/Programs";
import { Puzzles } from "@/components/sections/Puzzles";
import { Contact } from "@/components/sections/Contact";
import { Footer } from "@/components/sections/Footer";
import { CheckerSeam } from "@/components/ui/CheckerSeam";

/**
 * The page is one game: light and dark squares alternate down the page.
 * Opening (hero, piece by piece, the king hunt, intro) → Middlegame (record, brilliant
 * moves, method) → Endgame (programs, puzzles) → Checkmate (contact).
 * Voices appears only when real testimonials exist in content.ts.
 */
export default function Home() {
  return (
    <>
      <PieceStage />
      <Hero />
      <Ladder />
      <CheckerSeam from="light" to="dark" />
      <KingHunt />
      <CheckerSeam from="dark" to="light" />
      <Intro />
      <CheckerSeam from="light" to="dark" />
      <Record />
      <CheckerSeam from="dark" to="light" />
      <Brilliant />
      <CheckerSeam from="light" to="dark" />
      <Method />
      <CheckerSeam from="dark" to="light" />
      <Programs />
      <CheckerSeam from="light" to="light" />
      <Puzzles />
      <CheckerSeam from="light" to="dark" />
      <Contact />
      <Footer />
    </>
  );
}
