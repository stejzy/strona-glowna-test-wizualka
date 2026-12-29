import type { Metadata } from "next";
import { Header } from "@/components/iteracja4/Header";
import "@/components/iteracja4/iteracja4.css";
import "@/components/kontakt/kontakt.css";
import { Rozdzialy, RozdzialOnas } from "@/components/strona/Rozdzialy";

export const metadata: Metadata = {
  title: "O nas – K3Flow",
  description: "Podgląd sekcji O nas K3Flow: Kacper Stasiak, Kacper Przybylski, Jakub Cendalski i Kacper Witek.",
};

/** Podgląd sekcji „O nas”: nagłówek strony i sekcja. Czcionki i ikona – app/layout.tsx. */
export default function OnasPage() {
  return (
    <div className="i4-root on-page">
      <div className="k4-headerBar">
        <Header />
      </div>
      <Rozdzialy>
        <RozdzialOnas />
      </Rozdzialy>
    </div>
  );
}
