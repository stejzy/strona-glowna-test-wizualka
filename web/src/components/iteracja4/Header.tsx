import { NavLinks } from "./NavLinks";
import { RollLabel } from "./RollLabel";

/**
 * Nagłówek iteracji 4 (wariant 1 „Klasyczny”, wybrany 2026-12-12): logo z iteracji 3 z lewej, menu na środku, czarny
 * przycisk „Umów rozmowę” z prawej (hover „Kurtyna i rolka” jak w hero). Do 760 px tylko logo i przycisk menu.
 */
export function Header() {
  return (
    <header className="i4-header i4-container">
      <div className="i4-bar">
        <a href="/iteracja4" className="i4-logo" aria-label="K3Flow – strona główna">
          {/* Znak (2026-12-12): trzy łukowe ramiona co 120° z zaokrąglonym wcięciem, w kolorze tekstu (currentColor);
              ten sam kształt w /iteracja4/logo-znak.svg. Wcześniej: niebieskie kółko z obrazka (logo-znak.png).
              Po nim napis K3Flow (Geist Bold, jak w logo z iteracji 3). Powrót do pasów: <Logo className="i4-logoSvg" />
              z "@/components/iteracja3/Logo". */}
          <svg className="i4-logoMark" viewBox="0 0 100 99.6" fill="currentColor" aria-hidden="true" focusable="false">
            <path d="M9.17 86.6A46.63 46.63 0 0 1 90.83 86.6L68.31 99.6L54.83 76.25A5.58 5.58 0 0 0 45.17 76.25L31.69 99.6ZM40.83 0A46.63 46.63 0 0 1 0 70.71L0 44.72L26.96 44.72A5.58 5.58 0 0 0 31.79 36.35L18.31 13ZM100 70.71A46.63 46.63 0 0 1 59.17 0L81.69 13L68.21 36.35A5.58 5.58 0 0 0 73.04 44.72L100 44.72Z" />
          </svg>
          <svg className="i4-logoSvg" viewBox="94 6 340 76" fill="currentColor" aria-hidden="true" focusable="false">
            <text
              x="89.75"
              y="80"
              fontSize="100"
              fontWeight="700"
              style={{ fontFamily: "var(--font-geist), sans-serif", letterSpacing: "-0.045em" }}
            >
              K3Flow
            </text>
          </svg>
        </a>
        <NavLinks />
        <div className="i4-actions">
          <a href="#kontakt" className="i4-hcta i4-roll">
            <RollLabel text="Umów rozmowę" />
          </a>
          {/* Na telefonie (wzór 2026-12-12): napis „Menu” i dwie kreski, bez obramowania. */}
          <button type="button" className="i4-menu">
            <span className="i4-menuLabel">Menu</span>
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
              <path d="M3 7.5h14M3 12.5h14" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}
