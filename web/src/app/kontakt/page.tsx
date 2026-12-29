import type { Metadata } from "next";
import { Header } from "@/components/iteracja4/Header";
import "@/components/iteracja4/iteracja4.css";
import { Rozdzialy, RozdzialRozmowa } from "@/components/strona/Rozdzialy";

export const metadata: Metadata = {
  title: "Kontakt – K3Flow",
  description: "Podgląd sekcji kontaktowej K3Flow.",
};

/** Podgląd sekcji Kontakt: nagłówek strony i sekcja. */
export default function KontaktPage() {
  return (
    <div className="i4-root k4-page">
      <div className="k4-headerBar">
        <Header />
      </div>
      <Rozdzialy>
        <RozdzialRozmowa faq={false} stopka={false} />
      </Rozdzialy>
    </div>
  );
}
