import Link from "next/link";

/**
 * Jeden przycisk główny strony (2026-12-17): „Skos bez poświaty” – czarna część z napisem i niebieski kafelek ze
 * strzałką rozdzielone skosem; na hover zamieniają się kolorami, a skos przechyla się w drugą stronę (style:
 * iteracja4.css, .i4-ctaSkew). Ten sam w hero, w nagłówku strony i na podstronach – zmienia się tylko rozmiar:
 * „hero” rośnie razem z hasłem, „header” i „page” mają stałą wielkość (data-size).
 * Zawsze prowadzi do sekcji kontaktu na stronie głównej.
 */
export const CONTACT_HREF = "/#kontakt";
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

export function CtaButton({
  label = CTA_LABEL,
  size = "hero",
  glow = false,
  className,
}: {
  label?: string;
  size?: "hero" | "header" | "page";
  /** Tylko do porównania w hero (wariant „Skos” z poświatą) – bazowo bez poświaty. */
  glow?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={CONTACT_HREF}
      className={`i4-cta i4-ctaSkew${className ? ` ${className}` : ""}`}
      data-hover={glow ? undefined : "dim"}
      data-size={size}
    >
      <span className="i4-skewMain">
        <span className="i4-ctaLabel">{label}</span>
      </span>
      <span className="i4-skewTile" aria-hidden="true">
        <CtaArrow />
      </span>
    </Link>
  );
}
