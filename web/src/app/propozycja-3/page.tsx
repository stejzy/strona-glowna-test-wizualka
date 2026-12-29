import type { Metadata } from "next";
import { CtaButton } from "@/components/iteracja4/CtaButton";
import { HomeHero } from "@/components/iteracja4/Hero";
import SiteFrame from "@/components/iteracja4/SiteFrame";
import { FaqSection } from "@/components/faq/Faq";
import "@/components/faq/faq.css";
import { FooterSection } from "@/components/footer/Footer";
import "@/components/footer/footer.css";
import { JakDzialamy } from "@/components/jak-dzialamy/JakDzialamy";
import "@/components/jak-dzialamy/jak-dzialamy.css";
import { KontaktSection } from "@/components/kontakt/Kontakt";
import "@/components/kontakt/kontakt.css";
import { OnasSection } from "@/components/onas/Onas";
import "@/components/onas/onas.css";
import { OpinieSection } from "@/components/opinie/Opinie";
import "@/components/opinie/opinie.css";
import { StayHere } from "@/components/propozycja-2/StayHere";
import { RealizacjeSection } from "@/components/realizacje/Realizacje";
import "@/components/realizacje/realizacje.css";
import { UslugiSection } from "@/components/uslugi/Uslugi";
import "@/components/uslugi/uslugi.css";
import "../propozycja/propozycja.css";
import "./propozycja-3.css";

export const metadata: Metadata = {
  title: "Propozycja 3 (fala) – K3Flow",
  description: "Podgląd: strona z /propozycja ożywiona falą w Opiniach i Zespole.",
};

/**
 * PROPOZYCJA 3 (2026-12-29) – /propozycja z większą dawką życia, do porównania z nią: wstęga z hero płynie też przez
 * Opinie i Zespół (za każdym razem inny kadr i kolor, przesuwa się przy przewijaniu). Reszta – te same sekcje i style
 * co /propozycja (.pr, .p1). Po decyzji wybrane rzeczy przenosimy do komponentów sekcji, a folder usuwamy.
 */
export default function Propozycja3() {
  return (
    <SiteFrame
      sections={
        <div className="pr p1 p3">
          <StayHere />
          {/* 1. Oferta (granat) – od razu po hero */}
          <div className="pr-sheet pr-dark">
            <UslugiSection />
          </div>

          {/* 2. Dowód: realizacje (biel) i głos klientów (niebieski) */}
          <RealizacjeSection phoneSwitch />
          <div className="pr-sheet pr-blue">
            <div className="p3-wave p3-waveOp" aria-hidden="true" />
            <OpinieSection />
            <div className="pr-ask i4-container">
              <p>Chcesz podobny efekt?</p>
              <CtaButton size="page" />
            </div>
          </div>

          {/* 3. Współpraca: przebieg (biel) i zespół (granat) */}
          <JakDzialamy />
          <div className="pr-sheet pr-dark">
            <div className="p3-wave p3-waveOn" aria-hidden="true" />
            <OnasSection />
          </div>

          {/* 4. Rozmowa (błękit) – aż po stopkę ze wstęgą */}
          <div className="pr-sheet pr-talk">
            <FaqSection />
            <KontaktSection />
            <FooterSection />
          </div>
        </div>
      }
    >
      <HomeHero />
    </SiteFrame>
  );
}
