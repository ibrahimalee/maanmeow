"use client";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText);
  gsap.defaults({ ease: "expo.out", duration: 1 });
}

/** Motion tokens, mirrored from CSS. Never linear. */
export const EASE = {
  expo: "expo.out", // cubic-bezier(0.16, 1, 0.3, 1) entrances
  quart: "power4.inOut", // ≈ cubic-bezier(0.76, 0, 0.24, 1) transitions
  settle: "back.out(1.6)", // a piece set down by hand: tiny overshoot
} as const;

export { gsap, ScrollTrigger, SplitText };
