import { LIVE_SERVICES, SECTION } from "./data";
import { PhotoCard } from "./PhotoCard";

/**
 * Sekcja „Usługi” (iteracja 4): trzy równe karty w rzędzie na szerokość treści, na telefonie jedna pod drugą. Karta to
 * „Pełne zdjęcie” (PhotoCard.tsx): zdjęcie na całą kartę, na rozmytym dole nazwa, opis i przycisk; klikalna jest cała.
 * Usługa zapowiadana (`soon`) nie ma podstrony – zamiast przycisku stoi plakietka „Wkrótce”; na razie pokazujemy tylko
 * obecne usługi, zapowiadane czekają w data.ts. Ta sama sekcja na „/” i w podglądzie /uslugi.
 */
export function UslugiSection() {
  return (
    <section id="uslugi" className="sv" aria-labelledby="sv-title">
      <div className="sv-in i4-container">
        <header className="sv-head" data-head>
          <h2 id="sv-title" className="sv-title">
            {SECTION.title}
          </h2>
          <p className="sv-lead">{SECTION.lead.now}</p>
        </header>

        <ul className="sv-cards">
          {LIVE_SERVICES.map((s) => (
            <PhotoCard key={s.id} service={s} />
          ))}
        </ul>
      </div>
    </section>
  );
}
