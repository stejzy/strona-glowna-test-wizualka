import type { Metadata } from "next";
import { Header } from "@/components/iteracja4/Header";
import "@/components/iteracja4/iteracja4.css";
import { RealizacjeSection } from "@/components/realizacje/Realizacje";
import "@/components/realizacje/realizacje.css";

export const metadata: Metadata = {
  title: "Realizacje – K3Flow",
  description: "Podgląd sekcji „Realizacje” K3Flow.",
};

/** Podgląd sekcji „Realizacje” (2026-12-19): nagłówek strony, sekcja i blok „Następna sekcja”. */
export default function RealizacjePage() {
  return (
    <div className="i4-root">
      <div style={{ borderBottom: "1px solid var(--i4-line)" }}>
        <Header />
      </div>
      <RealizacjeSection />
      <div
        className="i4-container"
        style={{ marginTop: "var(--i4-section-space)", minHeight: "40svh", display: "grid", placeItems: "center", color: "var(--i4-dim)", background: "var(--i4-surface)" }}
      >
        Następna sekcja
      </div>
    </div>
  );
}
