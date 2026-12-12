import type { Metadata } from "next";
import { Figtree, Geist, Onest } from "next/font/google";
import { Header } from "@/components/iteracja4/Header";
import { HeroCopy } from "@/components/iteracja4/HeroCopy";
import { Intro } from "@/components/iteracja4/Intro";
import { INTRO_PRE_PAINT_SCRIPT } from "@/components/iteracja4/introScript";
import { RibbonWide } from "@/components/iteracja4/RibbonWide";
import "@/components/iteracja4/iteracja4.css";
import "@/components/iteracja4/intro.css";

export const metadata: Metadata = {
  title: "Iteracja 4 – hero",
  description: "Prototyp hero iteracji 4: wstęga w poziomie, nagłówek poglądowy, hasło i przycisk rozmowy.",
};

// Czcionki (wybrane 2026-12-11): Onest – główna (logo, nagłówki), Figtree – treść i interfejs. Obie z latin-ext.
const onest = Onest({ subsets: ["latin", "latin-ext"], weight: "variable", variable: "--font-onest" });
const figtree = Figtree({ subsets: ["latin", "latin-ext"], weight: "variable", variable: "--font-figtree" });
// Geist – tylko napis w logo z iteracji 3 (Logo.tsx, tekst Geist Bold; podmiana 2026-12-12).
const geist = Geist({ subsets: ["latin", "latin-ext"], weight: "700", variable: "--font-geist" });

/**
 * Iteracja 4: wstęga w poziomie (etap 1, zaakceptowany) i treść hero (etap 2) – podtytuł, hasło i przycisk rozmowy
 * w lewej górnej części, nad wstęgą.
 */
export default function Iteracja4Page() {
  return (
    <div
      className={`i4-root ${onest.variable} ${figtree.variable} ${geist.variable}`}
      data-i4-intro="wait"
      data-i4-variant="1"
      suppressHydrationWarning
    >
      {/* Ekran ładowania (5 wariantów do porównania, Intro.tsx): skrypt wybiera wariant przed pierwszym malowaniem. */}
      <script dangerouslySetInnerHTML={{ __html: INTRO_PRE_PAINT_SCRIPT }} />
      {/* Bez JavaScriptu – bez ekranu ładowania, wszystko od razu widoczne. */}
      <noscript
        dangerouslySetInnerHTML={{
          __html:
            "<style>.i4-intro,.i4-introBar{display:none!important}" +
            ".i4-root[data-i4-intro] :is(.i4-header,.i4-eyebrow,.i4-h1>span,.i4-accent,.i4-cta,.i4-ribbon){opacity:1!important}</style>",
        }}
      />
      <Intro />
      <div className="i4-hero">
        <RibbonWide className="i4-ribbon" />
        <Header />
        <main className="i4-main">
          <HeroCopy />
        </main>
      </div>
    </div>
  );
}
