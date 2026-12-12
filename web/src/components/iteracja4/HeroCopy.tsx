/*
 * Treść hero iteracji 4: podtytuł, hasło (dwie linie w h1 + trzecia w kolorze akcentu) i pod nim czarny przycisk
 * rozmowy z kółkiem w akcencie – wg płócien I4-Haslo z artefaktu „Landing page – trzy koncepcje”.
 * Wybrane 2026-12-11: hasło 2 i akcent Vivid Azure+ #0a6aff (--i4-acc w iteracja4.css).
 */
import { RollLabel } from "./RollLabel";

const LINES = ["Ty zajmij się firmą,", "internet zostaw nam."] as const;
const ACCENT_LINE = "Porozmawiajmy.";
const CTA = "Umów bezpłatną rozmowę";

/**
 * Strzałka pozioma (→); na hover unosi się o 45° w górę (↗). Obracamy grupę wewnątrz SVG, nie cały <svg> – kreski
 * nie „drgają” między pikselami (jak w iteracji 3).
 */
function Arrow() {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <g className="i4-ctaArrow">
        <path d="M5 12h14M13 6l6 6-6 6" />
      </g>
    </svg>
  );
}

export function HeroCopy() {
  return (
    <div className="i4-copy i4-container">
      {/* Podtytuł (2026-12-12): bez zawężania do firm usługowych – akcent na to, że prowadzimy projekt od początku do końca.
          Twarda spacja w „po wdrożenie” – na wąskich ekranach słowo „wdrożenie” nie zostaje samo w drugiej linii. */}
      <p className="i4-eyebrow">Strony, sklepy i aplikacje – od pomysłu po{"\u00a0"}wdrożenie</p>
      <h1 className="i4-h1">
        {LINES.map((line) => (
          <span key={line}>{line} </span>
        ))}
      </h1>
      <div className="i4-row">
        {/* Słowo czarne, kropka w kolorze akcentu (wybrane 2026-12-12). */}
        <p className="i4-h1 i4-accent">
          <span className="i4-accentWord">{ACCENT_LINE.slice(0, -1)}</span>
          <span className="i4-accentDot">{ACCENT_LINE.slice(-1)}</span>
        </p>
        <a href="#kontakt" className="i4-cta i4-roll">
          <RollLabel text={CTA} />
          <span className="i4-ctaDot">
            <Arrow />
          </span>
        </a>
      </div>
    </div>
  );
}
