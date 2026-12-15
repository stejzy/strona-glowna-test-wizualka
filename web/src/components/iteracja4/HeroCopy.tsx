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

/**
 * Warianty przycisku pod hasłem: „roll” – kurtyna i rolka liter (strona główna), „slide” – kropka ze strzałką stoi
 * z lewej, a na hover przejeżdża w prawo, napis ustępuje jej w lewo (wariant z 2026-12-15, na /iteracja4);
 * „skew” – dwie części ze skośnym cięciem między nimi (napis i kafelek ze strzałką), na hover zamieniają się kolorami,
 * a skos przechyla się w drugą stronę (2026-12-15, na /iteracja4/przycisk-skos).
 */
export type CtaVariant = "roll" | "slide" | "skew";

function SkewCta() {
  return (
    <a href="#kontakt" className="i4-cta i4-ctaSkew">
      <span className="i4-skewMain">
        <span className="i4-ctaLabel">{CTA}</span>
      </span>
      <span className="i4-skewTile" aria-hidden="true">
        <Arrow />
      </span>
    </a>
  );
}

function SlideCta() {
  return (
    <a href="#kontakt" className="i4-cta i4-ctaSlide">
      <span className="i4-ctaLabel">{CTA}</span>
      {/* Puste kółko w układzie trzyma szerokość przycisku. Czarne wypełnienie (i4-ctaFill) w spoczynku jest kółkiem
          z lewej, na hover rozciąga się w kapsułę; strzałka jedzie po szynie (i4-ctaRail) razem z jego prawą krawędzią. */}
      <span className="i4-ctaDot i4-ctaGhost" aria-hidden="true" />
      <span className="i4-ctaFill" aria-hidden="true" />
      <span className="i4-ctaRail" aria-hidden="true">
        <span className="i4-ctaDot">
          <Arrow />
        </span>
      </span>
    </a>
  );
}

export function HeroCopy({ compactPortrait, cta = "roll" }: { compactPortrait: boolean; cta?: CtaVariant }) {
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
        {cta === "slide" ? (
          <SlideCta />
        ) : cta === "skew" ? (
          <SkewCta />
        ) : (
          <a href="#kontakt" className="i4-cta i4-roll">
            <RollLabel text={CTA} />
            <span className="i4-ctaDot">
              <Arrow />
            </span>
          </a>
        )}
      </div>
    </div>
  );
}
