import { FILES, RANKS } from "@/lib/chess/game";

/**
 * Faint board coordinates framing a section: files a–h across the top on the
 * 8-column grid, ranks down the left edge. Decorative, hidden from AT.
 */
export function Coordinates({
  orientation = "w",
  ranks = true,
  className = "",
}: {
  orientation?: "w" | "b";
  ranks?: boolean;
  className?: string;
}) {
  const files = orientation === "w" ? FILES : [...FILES].reverse();
  const rankList = orientation === "w" ? [...RANKS].reverse() : [...RANKS];
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 select-none ${className}`}>
      <div className="frame absolute inset-x-0 top-[calc(var(--nav-h)+0.5rem)]">
        <div className="board-grid mono text-[10px] normal-case opacity-40" style={{ color: "var(--brass)" }}>
          {files.map((f) => (
            <span key={f} className="pl-1">
              {f}
            </span>
          ))}
        </div>
      </div>
      {ranks && (
        <div className="absolute bottom-0 left-0 top-[calc(var(--nav-h)+2.5rem)] hidden w-[var(--gutter)] flex-col justify-between py-8 md:flex">
          {rankList.map((r) => (
            <span key={r} className="mono text-center text-[10px] opacity-40" style={{ color: "var(--brass)" }}>
              {r}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
