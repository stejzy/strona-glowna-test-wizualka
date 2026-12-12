import { RollLabel } from "./RollLabel";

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

export function HeroCopy({ compactPortrait }: { compactPortrait: boolean }) {
  return (
    <div className="i4-copy i4-container">
      <p className={compactPortrait ? "i4-eyebrow i4-landscapeOnly" : "i4-eyebrow"}>
        Strony, sklepy i aplikacje – od pomysłu po{"\u00a0"}wdrożenie
      </p>
      <h1 className="i4-h1">
        <span>Zajmij się firmą, </span>
        <span>nam zostaw internet.</span>
      </h1>
      <div className="i4-row">
        {compactPortrait && <p className="i4-eyebrow i4-portraitOnly">Planujesz stronę, sklep lub aplikację?</p>}
        <p className="i4-h1 i4-accent">
          <span className="i4-accentWord">Porozmawiajmy</span>
          <span className="i4-accentDot">.</span>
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
