import type { AnchorHTMLAttributes, ReactNode } from "react";
import { links, type LinkKey } from "@/content";

type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  /** A key of `links` in content.ts, or a raw href (e.g. a WhatsApp message link). */
  to: LinkKey | (string & {});
  children?: ReactNode;
};

/** Every outbound link goes through here: new tab + noopener noreferrer for external URLs. */
export function SiteLink({ to, children, ...rest }: Props) {
  const entry = (links as Record<string, (typeof links)[LinkKey]>)[to];
  const href = entry ? entry.href : to;
  const external = /^https?:\/\//.test(href);
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      {...rest}
    >
      {children ?? entry?.label}
      {external && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  );
}
