import Link from "next/link";
import { BookingLink } from "../rozmowa/Launcher";

/**
 * Jeden przycisk główny strony (2026-12-17): „Skos bez poświaty” – czarna część z napisem i niebieski kafelek ze
 * strzałką rozdzielone skosem; na hover zamieniają się kolorami, a skos przechyla się w drugą stronę (style:
 * iteracja4.css, .i4-ctaSkew). Ten sam w hero, w nagłówku strony i na podstronach – zmienia się tylko rozmiar:
 * „hero” rośnie razem z hasłem, „header” i „page” mają stałą wielkość (data-size).
 * Domyślnie otwiera okno rezerwacji rozmowy.
 * `tone="light"` (2026-12-19) – przycisk drugorzędny tego samego kształtu: jasnoszara część z czarnym napisem
 * i czarny kafelek ze strzałką; na hover napis na czarnym, strzałka na niebieskim. Do działań innych niż kontakt
 * (np. „Zobacz realizację”), żeby czarno-niebieski główny został jeden na widok.
 */
export const CTA_LABEL = "Umów bezpłatną rozmowę";

/**
 * Strzałka pozioma (→, z `back` ←). W linkach ze strzałką (.i4-arrowLink) na hover przechyla się o 45° w górę –
 * obracamy grupę wewnątrz SVG, nie cały <svg>, żeby kreski nie „drgały” między pikselami. W przycisku głównym
 * zostaje pozioma (reaguje cały przycisk).
 */
export function CtaArrow({ size = 20, back = false }: { size?: number; back?: boolean }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <g className="i4-ctaArrow">
        <path d={back ? "M19 12H5M11 6l-6 6 6 6" : "M5 12h14M13 6l6 6-6 6"} />
      </g>
    </svg>
  );
}

type CtaLook = {
  size?: "hero" | "header" | "page";
  tone?: "primary" | "light";
  className?: string;
};

/** Wspólne atrybuty i wnętrze przycisku – ten sam wygląd w linku (CtaButton) i w przycisku formularza (CtaSubmit). */
function ctaProps({ size = "hero", tone = "primary", className }: CtaLook) {
  return {
    className: `i4-cta i4-ctaSkew${className ? ` ${className}` : ""}`,
    "data-size": size,
    "data-tone": tone === "light" ? "light" : undefined,
  };
}

function CtaInner({ label }: { label: string }) {
  return (
    <>
      <span className="i4-skewMain">
        <span className="i4-ctaLabel">{label}</span>
      </span>
      <span className="i4-skewTile" aria-hidden="true">
        <CtaArrow />
      </span>
    </>
  );
}

export function CtaButton({
  label = CTA_LABEL,
  href,
  size = "hero",
  tone = "primary",
  className,
}: {
  label?: string;
  href?: string;
} & CtaLook) {
  if (!href) return (
    <BookingLink {...ctaProps({ size, tone, className })}>
      <CtaInner label={label} />
    </BookingLink>
  );
  return (
    <Link href={href} {...ctaProps({ size, tone, className })}>
      <CtaInner label={label} />
    </Link>
  );
}

/**
 * Ten sam przycisk główny jako <button type="submit"> – do formularzy (2026-12-21: „Wyślij wiadomość” w sekcji
 * Kontakt). Domyślnie rozmiar „page”.
 */
export function CtaSubmit({ label, size = "page", ...look }: { label: string } & CtaLook) {
  return (
    <button type="submit" {...ctaProps({ size, ...look })}>
      <CtaInner label={label} />
    </button>
  );
}
