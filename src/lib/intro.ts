"use client";

/**
 * Hand-off between the preloader and the hero.
 * The preloader calls `startIntro()` as its squares begin to flip away; the
 * hero (and the 3D king) subscribe with `onIntro()`. If there is no preloader
 * (repeat visit in the session, reduced motion) the intro starts at once.
 */
let started = false;
const subs = new Set<() => void>();

export function startIntro() {
  if (started) return;
  started = true;
  subs.forEach((f) => f());
  subs.clear();
}

export function onIntro(fn: () => void): () => void {
  if (started) {
    fn();
    return () => {};
  }
  subs.add(fn);
  return () => subs.delete(fn);
}

export function hasPreloader(): boolean {
  return document.documentElement.classList.contains("preload");
}
