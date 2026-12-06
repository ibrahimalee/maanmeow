"use client";
import { useEffect, useState } from "react";
import { nav, person, sectionIds } from "@/content";
import { Monogram } from "@/components/ui/Monogram";
import { ScrollLink } from "@/components/ui/ScrollLink";
import { TextRoll } from "@/components/ui/TextRoll";
import { Magnetic } from "@/components/ui/Magnetic";
import { MobileMenu } from "./MobileMenu";
import { ChessClock } from "./ChessClock";

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <>
      <header
        className={`chrome-top fixed inset-x-0 top-0 z-50 h-[var(--nav-h)] border-b transition-[background-color,border-color] ${
          scrolled ? "bg-[color:var(--chrome-bg)]" : "border-transparent bg-transparent"
        }`}
      >
        <nav aria-label="Main" className="flex h-full items-center justify-between pl-[var(--gutter)] pr-[var(--gutter)]">
          <ScrollLink target={sectionIds.hero} className="flex items-center gap-3" aria-label={`${person.fullName}, back to top`}>
            <Monogram size={30} />
            <span className="mono hidden opacity-70 sm:inline">{person.fullName}</span>
          </ScrollLink>

          <div className="hidden items-center gap-8 md:flex">
            <ul className="flex items-center gap-7">
              {nav.items.map((item) => (
                <li key={item.target}>
                  <ScrollLink target={item.target} className="roll-host mono flex gap-1">
                    <span className="opacity-50">{item.n}.</span>
                    <TextRoll>{item.label}</TextRoll>
                  </ScrollLink>
                </li>
              ))}
            </ul>
            <Magnetic>
              <ScrollLink target={nav.cta.target} className="btn-accent">
                <span className="btn-sq" aria-hidden="true" />
                {nav.cta.label}
              </ScrollLink>
            </Magnetic>
          </div>

          <div className="flex items-center gap-5 md:hidden">
            <ChessClock compact />
            <button
              type="button"
              className="mono flex h-11 items-center gap-2"
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen(true)}
            >
              <span className="grid grid-cols-2 gap-[2px]" aria-hidden="true">
                {[0, 1, 2, 3].map((i) => (
                  <span key={i} className={`h-[5px] w-[5px] ${i === 1 || i === 2 ? "bg-current" : "border border-current"}`} />
                ))}
              </span>
              Menu
            </button>
          </div>
        </nav>
      </header>
      <MobileMenu open={open} onClose={() => setOpen(false)} />
    </>
  );
}
