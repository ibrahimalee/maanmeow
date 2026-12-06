import type { ReactNode } from "react";
import { Coordinates } from "./Coordinates";

/** Temporary frame for sections built in later phases. */
export function SectionShell({
  id,
  surface,
  label,
  title,
  phase,
  minH = "min-h-[110svh]",
  children,
}: {
  id: string;
  surface: "light" | "dark";
  label: string;
  title: ReactNode;
  phase: number;
  minH?: string;
  children?: ReactNode;
}) {
  return (
    <section
      id={id}
      data-surface={surface}
      aria-labelledby={`${id}-title`}
      className={`${surface === "light" ? "sq-light" : "sq-dark on-ink"} ${minH} frame pb-24 pt-[calc(var(--nav-h)+5rem)]`}
    >
      <Coordinates />
      <div className="board-grid">
        <p className="mono col-span-8 opacity-60 md:col-span-2">{label}</p>
        <h2 id={`${id}-title`} className="display col-span-8 mt-6 text-[clamp(3rem,9vw,9rem)] md:col-span-6 md:col-start-3 md:mt-0">
          {title}
        </h2>
        <div className="col-span-8 mt-10 md:col-span-5 md:col-start-3">
          {children}
          <p className="mono mt-8 opacity-50">[Built in phase {phase}]</p>
        </div>
      </div>
    </section>
  );
}
