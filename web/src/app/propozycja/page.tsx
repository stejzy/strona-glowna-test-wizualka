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
import "./propozycja.css";

export const metadata: Metadata = {
  title: "Propozycja spójnej strony – K3Flow",
  description: "Podgląd propozycji z audytu wizualnego: te same sekcje w czterech rozdziałach.",
};

/**
 * PROPOZYCJA z audytu wizualnego (2026-12-23) – do porównania z „/”, nie docelowa strona.
 * Te same komponenty sekcji co na „/”; inna jest kolejność (dowody przed procesem), podział na cztery rozdziały,
 * kolory teł (granat – my, niebieski – klienci, biel – treść, jasny błękit – rozmowa) i nadpisane style (propozycja.css). Po decyzji zmiany trafiają do komponentów sekcji, a ten folder usuwamy.
 */
export default function Propozycja() {
  return (
    <SiteFrame
      sections={
        <div className="pr p1">
          <StayHere />
          {/* 1. Oferta (granat) – od razu po hero */}
          <div className="pr-sheet pr-dark">
            <UslugiSection />
          </div>

          {/* 2. Dowód: realizacje (biel) i głos klientów (niebieski) */}
          <RealizacjeSection />
          <div className="pr-sheet pr-blue">
            <OpinieSection />
            <div className="pr-ask i4-container">
              <p>Chcesz podobny efekt?</p>
              <CtaButton size="page" />
            </div>
          </div>

          {/* 3. Współpraca: przebieg (biel) i zespół (granat) */}
          <JakDzialamy />
          <div className="pr-sheet pr-dark">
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
