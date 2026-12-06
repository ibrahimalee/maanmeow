import { person, programs, sectionIds } from "@/content";
import { Coordinates } from "@/components/ui/Coordinates";
import { SiteLink } from "@/components/ui/SiteLink";
import { Ph } from "@/components/ui/Ph";
import { SplitReveal } from "@/components/ui/Reveal";

/** 06. ENDGAME — programs as a tournament pairing sheet. */
export function Programs() {
  return (
    <section id={sectionIds.programs} data-surface="light" aria-labelledby="programs-title" className="sq-light frame relative pb-28 pt-[calc(var(--nav-h)+4rem)] md:pb-36">
      <Coordinates />
      <div className="board-grid items-end gap-y-6">
        <p className="mono col-span-8 text-[color:var(--accent)] md:col-span-2">06 // Endgame</p>
        <SplitReveal id="programs-title" className="display col-span-8 text-[clamp(3rem,8vw,8.5rem)] md:col-span-6">
          Lessons, <em>by level.</em>
        </SplitReveal>
      </div>

      <div className="mt-14 md:mt-20" role="table" aria-label="Coaching programs">
        <div role="row" className="mono hidden grid-cols-[3rem_1.6fr_1.4fr_1fr_0.8fr_6rem] gap-4 border-b border-[color:var(--ink)] pb-3 text-[color:var(--graphite)] lg:grid">
          <span role="columnheader">Bd.</span>
          <span role="columnheader">Program</span>
          <span role="columnheader">Includes</span>
          <span role="columnheader">Length</span>
          <span role="columnheader">Fee</span>
          <span role="columnheader" className="sr-only">Book</span>
        </div>
        {programs.map((p, i) => (
          <div role="row" key={p.name} className="prog group relative grid grid-cols-[2.4rem_1fr] gap-x-4 gap-y-3 border-b border-[color:var(--line)] py-6 lg:grid-cols-[3rem_1.6fr_1.4fr_1fr_0.8fr_6rem] lg:items-center lg:py-7">
            <span role="cell" className="mono relative text-[color:var(--brass)]">{i + 1}.</span>
            <div role="cell" className="relative">
              <p className="display text-[clamp(2rem,3.6vw,3.4rem)] leading-none">{p.name}</p>
              <p className="mt-2 text-[15px] text-[color:var(--graphite)] group-hover:text-[color:var(--color-ash)]">{p.forWho}</p>
            </div>
            <ul role="cell" className="mono relative col-start-2 space-y-1 text-[11px] lg:col-start-auto">
              {p.includes.map((x) => (
                <li key={x} className="flex gap-2">
                  <span className="sq-bullet mt-[0.45em] shrink-0 text-[color:var(--brass)]" aria-hidden="true" />
                  {x}
                </li>
              ))}
            </ul>
            <p role="cell" className="mono relative col-start-2 lg:col-start-auto"><Ph>{p.duration}</Ph></p>
            <p role="cell" className="display relative col-start-2 text-3xl lg:col-start-auto"><Ph>{p.price}</Ph></p>
            <div role="cell" className="relative col-start-2 lg:col-start-auto lg:text-right">
              <SiteLink to={p.book} className="prog-book mono inline-flex items-center gap-2" aria-label={`Book ${p.name} on WhatsApp`}>
                <span className="prog-knight" aria-hidden="true" />
                Book {"->"}
              </SiteLink>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap justify-between gap-4">
        <p className="max-w-[60ch] text-[color:var(--graphite)]">
          Online via {person.lessonPlatforms}, and in person in Islamabad. Prices in <Ph>{person.currency}</Ph>.
        </p>
        <SiteLink to="fiverr" className="mono draw-line">
          Also on Fiverr {"->"}
        </SiteLink>
      </div>

      <style>{`
        .prog::before{content:"";position:absolute;inset:0 calc(var(--gutter) * -0.5);background:var(--ink);transform:scaleX(0);transform-origin:left;transition:transform .7s cubic-bezier(.76,0,.24,1)}
        .prog>*{transition:color .4s}
        @media (hover:hover){
          .prog:hover::before{transform:scaleX(1)}
          .prog:hover{color:var(--ivory)}
          .prog:hover .prog-book{color:var(--color-accent-bright)}
        }
        .prog-knight{width:8px;height:8px;background:currentColor;display:inline-block}
        @media (hover:hover){.prog:hover .prog-knight{animation:knightL .7s cubic-bezier(.76,0,.24,1) both}}
        @keyframes knightL{0%{transform:translate(-40px,-16px)}50%{transform:translate(-40px,0)}100%{transform:translate(0,0)}}
      `}</style>
    </section>
  );
}
