"use client";
import { links, nav } from "@/content";
import { SiteLink } from "@/components/ui/SiteLink";
import { ScrollLink } from "@/components/ui/ScrollLink";

/** Phone: WhatsApp and Book a lesson always one thumb away. */
export function MobileBar() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-2 border-t border-[color:var(--line)] bg-[color:var(--ivory)] pb-[env(safe-area-inset-bottom)] md:hidden">
      <SiteLink to="whatsapp" className="mono flex h-14 items-center justify-center gap-2 text-[color:var(--ink)]">
        <span className="sq-bullet" aria-hidden="true" style={{ color: "var(--brass)" }} />
        {links.whatsapp.label}
      </SiteLink>
      <ScrollLink target={nav.cta.target} className="mono flex h-14 items-center justify-center gap-2 bg-[color:var(--accent)] text-[color:var(--ivory)]">
        <span className="sq-bullet" aria-hidden="true" />
        {nav.cta.label}
      </ScrollLink>
    </div>
  );
}
