import type { Metadata } from "next";
import { Figtree, Geist, Onest } from "next/font/google";
import { Header } from "@/components/iteracja4/Header";
import "@/components/iteracja4/iteracja4.css";
import "@/components/kontakt/kontakt.css";
import { FaqPageClient } from "@/components/faq/FaqPageClient";
import "@/components/faq/faq.css";

export const metadata: Metadata = {
  icons: { icon: "/iteracja4/logo-znak.svg" },
  title: "FAQ – K3Flow (5 układów × 5 teł)",
  description: "Podgląd 5 układów sekcji FAQ K3Flow z niezależnym przełącznikiem tła i animacji.",
};

const onest = Onest({ subsets: ["latin", "latin-ext"], weight: "variable", variable: "--font-onest" });
const figtree = Figtree({ subsets: ["latin", "latin-ext"], weight: "variable", variable: "--font-figtree" });
const geist = Geist({ subsets: ["latin", "latin-ext"], weight: "700", variable: "--font-geist" });

export default function FaqPage() {
  return (
    <div className={`i4-root fq-page ${onest.variable} ${figtree.variable} ${geist.variable}`}>
      <div className="k4-headerBar">
        <Header />
      </div>
      <FaqPageClient />
    </div>
  );
}
