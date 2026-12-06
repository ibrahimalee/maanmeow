/**
 * AZ monogram: a square crest. The A's right leg and the Z's diagonal cross
 * like two lines of attack; the h8 corner square is filled in oxblood.
 * The same paths are used for the favicon (src/app/icon.svg).
 */
export function Monogram({ size = 32, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <rect x="0.75" y="0.75" width="30.5" height="30.5" stroke="currentColor" strokeWidth="1.5" />
      <rect x="25" y="1.5" width="5.5" height="5.5" fill="var(--accent)" />
      <path d="M5.5 25.5 L11.25 7 L17 25.5 M7.9 18.6 H14.6" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="miter" />
      <path d="M14.5 9 H24.5 L14.5 25.5 H26.5" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="miter" />
    </svg>
  );
}
