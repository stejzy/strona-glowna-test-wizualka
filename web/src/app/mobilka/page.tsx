import type { Metadata } from "next";
import { MobileComparison } from "./MobileComparison";

export const metadata: Metadata = {
  title: "K3Flow – porównanie C1, C2 i C3",
  robots: { index: false },
};

export default function MobilePreviewPage() {
  return <MobileComparison />;
}
