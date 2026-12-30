import type { Metadata } from "next";
import { Header } from "@/components/iteracja4/Header";
import { PinHeights } from "@/components/strona/PinHeights";
import "@/components/iteracja4/iteracja4.css";
import "@/components/iteracja4/entrance.css";
import "./mobile.css";

export const metadata: Metadata = {
  title: "K3Flow – strony, sklepy i aplikacje",
  description: "Strony, sklepy i aplikacje od pomysłu po wdrożenie. Umów bezpłatną rozmowę z zespołem K3Flow.",
};

/**
 * Rama strony: nagłówek i hero (`children` pod nagłówkiem, na wysokość ekranu, z ucinaniem wstęgi).
 * `sections` – kolejne sekcje strony pod hero (2026-12-17: „/” to cała strona, „/hero” samo hero).
 */
export default function SiteFrame({
  children,
  sections,
}: {
  children: React.ReactNode;
  sections?: React.ReactNode;
}) {
  return (
    <div className="i4-root i4-site">
      {/* Nagłówek poza hero (od 2026-12-21): wraca nad kolejne sekcje, a .i4-hero ma własny kontekst warstw. */}
      <Header />
      {/* Pokój hero: hero stoi w nim przyklejone, gdy nasuwają się Usługi (strona/nasuwanie.css). */}
      <div className="i4-heroRoom">
        <div className="i4-hero">
          {children}
        </div>
      </div>
      {sections}
      {sections && <PinHeights />}
    </div>
  );
}
