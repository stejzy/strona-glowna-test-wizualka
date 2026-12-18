import type { Metadata } from "next";
import { MONO_VAR } from "@/components/iteracja4/fonts";
import { Header } from "@/components/iteracja4/Header";
import "@/components/iteracja4/iteracja4.css";
import { KontaktPageClient } from "@/components/kontakt/KontaktPageClient";
import "@/components/kontakt/kontakt.css";

export const metadata: Metadata = {
  title: "Kontakt – K3Flow (3 warianty)",
  description: "Podgląd 3 wariantów sekcji kontaktowej K3Flow dopasowanych do identyfikacji strony.",
};

export default function KontaktPage() {
  return (
    <div className={`i4-root k4-page ${MONO_VAR}`}>
      <div className="k4-headerBar">
        <Header />
      </div>
      <KontaktPageClient />
    </div>
  );
}
