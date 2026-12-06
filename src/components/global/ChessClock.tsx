"use client";
import { useEffect, useRef } from "react";

/**
 * Scroll progress as a chess clock: 10:00 runs down to 00:00 at the bottom of
 * the page, a bar empties beneath it, and the flag falls at zero.
 */
const START = 10 * 60;

function fmt(sec: number) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function ChessClock({ compact = false }: { compact?: boolean }) {
  const time = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    let last = -1;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      const remaining = START * (1 - p);
      const shown = Math.ceil(remaining);
      if (shown !== last && time.current) {
        last = shown;
        time.current.textContent = fmt(shown);
      }
      if (bar.current) bar.current.style.transform = `scaleX(${1 - p})`;
      root.current?.toggleAttribute("data-flag", p > 0.995);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={root} className={`az-clock ${compact ? "az-clock--compact" : ""}`} role="img" aria-label="Page progress, shown as a chess clock">
      <div className="flex items-center justify-between gap-2">
        {!compact && <span className="mono opacity-60">B</span>}
        <span ref={time} className="mono-plain az-clock__time">
          10:00
        </span>
        <span className="az-clock__flag" aria-hidden="true" />
      </div>
      <span className="az-clock__track" aria-hidden="true">
        <span ref={bar} className="az-clock__bar" />
      </span>
      <style>{`
        .az-clock{display:flex;flex-direction:column;gap:6px;}
        .az-clock__time{font-size:20px;letter-spacing:.02em;line-height:1}
        .az-clock--compact .az-clock__time{font-size:12px;letter-spacing:.08em}
        .az-clock__track{display:block;height:2px;position:relative;overflow:hidden}
        .az-clock__track::before{content:"";position:absolute;inset:0;background:currentColor;opacity:.2}
        .az-clock__bar{position:absolute;inset:0;background:currentColor;transform-origin:left;}
        .az-clock__flag{width:7px;height:7px;background:var(--accent);transform-origin:bottom left;transform:rotate(0deg);transition:transform .8s var(--ease-expo)}
        .az-clock[data-flag] .az-clock__flag{transform:rotate(90deg) translateX(3px)}
        .az-clock--compact .az-clock__track{display:none}
      `}</style>
    </div>
  );
}
