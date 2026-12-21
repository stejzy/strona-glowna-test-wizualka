import type { CSSProperties } from "react";
import { SECTION, type Service } from "./data";

/** Kolory usługi jako zmienne CSS (--sv-c – kolor, --sv-on – tekst na nim). */
export const tone = (s: Service) => ({ "--sv-c": s.color, "--sv-on": s.ink }) as CSSProperties;

/** Plakietka „Miejsce na zdjęcie”. */
export function PhotoTag() {
  return (
    <span className="sv-photoTag" aria-hidden="true">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="3" />
        <circle cx="9" cy="9" r="2" />
        <path d="m21 15-5-5L5 21" />
      </svg>
      Miejsce na zdjęcie
    </span>
  );
}

/** Zastępnik zdjęcia: pole w kolorze usługi z ikoną i podpisem, co ma przedstawiać zdjęcie. */
export function Photo({ service }: { service: Service }) {
  return (
    <div className="sv-photo" style={tone(service)} aria-hidden="true">
      <PhotoTag />
      <span className="sv-photoCap">{service.photo.replace(/^ZDJĘCIE:\s*/, "")}</span>
    </div>
  );
}

export function Soon() {
  return <span className="sv-soon">{SECTION.soon}</span>;
}
