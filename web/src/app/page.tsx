import { HomeHero } from "@/components/iteracja4/Hero";
import SiteFrame from "@/components/iteracja4/SiteFrame";
import {
  Rozdzialy,
  RozdzialOnas,
  RozdzialOpinie,
  RozdzialProces,
  RozdzialRealizacje,
  RozdzialRozmowa,
  RozdzialUslugi,
} from "@/components/strona/Rozdzialy";

export { metadata } from "@/components/iteracja4/SiteFrame";

/**
 * Cała strona K3Flow: hero, a pod nim rozdziały (układ i kolory wybrane 2026-12-29, wcześniej /propozycja-3).
 * Kolejność: oferta → dowód (realizacje, opinie) → współpraca (przebieg, zespół) → rozmowa. Osobne podglądy sekcji są pod
 * własnymi adresami, np. /hero, /uslugi, /proces.
 */
export default function Home() {
  return (
    <SiteFrame
      sections={
        <Rozdzialy>
          <RozdzialUslugi />
          <RozdzialRealizacje />
          <RozdzialOpinie />
          <RozdzialProces />
          <RozdzialOnas />
          <RozdzialRozmowa />
        </Rozdzialy>
      }
    >
      <HomeHero />
    </SiteFrame>
  );
}
