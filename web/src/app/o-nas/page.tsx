import type { Metadata } from "next";
import { MONO_VAR } from "@/components/iteracja4/fonts";
import { Header } from "@/components/iteracja4/Header";
import "@/components/iteracja4/iteracja4.css";
import "@/components/kontakt/kontakt.css";
import { OnasPageClient } from "@/components/onas/OnasPageClient";
import "@/components/onas/onas.css";

export const metadata: Metadata = {
  title: "O nas – K3Flow (9 wariantów)",
  description: "Podgląd 9 wariantów sekcji O nas K3Flow: Kacper Stasiak, Kacper Przybylski, Jakub Cendalski i Kacper Witek.",
};

/** Czcionki strony i ikona – app/layout.tsx; JetBrains Mono (tagi w wariantach) dokłada ta strona. */
export default function OnasPage() {
  return (
    <div className={`i4-root on-page ${MONO_VAR}`}>
      <div className="k4-headerBar">
        <Header />
      </div>
      <OnasPageClient />
    </div>
  );
}
