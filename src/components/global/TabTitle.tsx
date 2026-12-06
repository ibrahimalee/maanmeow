"use client";
import { useEffect } from "react";
import { seo } from "@/content";

/** "Your move..." when the tab loses focus. */
export function TabTitle() {
  useEffect(() => {
    let original = document.title;
    const onVis = () => {
      if (document.hidden) {
        original = document.title;
        document.title = seo.tabAway;
      } else document.title = original;
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);
  return null;
}
