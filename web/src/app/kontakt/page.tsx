import type { Metadata } from "next";
import { Figtree, Geist, Onest } from "next/font/google";
import { Header } from "@/components/iteracja4/Header";
import "@/components/iteracja4/iteracja4.css";
import { KontaktPageClient } from "@/components/kontakt/KontaktPageClient";
import "@/components/kontakt/kontakt.css";

export const metadata: Metadata = {
  icons: { icon: "/iteracja4/logo-znak.svg" },
  title: "Kontakt – K3Flow (3 warianty)",
  description: "Podgląd 3 wariantów sekcji kontaktowej K3Flow dopasowanych do identyfikacji strony.",
};

const onest = Onest({ subsets: ["latin", "latin-ext"], weight: "variable", variable: "--font-onest" });
const figtree = Figtree({ subsets: ["latin", "latin-ext"], weight: "variable", variable: "--font-figtree" });
const geist = Geist({ subsets: ["latin", "latin-ext"], weight: "700", variable: "--font-geist" });

export default function KontaktPage() {
  return (
    <div className={`i4-root k4-page ${onest.variable} ${figtree.variable} ${geist.variable}`}>
      <div className="k4-headerBar">
        <Header />
      </div>
      <KontaktPageClient />
    </div>
  );
}
