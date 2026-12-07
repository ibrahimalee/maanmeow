"use client";
import { useEffect, useRef } from "react";
import { credentials, linkSets, links, nav, person, photos, sectionIds } from "@/content";
import { gsap, SplitText } from "@/lib/gsap";
import { onIntro } from "@/lib/intro";
import { Coordinates } from "@/components/ui/Coordinates";
import { Magnetic } from "@/components/ui/Magnetic";
import { ScrollLink } from "@/components/ui/ScrollLink";
import { SiteLink } from "@/components/ui/SiteLink";
import { HeroKing } from "@/components/three/HeroKing";
import Image from "next/image";

/**
 * 01. OPENING
 * Name in two lines (roman / italic) revealed through line masks; the king
 * rises onto its square on the h-file; a stamp draws its own border.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const name = el.querySelector<HTMLElement>(".hero-name")!;
    const fades = el.querySelectorAll<HTMLElement>("[data-rise]");
    const photo = el.querySelector<HTMLElement>("[data-photo]");
    const photoImg = photo!.querySelector("img")!;
    const stamp = el.querySelector<SVGRectElement>(".stamp-border");
    const stampText = el.querySelector<HTMLElement>(".stamp-text");
    const stampBox = el.querySelector<HTMLElement>(".hero-stamp");

    if (reduce) {
      gsap.set([name, stampBox, ...fades, stampText], { autoAlpha: 1 });
      if (stamp) gsap.set(stamp, { strokeDashoffset: 0 });
      return;
    }

    let split: SplitText | null = null;
    const ctx = gsap.context(() => {
      split = SplitText.create(name, { type: "lines,chars", mask: "lines", linesClass: "hero-line", aria: "auto" });
      gsap.set([name, stampBox], { autoAlpha: 1 });
      gsap.set(split.chars, { yPercent: 118 });
      gsap.set(fades, { autoAlpha: 0, y: 18 });
      gsap.set(photo, { clipPath: "inset(100% 0% 0% 0%)" });
      gsap.set(photoImg, { scale: 1.18 });
      gsap.set(stampText, { autoAlpha: 0 });
    }, el);

    const off = onIntro(() => {
      ctx.add(() => {
        const tl = gsap.timeline({ defaults: { ease: "expo.out" }, delay: 0.15 });
        tl.to(split!.chars, {
          yPercent: 0,
          duration: 1.5,
          stagger: (i: number) => (i < person.firstName.length ? i * 0.028 : 0.16 + (i - person.firstName.length) * 0.035),
        })
          .to(photo, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "expo.inOut" }, 0)
          .to(photoImg, { scale: 1, duration: 2.2, ease: "expo.out" }, 0.3)
          .to(fades, { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.07 }, 0.75)
          .to(stamp, { strokeDashoffset: 0, duration: 1.4, ease: "power4.inOut" }, 0.9)
          .to(stampText, { autoAlpha: 1, duration: 0.6, ease: "power2.out" }, 1.6)
          .add(() => split?.revert()); // clean DOM once the name has landed
      });
    });

    return () => {
      off();
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={root}
      id={sectionIds.hero}
      data-surface="light"
      aria-labelledby="hero-title"
      className="hero sq-light frame relative flex min-h-[100svh] flex-col overflow-hidden pb-[calc(4.5rem+env(safe-area-inset-bottom))] pt-[calc(var(--nav-h)+3rem)] md:pb-10"
    >
      <Coordinates />

      {/* The king, standing on a square of the h-file */}
      <HeroKing heroId={sectionIds.hero} className="hero-king absolute" />

      {/* HEC stamp: a square seal, top-left on the a-file */}
      <div className="hero-stamp absolute" data-intro>
        <svg className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
          <rect
            className="stamp-border"
            x="0.5"
            y="0.5"
            style={{ width: "calc(100% - 1px)", height: "calc(100% - 1px)" }}
            pathLength={1}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="1"
            strokeDasharray="1"
            strokeDashoffset="1"
          />
        </svg>
        <p className="stamp-text mono relative flex h-full flex-col justify-between p-3 text-[10px] leading-[1.35] text-[color:var(--accent)]">
          <span>
            HEC
            <br />
            Inter-uni
          </span>
          <span className="display whitespace-nowrap text-[34px] normal-case leading-none tracking-[-0.04em] md:text-[44px]">
            Top <em>3</em>
          </span>
        </p>
      </div>

      {/* His photograph: fills the space above the name, which overlaps its lower edge */}
      <div className="board-grid min-h-0 flex-1 pt-[7.5rem] md:pt-2">
        <figure className="hero-photo relative col-span-6 min-h-[180px] overflow-hidden md:col-span-3 md:col-start-2" data-photo>
          <Image
            src={photos.atTheBoard.src}
            alt={photos.atTheBoard.alt}
            fill
            priority
            sizes="(min-width: 768px) 30vw, 75vw"
            className="photo-warm object-cover object-[38%_30%] md:object-[50%_32%]"
          />
          <figcaption className="mono absolute left-0 top-0 bg-[color:var(--ivory)] px-2 py-1 text-[10px] max-md:hidden">
            Fig. 0 // At the board, Islamabad
          </figcaption>
        </figure>
      </div>

      <div className="relative z-10 board-grid">
        <h1 id="hero-title" className="display hero-name col-span-8" data-intro>
          <span className="block">{person.firstName}</span>{" "}
          <em className="hero-last block">{person.lastName}</em>
        </h1>
      </div>

      <div className="relative z-10 board-grid mt-8 items-end gap-y-6 md:mt-10">
        <p className="mono col-span-8 md:col-span-4" data-rise>
          {credentials.heroLine.map((t, i) => (
            <span key={t}>
              <span className="whitespace-nowrap">
                {t}
                {i < credentials.heroLine.length - 1 && <span className="px-2 opacity-40">//</span>}
              </span>{" "}
            </span>
          ))}
        </p>

        <div className="col-span-8 flex flex-wrap items-center gap-x-8 gap-y-5 md:col-span-4 md:justify-end" data-rise>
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

        <ul className="mono col-span-6 flex gap-3 text-[color:var(--graphite)] md:col-span-4" data-rise aria-label="Find me on">
          {linkSets.heroRow.map((k, i) => (
            <li key={k} className="flex gap-3">
              {i > 0 && <span aria-hidden="true">/</span>}
              <SiteLink to={k} className="draw-line text-[color:var(--ink)]">
                {links[k].label}
              </SiteLink>
            </li>
          ))}
        </ul>

        {/* Scroll cue: a pawn steps forward, forever */}
        <p className="mono col-span-2 flex items-center justify-end gap-3 md:col-span-4" data-rise aria-hidden="true">
          <span className="scroll-cue" />
          1. b3 d5
        </p>
      </div>

      <style>{`
        /* Desktop: 13vw keeps the h-file free for the king.
           Phones: "Abdulrehman" fills the content width exactly
           (--k = measured width of the word in em). */
        .hero-name{--k:4.37;font-size:calc((100vw - var(--rail) - var(--gutter) * 2) / var(--k));}
        @media (min-width:768px){.hero-name{font-size:min(13vw, calc((100vw - var(--rail) - var(--gutter) * 2) / var(--k)));}}
        .hero-last{padding-left:calc(100% / 8 * 2)}
        .hero-name .hero-line{padding:0 .12em .06em 0;margin:0 -.12em -.06em 0}

        /* the king: phones above the name, desktop on the right files */
        .hero-king{z-index:5;right:calc(var(--gutter) - 9vw);top:calc(var(--nav-h) + 9.5rem);height:calc(100svh - var(--nav-h) - 29rem);max-height:300px;}
        .hero-photo{margin-bottom:-6vw}
        @media (min-width:768px){.hero-photo{margin-bottom:-2.2vw}}
        @media (min-width:768px){
          .hero-king{right:calc(var(--gutter) + var(--rail) - 3vw);top:auto;bottom:7.5rem;height:min(74svh, 760px);max-height:none;}
        }

        .hero-stamp{left:var(--gutter);top:calc(var(--nav-h) + 2.75rem);width:104px;height:104px;}
        @media (max-width:767px){.hero-stamp{width:88px;height:88px}}

        .scroll-cue{position:relative;display:inline-block;width:10px;height:20px;border:1px solid currentColor;border-width:1px 1px 1px 1px}
        .scroll-cue::after{content:"";position:absolute;left:2px;right:2px;height:4px;bottom:2px;background:var(--accent);animation:pawnStep 2.4s cubic-bezier(.76,0,.24,1) infinite}
        @keyframes pawnStep{0%,20%{transform:translateY(0)}45%,75%{transform:translateY(-10px)}100%{transform:translateY(0);opacity:1}}

        html.js:not(.reveal-all) .hero [data-intro]{visibility:hidden}
      `}</style>
    </section>
  );
}
