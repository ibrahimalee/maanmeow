"use client";
import { useEffect, useRef } from "react";

/**
 * 12px square cursor with lerp follow.
 * - over links/buttons: square outline with a centre dot (a legal-move marker)
 * - over [data-square] elements (boards): shows the square name, e.g. "h3"
 * Fine pointers only; touch devices keep the native behaviour.
 */
export function Cursor() {
  const root = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!fine.matches) return;
    const el = root.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.documentElement.classList.add("has-cursor");

    let x = -100, y = -100, cx = -100, cy = -100;
    let raf = 0;
    let state = "";
    let visible = false;

    const setState = (s: string, sq = "") => {
      if (label.current && label.current.textContent !== sq) label.current.textContent = sq;
      if (s !== state) {
        state = s;
        el.dataset.state = s;
      }
    };

    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (!visible) {
        visible = true;
        cx = x;
        cy = y;
        el.style.opacity = "1";
      }
      const t = e.target as Element | null;
      const sq = t?.closest?.("[data-square]");
      if (sq) return setState("square", sq.getAttribute("data-square") ?? "");
      const hot = t?.closest?.("a, button, [role='button'], label, select, input, textarea, [data-cursor='link']");
      setState(hot ? "link" : "");
    };
    const onLeave = () => {
      visible = false;
      el.style.opacity = "0";
    };
    const onDown = () => el.classList.add("is-down");
    const onUp = () => el.classList.remove("is-down");

    const tick = () => {
      const k = reduce ? 1 : 0.22;
      cx += (x - cx) * k;
      cy += (y - cy) * k;
      el.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  return (
    <div ref={root} className="az-cursor" aria-hidden="true" style={{ opacity: 0 }}>
      <span className="az-cursor__box" />
      <span className="az-cursor__dot" />
      <span ref={label} className="az-cursor__label mono" />
      <style>{`
        .az-cursor{position:fixed;left:0;top:0;z-index:100;pointer-events:none;mix-blend-mode:difference;transition:opacity .3s var(--ease-expo);}
        .az-cursor__box{position:absolute;left:-6px;top:-6px;width:12px;height:12px;background:var(--ivory);transition:transform .45s var(--ease-expo),background-color .3s,box-shadow .3s;}
        .az-cursor__dot{position:absolute;left:-2px;top:-2px;width:4px;height:4px;background:var(--ivory);transform:scale(0);transition:transform .35s var(--ease-expo);}
        .az-cursor__label{position:absolute;left:14px;top:10px;color:var(--ivory);font-size:11px;letter-spacing:.08em;text-transform:lowercase;opacity:0;transition:opacity .2s;}
        .az-cursor[data-state="link"] .az-cursor__box{transform:scale(3);background:transparent;box-shadow:inset 0 0 0 .5px var(--ivory);}
        .az-cursor[data-state="link"] .az-cursor__dot{transform:scale(1);}
        .az-cursor[data-state="square"] .az-cursor__box{transform:scale(.6);}
        .az-cursor[data-state="square"] .az-cursor__label{opacity:1;}
        .az-cursor.is-down .az-cursor__box{transform:scale(.7);}
        .az-cursor.is-down[data-state="link"] .az-cursor__box{transform:scale(2.4);}
      `}</style>
    </div>
  );
}
