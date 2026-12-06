import { credentials, games, linkSets, links, nav, person, sectionIds } from "@/content";
import { Coordinates } from "@/components/ui/Coordinates";
import { Magnetic } from "@/components/ui/Magnetic";
import { ScrollLink } from "@/components/ui/ScrollLink";
import { SiteLink } from "@/components/ui/SiteLink";
import { SectionShell } from "@/components/ui/SectionShell";
import { Ph } from "@/components/ui/Ph";

/**
 * PHASE 1 — tokens, grid, global chrome, content model.
 * The hero is laid out statically here; phase 2 adds the preloader,
 * SplitText reveals and the 3D king. Other sections are shells so the
 * scoresheet rail, nav and surface switching can be reviewed end to end.
 */
export default function Home() {
  const a = games.kingHunt;
  return (
    <>
      {/* 01 OPENING ------------------------------------------------------ */}
      <section
        id={sectionIds.hero}
        data-surface="light"
        aria-labelledby="hero-title"
        className="sq-light frame relative flex min-h-[100svh] flex-col pb-[calc(3.5rem+env(safe-area-inset-bottom))] pt-[calc(var(--nav-h)+3.5rem)] md:pb-10"
      >
        <Coordinates />

        <div className="board-grid mt-auto">
          <h1 id="hero-title" className="display hero-name col-span-8">
            <span className="block">{person.firstName}</span>
            <em className="block pl-[calc(100%/8*3)] max-md:pl-[calc(100%/8*2)]">{person.lastName}</em>
          </h1>
        </div>

        <div className="board-grid mt-8 items-end gap-y-8 md:mt-10">
          <p className="mono col-span-8 md:col-span-4">
            {credentials.heroLine.map((t, i) => (
              <span key={t}>
                {i > 0 && <span className="px-2 opacity-40">//</span>}
                {t}
              </span>
            ))}
          </p>

          <div className="col-span-8 flex flex-wrap items-center gap-x-8 gap-y-5 md:col-span-4 md:justify-end">
            <Magnetic>
              <ScrollLink target={nav.cta.target} className="btn-accent">
                <span className="btn-sq" aria-hidden="true" />
                {nav.cta.label}
              </ScrollLink>
            </Magnetic>
            <ScrollLink target={sectionIds.board} className="draw-line text-[15px]">
              Watch my king hunt
            </ScrollLink>
          </div>

          <ul className="mono col-span-8 flex gap-3 text-[color:var(--graphite)] md:col-span-4">
            {linkSets.heroRow.map((k, i) => (
              <li key={k} className="flex gap-3">
                {i > 0 && <span aria-hidden="true">/</span>}
                <SiteLink to={k} className="draw-line text-[color:var(--ink)]">
                  {links[k].label}
                </SiteLink>
              </li>
            ))}
          </ul>

          <p className="mono col-span-8 flex items-center gap-3 md:col-span-4 md:justify-end" aria-hidden="true">
            <span className="inline-block h-[9px] w-[9px] border border-current" />
            1. b3 d5
          </p>
        </div>

        {/* HEC stamp, top right on the h-file */}
        <div className="absolute right-[calc(var(--gutter)+var(--rail))] top-[calc(var(--nav-h)+3rem)] hidden md:block">
          <div className="mono border border-[color:var(--accent)] px-3 py-2 text-center text-[10px] leading-[1.5] text-[color:var(--accent)]">
            {credentials.hec.stamp.split(" ").slice(0, 2).join(" ")}
            <br />
            {credentials.hec.stamp.split(" ").slice(2).join(" ")}
          </div>
        </div>

        <style>{`
          /* Phones: "Abdulrehman" fills the content width exactly.
             --k = measured width of the word in em (Instrument Serif, -0.035em tracking).
             Desktop: 15vw, leaving the h-file free for the king. */
          .hero-name{--k:4.37;font-size:calc((100vw - var(--rail) - var(--gutter) * 2) / var(--k));}
          @media (min-width:768px){.hero-name{font-size:min(15vw, calc((100vw - var(--rail) - var(--gutter) * 2) / var(--k)));}}
        `}</style>
      </section>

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
