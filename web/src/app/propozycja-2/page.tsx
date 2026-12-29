import type { Metadata } from "next";
import { CtaButton } from "@/components/iteracja4/CtaButton";
import { HeroCopy } from "@/components/iteracja4/HeroCopy";
import { RibbonWide } from "@/components/iteracja4/RibbonWide";
import SiteFrame from "@/components/iteracja4/SiteFrame";
import { FaqSection } from "@/components/faq/Faq";
import "@/components/faq/faq.css";
import { FooterSection } from "@/components/footer/Footer";
import "@/components/footer/footer.css";
import { KontaktSection } from "@/components/kontakt/Kontakt";
import "@/components/kontakt/kontakt.css";
import { OnasSection } from "@/components/onas/Onas";
import "@/components/onas/onas.css";
import { OpinieSection } from "@/components/opinie/Opinie";
import "@/components/opinie/opinie.css";
import "@/components/realizacje/realizacje.css";
import { Meanwhile } from "@/components/propozycja-2/Meanwhile";
import { Process } from "@/components/propozycja-2/Process";
import { Services } from "@/components/propozycja-2/Services";
import { StayHere } from "@/components/propozycja-2/StayHere";
import { Story } from "@/components/propozycja-2/Story";
import { Work } from "@/components/propozycja-2/Work";
import "../propozycja/propozycja.css";
import "@/components/propozycja-2/propozycja-2.css";

export const metadata: Metadata = {
  title: "Propozycja 2 (odważniejsza) – K3Flow",
  description: "Podgląd odważniejszej propozycji strony głównej: ciemne hero, okno z klocków, nakładane realizacje.",
};

/**
 * PROPOZYCJA 2 (2026-12-23) – odważniejsza wersja strony głównej, do porównania z „/” i z /propozycja.
 * Nowe są: hero na granacie z powiadomieniami, historia klienta, Usługi (okno z klocków), Realizacje (nakładane karty)
 * i „Jak działamy” (wstęga). Opinie, O nas, FAQ, Kontakt i stopka to wspólne komponenty z wyglądem z /propozycja
 * (klasa .pr i propozycja.css). Teksty i dane bierzemy z plików data.ts sekcji. Po decyzji wybrane rzeczy przenosimy do
 * komponentów sekcji, a folder propozycji usuwamy.
 */
export default function Propozycja2() {
  return (
    <div className="p2">
      <StayHere />
      <SiteFrame
        sections={
          <div className="pr">
            <Story />
            <div className="pr-sheet pr-dark">
              <Services />
            </div>
            <Work />
            <Process />
            <OpinieSection />
            <div className="pr-ask i4-container">
              <p>Chcesz podobny efekt?</p>
              <CtaButton size="page" />
            </div>
            <OnasSection />
            <div className="pr-sheet pr-talk">
              <FaqSection />
              <KontaktSection />
              <FooterSection />
            </div>
          </div>
        }
      >
        <main className="i4-main">
          <HeroCopy />
        </main>
        <RibbonWide />
        <Meanwhile />
      </SiteFrame>
    </div>
  );
}
