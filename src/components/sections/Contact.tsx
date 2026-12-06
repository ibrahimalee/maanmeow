"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { contactForm, isPlaceholder, links, linkSets, person, sectionIds, whatsappMessage } from "@/content";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import type { KingInputs } from "@/components/three/KingScene";
import { PieceSvg } from "@/components/board/Pieces";
import { Magnetic } from "@/components/ui/Magnetic";
import { SiteLink } from "@/components/ui/SiteLink";
import { SplitReveal } from "@/components/ui/Reveal";
import { TextRoll } from "@/components/ui/TextRoll";
import { Ph } from "@/components/ui/Ph";

const KingScene = dynamic(() => import("@/components/three/KingScene"), { ssr: false });

/** 09. CHECKMATE — the king from the hero falls; the visitor makes the next move. */
export function Contact() {
  return (
    <section id={sectionIds.contact} data-surface="dark" aria-labelledby="contact-title" className="sq-dark on-ink relative overflow-hidden pb-28 pt-[calc(var(--nav-h)+4rem)] md:pb-24">
      <div className="frame">
        <div className="grid gap-x-10 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          <div>
            <p className="mono text-[color:var(--color-accent-bright)]">18... Qh1#</p>
            <SplitReveal id="contact-title" className="display mt-4 text-[clamp(5rem,15vw,15rem)] leading-[0.82]">
              Your <em>move.</em>
            </SplitReveal>
            <p className="mt-6 max-w-[40ch] text-[color:var(--color-ash)]">
              Tell me your level and what you want to work on. The first conversation is about your games, not a sales pitch.
            </p>
          </div>
          <FallenKing />
        </div>

        <div className="mt-16 grid gap-16 md:mt-24 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:gap-x-10">
          <ol className="border-t border-[color:var(--color-line-inv)]">
            {linkSets.contact.map((k, i) => (
              <li key={k} className="border-b border-[color:var(--color-line-inv)]">
                <Magnetic strength={0.12} className="w-full">
                  <SiteLink to={k} className="roll-host group flex items-baseline justify-between gap-4 py-4 md:py-5">
                    <span className="flex items-baseline gap-4">
                      <span className="mono text-[color:var(--brass)]">{i + 1}.</span>
                      <span className="display text-[clamp(2.4rem,5vw,4.6rem)] leading-none">
                        <TextRoll>{links[k].label}</TextRoll>
                      </span>
                    </span>
                    <span className="mono hidden text-[color:var(--color-ash)] sm:inline">{links[k].display}</span>
                    <span className="mono text-xl transition-transform duration-500 [transition-timing-function:var(--ease-expo)] group-hover:translate-x-2">{"->"}</span>
                  </SiteLink>
                </Magnetic>
              </li>
            ))}
          </ol>
          <BookingForm />
        </div>

        <p className="mono mt-16 flex flex-wrap gap-x-4 text-[color:var(--color-ash)]">
          <span>
            Usually replies within <Ph>{person.replyTime}</Ph>
          </span>
          <span>//</span>
          <span>
            {person.city}, {person.timeZoneLabel}
          </span>
          <span>//</span>
          <span>{person.languages}</span>
        </p>
      </div>
    </section>
  );
}

function FallenKing() {
  const box = useRef<HTMLDivElement>(null);
  const inputs = useRef<KingInputs>({ pointer: { x: 0, y: 0 }, scroll: 0, intro: 1, still: true, fall: 0, noScroll: true });
  const [mode, setMode] = useState<"static" | "3d" | null>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    const low = (nav.hardwareConcurrency ?? 8) <= 4 && (nav.deviceMemory ?? 8) <= 4;
    setMode(reduce || low || nav.connection?.saveData ? "static" : "3d");
    const el = box.current!;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "600px" });
    io.observe(el);
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top 70%",
      onEnter: () => gsap.to(inputs.current, { fall: 1, duration: reduce ? 0.01 : 1.6, ease: "bounce.out", delay: 0.2 }),
      onLeaveBack: () => gsap.to(inputs.current, { fall: 0, duration: 0.8, ease: "power3.inOut" }),
    });
    return () => {
      io.disconnect();
      st.kill();
    };
  }, []);

  return (
    <div ref={box} className="relative mt-10 aspect-[4/3] w-full md:mt-0" aria-hidden="true">
      {mode === "static" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src="/images/king.webp" alt="" className="absolute left-[8%] top-[18%] h-[80%] origin-[70%_92%] rotate-[78deg] object-contain opacity-90" />
      )}
      {mode === "3d" && near && <KingScene inputs={inputs} detail="low" variant="fallen" />}
    </div>
  );
}

function BookingForm() {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [copied, setCopied] = useState(false);
  const label = useRef<HTMLSpanElement>(null);
  const useWhatsApp = isPlaceholder(contactForm.endpoint);

  const scramble = (to: string) => {
    const el = label.current;
    if (!el) return;
    const chars = "abcdefgh12345678KQRBNx+#";
    let frame = 0;
    const id = setInterval(() => {
      frame++;
      el.textContent = to
        .split("")
        .map((c, i) => (c === " " ? " " : i < frame / 2 ? c : chars[Math.floor(Math.random() * chars.length)]))
        .join("");
      if (frame / 2 >= to.length) clearInterval(id);
    }, 30);
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const data = Object.fromEntries(f.entries()) as Record<string, string>;
    setState("sending");
    try {
      if (useWhatsApp) {
        const text = `Hi Abdulrehman, I'd like to book a lesson.\nName: ${data.name}\nContact: ${data.contact}\nLevel: ${data.level}\nGoal: ${data.goal}\nPreferred time: ${data.time}`;
        window.open(whatsappMessage(text), "_blank", "noopener,noreferrer");
      } else {
        const r = await fetch(contactForm.endpoint, { method: "POST", headers: { Accept: "application/json", "Content-Type": "application/json" }, body: JSON.stringify(data) });
        if (!r.ok) throw new Error();
      }
      setState("done");
      scramble(contactForm.success);
    } catch {
      setState("error");
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(links.email.display);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {}
  };

  const field = "w-full border-b border-[color:var(--color-line-inv)] bg-transparent py-3 text-[17px] text-[color:var(--ivory)] placeholder:text-[color:var(--color-ash)]/60 focus:border-[color:var(--ivory)] focus:outline-none";

  return (
    <form onSubmit={submit} className="flex flex-col gap-5" aria-describedby="form-note">
      <p className="mono text-[color:var(--brass)]">Book a lesson</p>
      <label className="block">
        <span className="mono text-[color:var(--color-ash)]">Name</span>
        <input name="name" required autoComplete="name" className={field} />
      </label>
      <label className="block">
        <span className="mono text-[color:var(--color-ash)]">Email or WhatsApp</span>
        <input name="contact" required autoComplete="email" className={field} />
      </label>
      <label className="block">
        <span className="mono text-[color:var(--color-ash)]">Current level</span>
        <select name="level" required defaultValue="" className={`${field} appearance-none`}>
          <option value="" disabled className="text-black">
            Choose one
          </option>
          {contactForm.levels.map((l) => (
            <option key={l} value={l} className="text-black">
              {l}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="mono text-[color:var(--color-ash)]">Goal</span>
        <input name="goal" placeholder="e.g. reach 1500, prepare for a tournament" className={field} />
      </label>
      <label className="block">
        <span className="mono text-[color:var(--color-ash)]">Preferred time</span>
        <input name="time" placeholder="e.g. weekday evenings, PKT" className={field} />
      </label>

      <div className="mt-4 flex flex-wrap items-center gap-6">
        <button type="submit" disabled={state === "sending"} className="btn-accent">
          <span className="relative block h-5 w-5" aria-hidden="true">
            <span className={`absolute inset-0 transition-all duration-700 ${state === "done" ? "scale-50 opacity-0" : ""}`}>
              <PieceSvg type="p" color="w" />
            </span>
            <span className={`absolute inset-0 transition-all duration-700 [transition-timing-function:cubic-bezier(.34,1.8,.5,1)] ${state === "done" ? "" : "translate-y-2 scale-50 opacity-0"}`}>
              <PieceSvg type="q" color="w" />
            </span>
          </span>
          <span ref={label} aria-live="polite">
            {contactForm.submit}
          </span>
        </button>
        <button type="button" onClick={copy} className="mono roll-host">
          <TextRoll>{copied ? "Copied" : "Copy email"}</TextRoll>
        </button>
      </div>
      <p id="form-note" className="mono text-[10px] text-[color:var(--color-ash)]/80">
        {state === "error"
          ? "Something went wrong. Please use WhatsApp or email instead."
          : useWhatsApp
            ? "Sending opens WhatsApp with your details filled in."
            : `Goes straight to ${contactForm.deliversTo}.`}
      </p>
    </form>
  );
}
