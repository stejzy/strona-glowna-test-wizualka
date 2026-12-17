import type { Metadata } from "next";
import { Figtree, Geist, Onest } from "next/font/google";
import { Header } from "@/components/iteracja4/Header";
import "@/components/iteracja4/iteracja4.css";
import "@/components/kontakt/kontakt.css";
import { OnasPageClient } from "@/components/onas/OnasPageClient";
import "@/components/onas/onas.css";

export const metadata: Metadata = {
  icons: { icon: "/iteracja4/logo-znak.svg" },
  title: "O nas – K3Flow (5 wariantów)",
  description: "Podgląd 5 wariantów sekcji O nas K3Flow: Kacper, Kacper, Kacper i Kuba.",
};

const onest = Onest({ subsets: ["latin", "latin-ext"], weight: "variable", variable: "--font-onest" });
const figtree = Figtree({ subsets: ["latin", "latin-ext"], weight: "variable", variable: "--font-figtree" });
const geist = Geist({ subsets: ["latin", "latin-ext"], weight: "700", variable: "--font-geist" });

export default function OnasPage() {
  return (
    <div className={`i4-root on-page ${onest.variable} ${figtree.variable} ${geist.variable}`}>
      <div className="k4-headerBar">
        <Header />
      </div>
      <OnasPageClient />
    </div>
  );
}
