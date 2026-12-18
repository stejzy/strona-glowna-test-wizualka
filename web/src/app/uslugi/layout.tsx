import type { ReactNode } from "react";
import { Header } from "@/components/iteracja4/Header";
import "@/components/iteracja4/iteracja4.css";
import "@/components/uslugi/uslugi.css";

/** Wspólny układ sekcji /uslugi i podstron usług (/uslugi/[slug]): nagłówek strony (czcionki – app/layout.tsx). */
export default function UslugiLayout({ children }: { children: ReactNode }) {
  return (
    <div className="i4-root">
      <div style={{ borderBottom: "1px solid #e6edf5" }}>
        <Header />
      </div>
      {children}
    </div>
  );
}
