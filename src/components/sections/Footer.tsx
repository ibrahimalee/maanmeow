"use client";
import { useEffect, useState } from "react";
import { links, linkSets, person, sectionIds } from "@/content";
import { SiteLink } from "@/components/ui/SiteLink";
import { ScrollLink } from "@/components/ui/ScrollLink";

function IslamabadTime() {
  const [t, setT] = useState("--:--");
  useEffect(() => {
    const f = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false, timeZone: person.timeZone });
    const tick = () => setT(f.format(new Date()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="tabular-nums">
      {person.city} {t} {person.timeZoneLabel}
    </span>
  );
}

export function Footer() {
  return (
    <footer data-surface="light" className="sq-light relative overflow-hidden pb-[calc(4rem+env(safe-area-inset-bottom))] pt-16 md:pb-0">
      <div className="frame">
        <div className="mono flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-b border-[color:var(--line)] pb-6">
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {linkSets.footer.map((k) => (
              <li key={k}>
                <SiteLink to={k} className="draw-line">
                  {links[k].label}
                </SiteLink>
              </li>
            ))}
          </ul>
          <ScrollLink target={sectionIds.hero} className="draw-line text-[color:var(--accent)]">
            Return to move 1
          </ScrollLink>
        </div>
        <div className="mono flex flex-wrap justify-between gap-4 py-6 text-[color:var(--graphite)]">
          <span>
            © {new Date().getFullYear()} // {person.city} // GG WP
          </span>
          <IslamabadTime />
        </div>
      </div>
      <p className="footer-name display -mb-[0.2em] select-none whitespace-nowrap pl-[var(--gutter)] leading-[0.9]" aria-hidden="true">
        {person.firstName} <em>{person.lastName}</em>
      </p>
      <style>{`.footer-name{font-size:calc((100vw - var(--rail) - var(--gutter) * 2) / 7.2)}`}</style>
    </footer>
  );
}
