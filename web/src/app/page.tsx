import { HomeHero } from "@/components/iteracja4/Hero";
import SiteFrame from "@/components/iteracja4/SiteFrame";
import { JakDzialamy } from "@/components/jak-dzialamy/JakDzialamy";
import "@/components/jak-dzialamy/jak-dzialamy.css";
import { RealizacjeSection } from "@/components/realizacje/RealizacjePageClient";
import "@/components/realizacje/realizacje.css";
import { UslugiSection } from "@/components/uslugi/UslugiPageClient";
import "@/components/uslugi/uslugi.css";

export { metadata } from "@/components/iteracja4/SiteFrame";

/**
 * Cała strona K3Flow (2026-12-17): hero, a pod nim kolejne sekcje – dokładane po kolei, gdy dana sekcja jest gotowa
 * (jej osobny podgląd zostaje pod własnym adresem, np. /hero, /uslugi, /proces). Kolejność sekcji = kolejność
 * w `sections`. „Jak działamy” w wariancie „samo zdjęcie” (bare, jak na /proces). „Realizacje” – wariant i urządzenia
 * wybrane na /realizacje (domyślnie Scena z MacBookiem i iPhone’em).
 */
export default function Home() {
  return (
    <SiteFrame
      sections={
        <>
          <UslugiSection />
          <JakDzialamy bare />
          <RealizacjeSection />
        </>
      }
    >
      <HomeHero />
    </SiteFrame>
  );
}
