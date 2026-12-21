import type { Metadata } from "next";
import { MONO_VAR } from "@/components/iteracja4/fonts";
import { Header } from "@/components/iteracja4/Header";
import "@/components/iteracja4/iteracja4.css";
import "@/components/iteracja4/intro.css"; // pasek wyglądu strzałek (.i4-introBar)
import "@/components/kontakt/kontakt.css";
import { FaqPageClient } from "@/components/faq/FaqPageClient";
import "@/components/faq/faq.css";

export const metadata: Metadata = {
  title: "FAQ – K3Flow (5 układów × 5 teł)",
  description: "Podgląd 5 układów sekcji FAQ K3Flow z niezależnym przełącznikiem tła i animacji.",
};

export default function FaqPage() {
  return (
    <div className={`i4-root fq-page ${MONO_VAR}`}>
      <div className="k4-headerBar">
        <Header />
      </div>
      <FaqPageClient />
    </div>
  );
}
