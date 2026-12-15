import { Figtree, Geist, Onest } from "next/font/google";
import { Header } from "@/components/iteracja4/Header";
import "@/components/iteracja4/iteracja4.css";
import { JakDzialamy } from "./JakDzialamy";
import "./jak-dzialamy.css";

const onest = Onest({ subsets: ["latin", "latin-ext"], weight: "variable", variable: "--font-onest" });
const figtree = Figtree({ subsets: ["latin", "latin-ext"], weight: "variable", variable: "--font-figtree" });
const geist = Geist({ subsets: ["latin", "latin-ext"], weight: "700", variable: "--font-geist" });

/**
 * Podgląd sekcji „Jak działamy” (iteracja 4, 2026-12-15): nagłówek strony, sekcja, a pod nią pusty blok, żeby
 * sekcja dała się przewinąć do końca i „odkleić”. Używają go /proces i /proces/samo-zdjecie (wariant `bare`).
 */
export function ProcesPreview({ bare = false }: { bare?: boolean }) {
  return (
    <div className={`i4-root ${onest.variable} ${figtree.variable} ${geist.variable}`}>
      <div style={{ borderBottom: "1px solid #e6edf5" }}>
        <Header />
      </div>
      <JakDzialamy bare={bare} />
      <div
        className="i4-container"
        style={{ minHeight: "60svh", display: "grid", placeItems: "center", color: "#9aa2b1", background: "#f6f8fb" }}
      >
        Następna sekcja
      </div>
    </div>
  );
}
