import type { Metadata } from "next";
import { Header } from "@/components/iteracja4/Header";
import { Intro } from "@/components/iteracja4/Intro";
import { INTRO_PRE_PAINT_SCRIPT } from "@/components/iteracja4/introScript";
import "@/components/iteracja4/iteracja4.css";
import "@/components/iteracja4/intro.css";
import "@/components/iteracja4/entrance.css";
import "./mobile.css";

export const metadata: Metadata = {
  title: "K3Flow – strony, sklepy i aplikacje",
  description: "Strony, sklepy i aplikacje od pomysłu po wdrożenie. Umów bezpłatną rozmowę z zespołem K3Flow.",
};

/**
 * Rama strony: ekran ładowania i hero (`children` pod nagłówkiem, na wysokość ekranu, z ucinaniem wstęgi).
 * `sections` – kolejne sekcje strony pod hero (2026-12-17: „/” to cała strona, „/hero” samo hero).
 * `heroBars` – paski wariantów hero (przycisk, ruch wstęgi); tylko w podglądzie /hero, wybór pokazuje się też na „/”.
 */
export default function SiteFrame({
  children,
  sections,
  heroBars = false,
}: {
  children: React.ReactNode;
  sections?: React.ReactNode;
  heroBars?: boolean;
}) {
  return (
    <div
      className={"i4-root i4-site"}
      data-i4-intro="done"
      data-i4-variant="1"
      data-hero-bars={heroBars || undefined}
      suppressHydrationWarning
    >
      {/* Ekran ładowania (5 wariantów do porównania, Intro.tsx): skrypt wybiera wariant przed pierwszym malowaniem. */}
      <script dangerouslySetInnerHTML={{ __html: INTRO_PRE_PAINT_SCRIPT }} />
      <Intro />
      {/* Nagłówek poza hero (od 2026-12-21): wraca nad kolejne sekcje, a .i4-hero ma własny kontekst warstw. */}
      <Header />
      <div className="i4-hero">
        {children}
      </div>
      {sections}
    </div>
  );
}
