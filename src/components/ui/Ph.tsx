import { isPlaceholder } from "@/content";

/** Renders content text; marks [PLACEHOLDERS] with a dashed outline in development. */
export function Ph({ children }: { children: string }) {
  if (process.env.NODE_ENV !== "production" && isPlaceholder(children)) {
    return (
      <span className="ph-mark" title="Placeholder: fill in src/content.ts">
        {children}
      </span>
    );
  }
  return <>{children}</>;
}
