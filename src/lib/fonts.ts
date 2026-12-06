import { Instrument_Serif, JetBrains_Mono, Schibsted_Grotesk } from "next/font/google";

/**
 * Fonts are downloaded at build time and self-hosted by next/font (no request
 * to Google from the visitor's browser), with font-display: swap.
 *
 * TEXT FACE: the brief asks for General Sans or Satoshi (Fontshare). Fontshare
 * is not reachable from the build environment, so Schibsted Grotesk stands in.
 * To switch: put Satoshi-Variable.woff2 + Satoshi-VariableItalic.woff2 in
 * src/fonts/, then replace `text` below with:
 *
 *   import localFont from "next/font/local";
 *   export const text = localFont({
 *     src: [
 *       { path: "../fonts/Satoshi-Variable.woff2", style: "normal" },
 *       { path: "../fonts/Satoshi-VariableItalic.woff2", style: "italic" },
 *     ],
 *     variable: "--font-text",
 *     display: "swap",
 *   });
 */

export const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});

export const text = Schibsted_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-text",
  display: "swap",
});

export const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const fontVars = `${serif.variable} ${text.variable} ${mono.variable}`;
