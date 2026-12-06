import type { Metadata, Viewport } from "next";
import "./globals.css";
import { fontVars } from "@/lib/fonts";
import { links, linkSets, person, seo, isPlaceholder } from "@/content";
import { Nav } from "@/components/global/Nav";
import { Cursor } from "@/components/global/Cursor";
import { SmoothScroll } from "@/components/global/SmoothScroll";
import { ScrollDirector } from "@/components/global/ScrollDirector";
import { ScoresheetRail } from "@/components/global/ScoresheetRail";
import { MobileBar } from "@/components/global/MobileBar";
import { TabTitle } from "@/components/global/TabTitle";
import { Preloader } from "@/components/global/Preloader";
import { headScript } from "@/lib/headScript";

const siteUrl = isPlaceholder(seo.siteUrl) ? "http://localhost:3000" : seo.siteUrl;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: seo.title,
  description: seo.description,
  applicationName: person.fullName,
  authors: [{ name: person.fullName }],
  openGraph: {
    type: "profile",
    title: seo.title,
    description: seo.description,
    siteName: person.fullName,
    locale: "en_PK",
  },
  twitter: { card: "summary_large_image", title: seo.title, description: seo.description },
};

export const viewport: Viewport = {
  themeColor: "#0F0E0C",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${siteUrl}/#person`,
      name: person.fullName,
      alternateName: person.handle,
      jobTitle: person.role,
      email: links.email.display,
      telephone: "+923110797777",
      address: { "@type": "PostalAddress", addressLocality: person.city, addressCountry: "PK" },
      sameAs: linkSets.sameAs.map((k) => links[k].href),
    },
    {
      "@type": "Service",
      serviceType: "Chess coaching",
      name: `Chess lessons with ${person.fullName}`,
      provider: { "@id": `${siteUrl}/#person` },
      areaServed: [{ "@type": "City", name: person.city }, "Online"],
      url: siteUrl,
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontVars} data-top="light" data-mid="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: headScript }} />
        <link rel="preload" href="/images/king.webp" as="image" type="image/webp" />
      </head>
      <body>
        <a
          href="#main"
          className="mono sr-only z-[200] bg-[color:var(--accent)] px-4 py-3 text-[color:var(--ivory)] focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
        >
          Skip to content
        </a>
        <Preloader />
        <SmoothScroll />
        <ScrollDirector />
        <TabTitle />
        <Nav />
        <ScoresheetRail />
        <main id="main">{children}</main>
        <MobileBar />
        <Cursor />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  );
}
