import type { Metadata } from "next";
import { ProcesPreview } from "@/components/jak-dzialamy/ProcesPreview";

export const metadata: Metadata = {
  icons: { icon: "/iteracja4/logo-znak.svg" },
  title: "Jak działamy – K3Flow",
  description: "Sekcja „Jak działamy” K3Flow: sześć etapów współpracy, przełączanych przewijaniem.",
};

// Stary prototyp z iteracji 2 zostaje pod /jak-dzialamy.
export default function ProcesPage() {
  return <ProcesPreview />;
}
