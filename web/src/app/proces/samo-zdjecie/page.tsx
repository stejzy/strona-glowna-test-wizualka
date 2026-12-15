import type { Metadata } from "next";
import { ProcesPreview } from "@/components/jak-dzialamy/ProcesPreview";

export const metadata: Metadata = {
  icons: { icon: "/iteracja4/logo-znak.svg" },
  title: "Jak działamy (samo zdjęcie) – K3Flow",
  description: "Wariant sekcji „Jak działamy” K3Flow: w ramce samo zdjęcie, bez numeru, nazwy etapu i gradientu.",
};

export default function ProcesSamoZdjeciePage() {
  return <ProcesPreview bare />;
}
