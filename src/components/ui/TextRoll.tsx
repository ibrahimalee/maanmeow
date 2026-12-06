/** Hover text-roll: the line slides up and is replaced by itself in accent.
 *  Put `roll-host` on the interactive parent. */
export function TextRoll({ children }: { children: string }) {
  return (
    <span className="roll">
      <span>{children}</span>
      <span aria-hidden="true">{children}</span>
    </span>
  );
}
