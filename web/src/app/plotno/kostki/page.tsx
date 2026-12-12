import type { Metadata } from "next";
import { CubeGradientCanvas } from "@/components/plotno/CubeGradientCanvas";

export const metadata: Metadata = {
  title: "Płótno – cubic gradient",
  description: "Osobne płótno: gradient z siatką szklanych kafelków, z panelem do dostrajania.",
};

export default function KostkiPage() {
  return (
    <main>
      <CubeGradientCanvas />
    </main>
  );
}
