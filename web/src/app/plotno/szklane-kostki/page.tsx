import type { Metadata } from "next";
import { GlassTilesCanvas } from "@/components/plotno/GlassTilesCanvas";

export const metadata: Metadata = {
  title: "Płótno – szklane kostki",
  description: "Osobne płótno: rozmyty gradient pod siatką szklanych kafelków, w kolorystyce biało-niebieskiej.",
};

export default function SzklaneKostkiPage() {
  return (
    <main>
      <GlassTilesCanvas />
    </main>
  );
}
