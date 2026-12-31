import type { Metadata, Viewport } from "next";
import { Alegreya_Sans, Grenze_Gotisch, Lalezar, Tajawal } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const sans = Alegreya_Sans({ subsets: ["latin", "latin-ext"], weight: ["500", "700", "800"], variable: "--sans", adjustFontFallback: false });
const display = Grenze_Gotisch({ subsets: ["latin", "latin-ext"], weight: "800", variable: "--display", adjustFontFallback: false });
// Used only for Arabic letters, so phones in French or English never download them.
// The Latin faces have no size-adjusted system fallback: it would draw the Arabic instead of these.
const sansArabic = Tajawal({ subsets: ["arabic"], weight: ["500", "700", "800"], variable: "--sans-ar", preload: false, adjustFontFallback: false });
const displayArabic = Lalezar({ subsets: ["arabic"], weight: "400", variable: "--display-ar", preload: false, adjustFontFallback: false });

export const metadata: Metadata = {
  title: "Gathergame",
  description: "Undercover, Loup-Garou, a mix of both and a word game, on one phone passed around the table.",
};
export const viewport: Viewport = { themeColor: "#2b0716" };

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en" className={`${sans.variable} ${display.variable} ${sansArabic.variable} ${displayArabic.variable}`}><body>{children}</body></html>;
}
