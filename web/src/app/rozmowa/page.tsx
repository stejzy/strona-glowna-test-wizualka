import { HomeHero } from "@/components/iteracja4/Hero";
import SiteFrame from "@/components/iteracja4/SiteFrame";
import { StartPreview } from "@/components/rozmowa/Launcher";

export const metadata = { title: "Umów rozmowę – K3Flow", robots: { index: false } };

export default function BookingPage() {
  return <SiteFrame><HomeHero /><StartPreview /></SiteFrame>;
}
