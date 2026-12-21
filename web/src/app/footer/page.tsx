import type { Metadata } from "next";
import { FooterPageClient } from "@/components/footer/FooterPageClient";
import "@/components/iteracja4/iteracja4.css";
import "@/components/kontakt/kontakt.css";
import "@/components/footer/footer.css";

export const metadata: Metadata = {
  title: "Stopka – K3Flow (7 wariantów)",
  description: "Podgląd 7 wariantów stopki K3Flow.",
};

/** Podgląd stopki (2026-12-21): sekcja Kontakt, pod nią stopka w wybranym wariancie, u góry pasek wariantów. */
export default function FooterPage() {
  return (
    <div className="i4-root">
      <FooterPageClient />
    </div>
  );
}
