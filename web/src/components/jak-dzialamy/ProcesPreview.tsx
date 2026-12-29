import { Header } from "@/components/iteracja4/Header";
import "@/components/iteracja4/iteracja4.css";
import { Rozdzialy, RozdzialProces } from "@/components/strona/Rozdzialy";

/**
 * Podgląd sekcji „Jak działamy” (iteracja 4, 2026-12-15): nagłówek strony, sekcja, a pod nią pusty blok, żeby
 * sekcja dała się przewinąć do końca i „odkleić”. Używa go /proces.
 */
export function ProcesPreview() {
  return (
    <div className="i4-root">
      <div style={{ borderBottom: "1px solid #e6edf5" }}>
        <Header />
      </div>
      <Rozdzialy>
        <RozdzialProces />
      </Rozdzialy>
      <div
        className="i4-container"
        style={{ marginTop: "var(--i4-section-space)", minHeight: "60svh", display: "grid", placeItems: "center", color: "#9aa2b1", background: "#f6f8fb" }}
      >
        Następna sekcja
      </div>
    </div>
  );
}
