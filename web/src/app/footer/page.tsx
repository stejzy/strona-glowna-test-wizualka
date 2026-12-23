import type { Metadata } from "next";
import { FooterPreview } from "@/components/footer/FooterPreview";
import "@/components/iteracja4/iteracja4.css";
import "@/components/kontakt/kontakt.css";
import "@/components/footer/footer.css";

export const metadata: Metadata = {
  title: "Stopka – K3Flow",
  description: "Podgląd stopki K3Flow.",
};

/** Podgląd stopki (2026-12-21): sekcja Kontakt, pod nią stopka. */
export default function FooterPage() {
  return (
    <div className="i4-root">
      <FooterPreview />
    </div>
  );
}
