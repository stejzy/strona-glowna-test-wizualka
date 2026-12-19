import type { Metadata } from "next";
import { Header } from "@/components/iteracja4/Header";
import "@/components/iteracja4/iteracja4.css";
import { RealizacjePageClient } from "@/components/realizacje/RealizacjePageClient";
import "@/components/realizacje/realizacje.css";

export const metadata: Metadata = {
  title: "Realizacje – K3Flow (5 wariantów)",
  description: "Podgląd 5 wariantów sekcji „Realizacje” K3Flow.",
};

/** Podgląd sekcji „Realizacje” (2026-12-19): nagłówek strony, sekcja z paskiem wariantów i blok „Następna sekcja”. */
export default function RealizacjePage() {
  return (
    <div className="i4-root">
      <div style={{ borderBottom: "1px solid var(--i4-line)" }}>
        <Header />
      </div>
      <RealizacjePageClient />
      <div
        className="i4-container"
        style={{ marginTop: "var(--i4-section-space)", minHeight: "40svh", display: "grid", placeItems: "center", color: "var(--i4-dim)", background: "var(--i4-surface)" }}
      >
        Następna sekcja
      </div>
    </div>
  );
}
