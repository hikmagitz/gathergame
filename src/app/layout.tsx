import type { Metadata, Viewport } from "next";
import { Alegreya_Sans, Grenze_Gotisch } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const sans = Alegreya_Sans({ subsets: ["latin", "latin-ext"], weight: ["500", "700", "800"], variable: "--sans" });
const display = Grenze_Gotisch({ subsets: ["latin", "latin-ext"], weight: "800", variable: "--display" });

export const metadata: Metadata = {
  title: "Gathergame",
  description: "Undercover, Loup-Garou, a mix of both and a word game, on one phone passed around the table.",
};
export const viewport: Viewport = { themeColor: "#2b0716" };

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en" className={`${sans.variable} ${display.variable}`}><body>{children}</body></html>;
}
