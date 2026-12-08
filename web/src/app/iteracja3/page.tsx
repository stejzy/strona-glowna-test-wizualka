import type { Metadata } from "next";
import { Hero } from "@/components/iteracja3/Hero";

export const metadata: Metadata = {
  title: "Iteracja 3 – hero (wersja błękitna)",
  description: "Prototyp sekcji hero z iteracji 3: siatka z widocznych linii, akcent Sky Blue.",
};

export default function Iteracja3Page() {
  return (
    <main>
      <Hero />
    </main>
  );
}
