import type { Metadata } from "next";
import { Header } from "@/components/iteracja4/Header";
import "@/components/iteracja4/iteracja4.css";
import "@/components/iteracja4/intro.css"; // pasek wyglądu strzałek (.i4-introBar)
import { OpiniePageClient } from "@/components/opinie/OpiniePageClient";
import "@/components/opinie/opinie.css";

export const metadata: Metadata = {
  title: "Opinie – K3Flow (7 wariantów)",
  description: "Podgląd 7 wariantów sekcji „Opinie klientów” K3Flow.",
};

/** Podgląd sekcji „Opinie” (2026-12-20): nagłówek strony, sekcja z paskiem wariantów i blok „Następna sekcja”. */
export default function OpiniePage() {
  return (
    <div className="i4-root">
      <div style={{ borderBottom: "1px solid var(--i4-line)" }}>
        <Header />
      </div>
      <OpiniePageClient />
      <div
        className="i4-container"
        style={{ marginTop: "var(--i4-section-space)", minHeight: "40svh", display: "grid", placeItems: "center", color: "var(--i4-dim)", background: "var(--i4-surface)" }}
      >
        Następna sekcja
      </div>
    </div>
  );
}
