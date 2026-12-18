import type { Metadata } from "next";
import { UslugiPageClient } from "@/components/uslugi/UslugiPageClient";

export const metadata: Metadata = {
  title: "Usługi – K3Flow",
  description: "Podgląd sekcji „Usługi” K3Flow, z przełącznikiem 3 obecnych i 6 usług (z zapowiadanymi).",
};

/** Czcionki, nagłówek i style – we wspólnym układzie (layout.tsx). */
export default function UslugiPage() {
  return (
    <>
      <UslugiPageClient />
      <div
        className="i4-container"
        style={{ marginTop: "var(--i4-section-space)", minHeight: "40svh", display: "grid", placeItems: "center", color: "#9aa2b1", background: "#f6f8fb" }}
      >
        Następna sekcja
      </div>
    </>
  );
}
