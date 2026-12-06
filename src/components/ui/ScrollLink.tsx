"use client";
import type { ReactNode } from "react";
import { scrollToId } from "@/lib/scroll";

/** In-page link: real href for no-JS, Lenis-aware scroll with JS. */
export function ScrollLink({
  target,
  children,
  className,
  onNavigate,
  ...rest
}: {
  target: string;
  children: ReactNode;
  className?: string;
  onNavigate?: () => void;
  "aria-label"?: string;
}) {
  return (
    <a
      href={`#${target}`}
      className={className}
      onClick={(e) => {
        e.preventDefault();
        onNavigate?.();
        scrollToId(target);
        history.replaceState(null, "", `#${target}`);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
