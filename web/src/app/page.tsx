import { HomeHero } from "@/components/iteracja4/Hero";
import { FooterSection } from "@/components/footer/FooterPageClient";
import "@/components/footer/footer.css";
import { FaqSection } from "@/components/faq/FaqPageClient";
import "@/components/faq/faq.css";
import SiteFrame from "@/components/iteracja4/SiteFrame";
import { KontaktSection } from "@/components/kontakt/KontaktPageClient";
import "@/components/kontakt/kontakt.css";
import { JakDzialamy } from "@/components/jak-dzialamy/JakDzialamy";
import "@/components/jak-dzialamy/jak-dzialamy.css";
import { OnasSection } from "@/components/onas/OnasPageClient";
import "@/components/onas/onas.css";
import { OpinieSection } from "@/components/opinie/OpiniePageClient";
import "@/components/opinie/opinie.css";
import { RealizacjeSection } from "@/components/realizacje/RealizacjePageClient";
import "@/components/realizacje/realizacje.css";
import { UslugiSection } from "@/components/uslugi/UslugiPageClient";
import "@/components/uslugi/uslugi.css";

export { metadata } from "@/components/iteracja4/SiteFrame";

/**
 * Cała strona K3Flow (2026-12-17): hero, a pod nim kolejne sekcje – dokładane po kolei, gdy dana sekcja jest gotowa
 * (jej osobny podgląd zostaje pod własnym adresem, np. /hero, /uslugi, /proces). Kolejność sekcji = kolejność
 * w `sections`. „Jak działamy” w wariancie „samo zdjęcie” (bare, jak na /proces). „Realizacje” – wariant i urządzenia
 * wybrane na /realizacje (domyślnie Scena – maksimum z MacBookiem i iPhone’em). „Opinie” (2026-12-20) – wariant
 * wybrany na /opinie, domyślnie 7 „Same opinie” (bez karty z oceną Google i bez linków do realizacji – na start).
 * „FAQ” (2026-12-20) – układ, wersja i tło wybrane na /faq, domyślnie 3 · Indeks, 3A · Otwarty split, A · Czyste.
 * „O nas” (2026-12-21) – wariant wybrany na /o-nas, domyślnie 9 · Siatka z gradientem 9F (między Opinie a FAQ).
 * „Kontakt” (2026-12-21) – wariant wybrany na /kontakt, domyślnie 4 · Najlepsze (jasna siatka z logo w tle).
 * Stopka (2026-12-21) – wariant wybrany na /footer, domyślnie 2 · Wstęga.
 */
export default function Home() {
  return (
    <SiteFrame
      sections={
        <>
          <UslugiSection />
          <JakDzialamy bare />
          <RealizacjeSection />
          <OpinieSection />
          <OnasSection />
          <FaqSection />
          <KontaktSection />
          <FooterSection />
        </>
      }
    >
      <HomeHero />
    </SiteFrame>
  );
}
