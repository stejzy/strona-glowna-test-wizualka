import type { Metadata } from "next";
import { Figtree, Geist, Onest } from "next/font/google";
import { Header } from "@/components/iteracja4/Header";
import { Intro } from "@/components/iteracja4/Intro";
import { INTRO_PRE_PAINT_SCRIPT } from "@/components/iteracja4/introScript";
import "@/components/iteracja4/iteracja4.css";
import "@/components/iteracja4/intro.css";
import "./mobile.css";

export const metadata: Metadata = {
  icons: { icon: "/iteracja4/logo-znak.svg" },
  title: "K3Flow – strony, sklepy i aplikacje",
  description: "Strony, sklepy i aplikacje od pomysłu po wdrożenie. Umów bezpłatną rozmowę z zespołem K3Flow.",
};

// Czcionki (wybrane 2026-12-11): Onest – główna (logo, nagłówki), Figtree – treść i interfejs. Obie z latin-ext.
const onest = Onest({ subsets: ["latin", "latin-ext"], weight: "variable", variable: "--font-onest" });
const figtree = Figtree({ subsets: ["latin", "latin-ext"], weight: "variable", variable: "--font-figtree" });
// Geist – tylko napis w logo z iteracji 3 (Logo.tsx, tekst Geist Bold; podmiana 2026-12-12).
const geist = Geist({ subsets: ["latin", "latin-ext"], weight: "700", variable: "--font-geist" });

export default function SiteFrame({ children }: { children: React.ReactNode }) {
  return (
    <div
      className={`i4-root ${onest.variable} ${figtree.variable} ${geist.variable}`}
      data-i4-intro="done"
      data-i4-variant="1"
      suppressHydrationWarning
    >
      {/* Ekran ładowania (5 wariantów do porównania, Intro.tsx): skrypt wybiera wariant przed pierwszym malowaniem. */}
      <script dangerouslySetInnerHTML={{ __html: INTRO_PRE_PAINT_SCRIPT }} />
      <Intro />
      <div className="i4-hero">
        <Header />
        {children}
      </div>
    </div>
  );
}
