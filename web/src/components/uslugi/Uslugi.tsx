import Link from "next/link";
import { CtaArrow } from "@/components/iteracja4/CtaButton";
import { SECTION, serviceHref, type Service } from "./data";
import { Photo, Soon } from "./parts";
import { PhotoCard } from "./PhotoCard";
import type { CardId } from "./UslugiPageClient";

/**
 * Sekcja „Usługi” (iteracja 4). Od 2026-12-21 karty mają stały rozmiar: trzy równe w rzędzie na szerokość treści,
 * na telefonie jedna pod drugą (wcześniej karuzela z kartą rozszerzaną po najechaniu). W karcie zdjęcie u góry, pod
 * nim nazwa, opis i link. Klikalna jest cała karta: pole linku „Zobacz szczegóły” rozciąga się na nią w CSS
 * (.sv-more::after). Usługa zapowiadana (`soon`) nie ma podstrony – zamiast linku stoi plakietka „Wkrótce”.
 * Wygląd karty (`card`): 1 – jak wyżej, 2 – zdjęcie na całą kartę (PhotoCard.tsx).
 */
export function Uslugi({ services, all, card }: { services: Service[]; all: boolean; card: CardId }) {
  return (
    <div className="sv-in i4-container">
      <header className="sv-head" data-head>
        <h2 id="sv-title" className="sv-title">
          {SECTION.title}
        </h2>
        <p className="sv-lead">{all ? SECTION.lead.all : SECTION.lead.now}</p>
      </header>

      <ul className="sv-cards">
        {services.map((s) =>
          card === "2" ? (
            <PhotoCard key={s.id} service={s} />
          ) : (
            <li key={s.id} className="sv-card" data-soon={s.soon || undefined}>
              <Photo service={s} />
              <h3 className="sv-name">{s.name}</h3>
              <p className="sv-cardLead">{s.lead}</p>
              {s.soon ? (
                <Soon />
              ) : (
                <Link href={serviceHref(s)} className="sv-more i4-arrowLink" aria-label={`Zobacz szczegóły: ${s.name}`}>
                  Zobacz szczegóły
                  <CtaArrow size={16} />
                </Link>
              )}
            </li>
          ),
        )}
      </ul>
    </div>
  );
}
