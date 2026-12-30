import type { ReactNode } from "react";
import { CtaButton } from "@/components/iteracja4/CtaButton";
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
import { RealizacjeSection } from "@/components/realizacje/Realizacje";
import "@/components/realizacje/realizacje.css";
import { UslugiSection } from "@/components/uslugi/Uslugi";
import "@/components/uslugi/uslugi.css";
import "./strona.css"; // na końcu: nakładka na style sekcji
import "./granat.css"; // granatowe karty: odpowiedź w FAQ i formularz w Kontakcie
import "./nasuwanie.css"; // przejścia między rozdziałami, tylko na „/”

/*
 * Rozdziały strony (2026-12-29): sekcja razem ze swoim tłem. Używa ich „/” (page.tsx) i podglądy sekcji (/uslugi, /opinie…),
 * więc wyglądają wszędzie tak samo. Kolor mówi, kto ma głos: granat – my, niebieski – klienci, biel – treść,
 * jasny błękit – rozmowa.
 */

/** Opakowanie rozdziałów – bez niego style strona.css nie działają. */
export function Rozdzialy({ children }: { children: ReactNode }) {
  return <div className="home">{children}</div>;
}

export function RozdzialUslugi() {
  return (
    <div className="home-sheet home-dark">
      <UslugiSection />
    </div>
  );
}

export function RozdzialRealizacje() {
  return (
    <div className="home-light">
      <RealizacjeSection />
    </div>
  );
}

/** Opinie i zaproszenie do rozmowy zaraz po nich. */
export function RozdzialOpinie() {
  return (
    <div className="home-sheet home-blue">
      <div className="home-wave home-waveOp" aria-hidden="true" />
      <OpinieSection />
      <div className="home-ask i4-container">
        <p>Chcesz podobny efekt?</p>
        <CtaButton size="page" />
      </div>
    </div>
  );
}

export function RozdzialProces() {
  return (
    <div className="home-light">
      <JakDzialamy />
    </div>
  );
}

export function RozdzialOnas() {
  return (
    <div className="home-sheet home-dark">
      <div className="home-wave home-waveOn" aria-hidden="true" />
      <OnasSection />
    </div>
  );
}

/** Wspólne tło rozmowy, aż po stopkę ze wstęgą; podglądy pokazują tylko wybrane części. */
export function RozdzialRozmowa({ faq = true, kontakt = true, stopka = true }: { faq?: boolean; kontakt?: boolean; stopka?: boolean }) {
  return (
    <div className="home-sheet home-talk">
      {faq && <FaqSection />}
      {kontakt && <KontaktSection />}
      {stopka && <FooterSection />}
    </div>
  );
}
