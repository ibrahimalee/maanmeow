import Image from "next/image";
import { intro, nav, photos, sectionIds } from "@/content";
import { Coordinates } from "@/components/ui/Coordinates";
import { MosaicReveal, SplitReveal } from "@/components/ui/Reveal";
import { ScrollLink } from "@/components/ui/ScrollLink";

/** Opening, continued: who he is and how lessons work. */
export function Intro() {
  return (
    <section id={sectionIds.intro} data-surface="light" aria-labelledby="intro-title" className="sq-light frame relative pb-28 pt-[calc(var(--nav-h)+4rem)] md:pb-40">
      <Coordinates />
      <div className="board-grid gap-y-12">
        <div className="col-span-8 md:col-span-3 md:row-span-2">
          <MosaicReveal className="duo aspect-[4/5] w-full max-md:w-[78%]">
            <Image src={photos.atTheBoard.src} alt={photos.atTheBoard.alt} fill sizes="(min-width: 768px) 34vw, 78vw" className="object-cover object-[62%_88%]" />
          </MosaicReveal>
          <p className="mono mt-3 flex justify-between text-[color:var(--graphite)] max-md:w-[78%]">
            <span>Fig. 1 // The board, the hand, the decision</span>
            <span>Islamabad</span>
          </p>
        </div>

        <div className="col-span-8 md:col-span-5 md:col-start-4 md:pl-[calc(100%/5*0.4)]">
          <p className="mono flex items-center gap-3 text-[color:var(--accent)]">
            <span className="sq-bullet" /> {intro.kicker}
          </p>
          <SplitReveal id="intro-title" className="display mt-6 text-[clamp(2.4rem,5.2vw,5.4rem)] leading-[0.95]">
            {intro.lead}
          </SplitReveal>
          <p className="mt-8 max-w-[52ch] text-[17px] leading-relaxed text-[color:var(--graphite)] md:text-[19px]">{intro.body}</p>
        </div>

        <div className="col-span-8 md:col-span-5 md:col-start-4 md:pl-[calc(100%/5*0.4)]">
          <dl className="ruled border-t border-[color:var(--line)]">
            {intro.facts.map((f, i) => (
              <div key={f.k} className="grid grid-cols-[2.2rem_8rem_1fr] items-baseline border-b border-[color:var(--line)] py-3 md:grid-cols-[3rem_11rem_1fr]">
                <span className="mono text-[color:var(--brass)]">{i + 1}.</span>
                <dt className="mono text-[color:var(--graphite)]">{f.k}</dt>
                <dd className="text-[17px]">{f.v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
            <ScrollLink target={nav.cta.target} className="btn-accent">
              <span className="btn-sq" aria-hidden="true" />
              {nav.cta.label}
            </ScrollLink>
            <ScrollLink target={sectionIds.programs} className="draw-line">
              See the programs
            </ScrollLink>
          </div>
        </div>
      </div>
    </section>
  );
}
