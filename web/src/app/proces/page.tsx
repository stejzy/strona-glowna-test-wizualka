import type { Metadata } from "next";
import { ProcesPreview } from "@/components/jak-dzialamy/ProcesPreview";

export const metadata: Metadata = {
  title: "Jak działamy – K3Flow",
  description: "Podgląd sekcji „Jak działamy” K3Flow: sześć etapów współpracy przełączanych przewijaniem.",
};

export default function ProcesPage() {
  return <ProcesPreview bare />;
}
