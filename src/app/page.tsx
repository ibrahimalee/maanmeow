import { games, linkSets, links, person, sectionIds } from "@/content";
import { Hero } from "@/components/sections/Hero";
import { SiteLink } from "@/components/ui/SiteLink";
import { SectionShell } from "@/components/ui/SectionShell";
import { Ph } from "@/components/ui/Ph";

/**
 * Sections still marked as shells are built in later phases.
 */
export default function Home() {
  const a = games.kingHunt;
  return (
    <>
      {/* 01 OPENING ------------------------------------------------------ */}
      <Hero />

      {/* 02 THE BOARD ------------------------------------------------------ */}
      <SectionShell
        id={sectionIds.board}
        surface="dark"
        label={`${a.opponent.toUpperCase()} VS MAANZAHEER // ${a.result}`}
        title={
          <>
            The king <em>hunt</em>
          </>
        }
        phase={3}
        minH="min-h-[320svh]"
      >
        <p className="text-[color:var(--color-ash)]">
          Pinned board, scroll-played move by move. While this section is on screen the scoresheet switches to
          ANALYSIS and follows the board.
        </p>
      </SectionShell>

      {/* 03 RECORD --------------------------------------------------------- */}
      <SectionShell id={sectionIds.record} surface="light" label="Middlegame // Record" title={<>The <em>record</em></>} phase={4}>
        <p>
          2000+ on Chess.com (<Ph>{person.ratingType}</Ph>). Captain, <Ph>{person.university}</Ph> chess team. Top 3,
          All Pakistan 17th HEC Inter-University Chess Championship.
        </p>
      </SectionShell>

      {/* 04 BRILLIANT ------------------------------------------------------ */}
      <SectionShell id={sectionIds.brilliant} surface="dark" label="Middlegame // His games" title={<>Moves worth a double <em>exclamation.</em></>} phase={4} />

      {/* 05 METHOD --------------------------------------------------------- */}
      <SectionShell id={sectionIds.method} surface="light" label="Middlegame // Method" title={<>How I <em>coach</em></>} phase={5} />

      {/* 06 PROGRAMS ------------------------------------------------------- */}
      <SectionShell id={sectionIds.programs} surface="dark" label="Endgame // Programs" title={<>Lessons, <em>by level</em></>} phase={5} />

      {/* 07 PUZZLES -------------------------------------------------------- */}
      <SectionShell id={sectionIds.puzzles} surface="light" label="Endgame // Puzzles" title={<>Your <em>turn</em></>} phase={5} />

      {/* 09 CONTACT -------------------------------------------------------- */}
      <SectionShell id={sectionIds.contact} surface="dark" label="18... Qh1#" title={<>Your <em>move.</em></>} phase={6} minH="min-h-[100svh]">
        <ul className="mono flex flex-col gap-3">
          {linkSets.contact.map((k, i) => (
            <li key={k}>
              <SiteLink to={k} className="draw-line">
                {i + 1}. {links[k].label} {"->"}
              </SiteLink>
            </li>
          ))}
        </ul>
      </SectionShell>
    </>
  );
}
