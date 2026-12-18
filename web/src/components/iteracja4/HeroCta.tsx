"use client";

import { useCallback, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { CONTACT_HREF, CTA_LABEL, CtaArrow, CtaButton } from "./CtaButton";
import { RollLabel } from "./RollLabel";

const CTA = CTA_LABEL;

/**
 * Warianty przycisku pod hasłem, przełączane paskiem na dole strony głównej (2026-12-16, wcześniej osobne podstrony
 * /iteracja4 i /iteracja4/przycisk-skos):
 * „roll” – kurtyna i rolka liter; „slide” – kropka ze strzałką stoi z lewej, a na hover przejeżdża w prawo,
 * napis ustępuje jej w lewo; „skew” – dwie części ze skośnym cięciem między nimi (napis i kafelek ze strzałką),
 * na hover zamieniają się kolorami, a skos przechyla się w drugą stronę.
 * „skew-dim” (2026-12-17, wariant 4) – „Skos” bez poświaty, z tym samym hoverem (data-hover, style w iteracja4.css).
 * Domyślny i zawsze bazowy (2026-12-17): „skew-dim”. Wybór z paska trafia tylko do ?cta= w adresie (do porównania
 * i podlinkowania) – nie jest zapamiętywany, więc każde wejście na stronę bez ?cta= pokazuje wariant bazowy.
 */
export const CTA_VARIANTS = [
  { id: "roll", num: "1", name: "Rolka" },
  { id: "slide", num: "2", name: "Kropka w prawo" },
  { id: "skew", num: "3", name: "Skos" },
  { id: "skew-dim", num: "4", name: "Bez poświaty" },
] as const;

export type CtaVariant = (typeof CTA_VARIANTS)[number]["id"];

const CHANGE_EVENT = "i4-cta-change";
const DEFAULT: CtaVariant = "skew-dim";

function isCta(v: string | null): v is CtaVariant {
  return CTA_VARIANTS.some((c) => c.id === v);
}

function readCta(): CtaVariant {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get("cta");
    if (isCta(fromUrl)) return fromUrl;
  } catch {}
  return DEFAULT;
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("popstate", onChange);
  };
}

const noSubscribe = () => () => {};
const findBarHost = () => document.querySelector<HTMLElement>(".i4-root");

function RollCta() {
  return (
    <a href={CONTACT_HREF} className="i4-cta i4-roll">
      <RollLabel text={CTA} />
      <span className="i4-ctaDot">
        <CtaArrow />
      </span>
    </a>
  );
}

function SlideCta() {
  return (
    <a href={CONTACT_HREF} className="i4-cta i4-ctaSlide">
      <span className="i4-ctaLabel">{CTA}</span>
      {/* Puste kółko w układzie trzyma szerokość przycisku. Czarne wypełnienie (i4-ctaFill) w spoczynku jest kółkiem
          z lewej, na hover rozciąga się w kapsułę; strzałka jedzie po szynie (i4-ctaRail) razem z jego prawą krawędzią. */}
      <span className="i4-ctaDot i4-ctaGhost" aria-hidden="true" />
      <span className="i4-ctaFill" aria-hidden="true" />
      <span className="i4-ctaRail" aria-hidden="true">
        <span className="i4-ctaDot">
          <CtaArrow />
        </span>
      </span>
    </a>
  );
}

/** Przycisk w wybranym wariancie i pasek do przełączania wariantów. */
export function HeroCta() {
  const cta = useSyncExternalStore(subscribe, readCta, () => DEFAULT);

  const choose = useCallback((next: CtaVariant) => {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("cta", next);
      window.history.replaceState(window.history.state, "", url);
    } catch {}
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  // Pasek trafia do .i4-root (obok paska ładowania), a nie do .i4-copy: tam pointer-events: none (kliknięcia idą
  // do wstęgi), a .i4-hero ma własny kontekst warstw.
  const barHost = useSyncExternalStore(noSubscribe, findBarHost, () => null);

  const bar = (
    <div className="i4-introBar i4-ctaBar" role="group" aria-label="Wariant przycisku">
      <span className="i4-introBarLabel">Przycisk</span>
      {CTA_VARIANTS.map((v) => (
        <button key={v.id} type="button" className="i4-introBarBtn" aria-pressed={cta === v.id} onClick={() => choose(v.id)}>
          <span className="i4-introBarNum">{v.num}</span>
          {v.name}
        </button>
      ))}
    </div>
  );

  return (
    <>
      {cta === "slide" ? (
        <SlideCta />
      ) : cta === "skew" ? (
        <CtaButton glow />
      ) : cta === "skew-dim" ? (
        <CtaButton />
      ) : (
        <RollCta />
      )}
      {barHost && createPortal(bar, barHost)}
    </>
  );
}
