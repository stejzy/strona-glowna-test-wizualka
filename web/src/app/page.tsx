import { HomeHero } from "@/components/iteracja4/Hero";
import { FooterSection } from "@/components/footer/Footer";
import "@/components/footer/footer.css";
import { FaqSection } from "@/components/faq/Faq";
import "@/components/faq/faq.css";
import SiteFrame from "@/components/iteracja4/SiteFrame";
import { KontaktSection } from "@/components/kontakt/Kontakt";
import "@/components/kontakt/kontakt.css";
import { JakDzialamy } from "@/components/jak-dzialamy/JakDzialamy";
import "@/components/jak-dzialamy/jak-dzialamy.css";
import { OnasSection } from "@/components/onas/Onas";
import "@/components/onas/onas.css";
import { OpinieSection } from "@/components/opinie/Opinie";
import "@/components/opinie/opinie.css";
import { RealizacjeSection } from "@/components/realizacje/Realizacje";
import "@/components/realizacje/realizacje.css";
import { UslugiSection } from "@/components/uslugi/Uslugi";
import "@/components/uslugi/uslugi.css";

export { metadata } from "@/components/iteracja4/SiteFrame";

/**
 * Cała strona K3Flow (2026-12-17): hero, a pod nim kolejne sekcje – dokładane po kolei, gdy dana sekcja jest gotowa
 * (jej osobny podgląd zostaje pod własnym adresem, np. /hero, /uslugi, /proces). Kolejność sekcji = kolejność
 * w `sections`.
 */
export default function Home() {
  return (
    <SiteFrame
      sections={
        <>
          <UslugiSection />
          <JakDzialamy />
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
