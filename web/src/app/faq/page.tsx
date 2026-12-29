import type { Metadata } from "next";
import { Header } from "@/components/iteracja4/Header";
import "@/components/iteracja4/iteracja4.css";
import "@/components/kontakt/kontakt.css";
import { Rozdzialy, RozdzialRozmowa } from "@/components/strona/Rozdzialy";

export const metadata: Metadata = {
  title: "FAQ – K3Flow",
  description: "Podgląd sekcji FAQ K3Flow.",
};

/** Podgląd sekcji FAQ: nagłówek strony i sekcja. */
export default function FaqPage() {
  return (
    <div className="i4-root fq-page">
      <div className="k4-headerBar">
        <Header />
      </div>
      <main className="fq-previewMain">
        <Rozdzialy>
          <RozdzialRozmowa kontakt={false} stopka={false} />
        </Rozdzialy>
      </main>
    </div>
  );
}
