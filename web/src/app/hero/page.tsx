import type { Metadata } from "next";
import { HeroDemoClient } from "@/components/hero/HeroDemoClient";

export const metadata: Metadata = {
  title: "Hero – prototyp wariantów",
  description: "Podgląd sekcji hero z iteracji 2 (kierunek 1) z możliwością przełączania wariantów.",
};

export default function HeroPage() {
  return <HeroDemoClient />;
}
