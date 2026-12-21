"use client";

import { useCallback, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

/**
 * Warianty logo w nagłówku (2026-12-20):
 * - „K3Flow” – obecne: znak + napis K3Flow (Geist Bold), w jednej linii;
 * - „Digital Agency” – z obrazka od klienta: ten sam znak, ale wysoki na dwie linie, obok „K3Flow” (kontury
 *   Inter Tight Bold, te same co w logo z iteracji 3) i pod nim „DIGITAL AGENCY” (Inter Regular, rozstrzelone).
 * Jak przy linkach menu (NavHover.tsx): pasek tylko w podglądzie /hero, wybór w ?logo= i w localStorage – „/”
 * pokazuje wariant wybrany na /hero (bez wyboru – „Digital Agency”, domyślne od 2026-12-20). Style: iteracja4.css, „Logo – wariant Digital Agency”.
 */
export const LOGOS = [
  { id: "k3flow", num: "1", name: "K3Flow" },
  { id: "agency", num: "2", name: "Digital Agency" },
] as const;

export type LogoId = (typeof LOGOS)[number]["id"];

const CHANGE_EVENT = "i4-logo-change";
const DEFAULT: LogoId = "agency"; // od 2026-12-20 – „Digital Agency” domyślne, także na „/”
const STORAGE_KEY = "k3flow-logo";

function isLogo(v: string | null): v is LogoId {
  return LOGOS.some((l) => l.id === v);
}

function readLogo(): LogoId {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get("logo");
    if (isLogo(fromUrl)) return fromUrl;
    const stored = localStorage.getItem(STORAGE_KEY);
    if (isLogo(stored)) return stored;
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

export function useLogoVariant() {
  return useSyncExternalStore(subscribe, readLogo, () => DEFAULT);
}

const noSubscribe = () => () => {};
const findBarHost = () => document.querySelector<HTMLElement>(".i4-root[data-hero-bars]");

/** Pasek do przełączania logo – stoi nad paskiem linków menu. */
export function LogoBar() {
  const logo = useLogoVariant();
  const barHost = useSyncExternalStore(noSubscribe, findBarHost, () => null);

  const choose = useCallback((next: LogoId) => {
    try {
      localStorage.setItem(STORAGE_KEY, next);
      const url = new URL(window.location.href);
      url.searchParams.set("logo", next);
      window.history.replaceState(window.history.state, "", url);
    } catch {}
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  if (!barHost) return null;
  return createPortal(
    <div className="i4-introBar i4-logoBar" role="group" aria-label="Wariant logo">
      <span className="i4-introBarLabel">Logo</span>
      {LOGOS.map((l) => (
        <button key={l.id} type="button" className="i4-introBarBtn" aria-pressed={logo === l.id} onClick={() => choose(l.id)}>
          <span className="i4-introBarNum">{l.num}</span>
          {l.name}
        </button>
      ))}
    </div>,
    barHost,
  );
}

/** Znak K3Flow (trzy łukowe ramiona co 120°) – ten sam we wszystkich wariantach i w /iteracja4/logo-znak.svg. */
export const MARK_PATH =
  "M9.17 86.6A46.63 46.63 0 0 1 90.83 86.6L68.31 99.6L54.83 76.25A5.58 5.58 0 0 0 45.17 76.25L31.69 99.6ZM40.83 0A46.63 46.63 0 0 1 0 70.71L0 44.72L26.96 44.72A5.58 5.58 0 0 0 31.79 36.35L18.31 13ZM100 70.71A46.63 46.63 0 0 1 59.17 0L81.69 13L68.21 36.35A5.58 5.58 0 0 0 73.04 44.72L100 44.72Z";

/*
 * Litery „K3Flow” – kontury Inter Tight Bold (1 em = 100 j., wersaliki 72 j., linia bazowa y = 80), rozstawione
 * jak na obrazku logo (lewa krawędź K w x = 0, ostatnie „w” kończy się w x ≈ 342). [litera, przesunięcie x, kształt].
 */
export const WORD: [string, number, string][] = [
  ["K", -4.64, "M4.64 80L4.64 8L19.81 8L19.81 39.75L20.78 39.75L46.68 8L64.9 8L38.22 40.23L65.23 80L47.02 80L27.3 50.43L19.81 59.56L19.81 80Z"],
  ["3", 59.83, "M30.83 80.97Q22.9 80.97 16.79 78.26Q10.68 75.55 7.15 70.75Q3.62 65.94 3.53 59.66L18.8 59.66Q18.94 62.27 20.54 64.25Q22.13 66.23 24.81 67.32Q27.5 68.4 30.83 68.4Q34.31 68.4 36.99 67.19Q39.67 65.99 41.17 63.81Q42.67 61.64 42.67 58.79Q42.67 55.84 41.07 53.64Q39.48 51.44 36.53 50.19Q33.58 48.93 29.48 48.93L22.76 48.93L22.76 37.72L29.48 37.72Q32.96 37.72 35.57 36.51Q38.17 35.3 39.67 33.18Q41.17 31.05 41.17 28.25Q41.17 25.49 39.89 23.46Q38.61 21.43 36.34 20.27Q34.07 19.11 30.97 19.11Q27.83 19.11 25.27 20.23Q22.71 21.34 21.17 23.34Q19.62 25.35 19.57 28.1L4.93 28.1Q5.03 21.87 8.46 17.13Q11.89 12.4 17.76 9.72Q23.63 7.03 31.02 7.03Q38.51 7.03 44.09 9.74Q49.68 12.45 52.77 17.04Q55.86 21.63 55.86 27.33Q55.86 33.37 52.09 37.4Q48.32 41.44 42.28 42.55L42.28 43.08Q50.21 44.1 54.34 48.59Q58.47 53.08 58.47 59.8Q58.47 65.94 54.92 70.72Q51.37 75.51 45.13 78.24Q38.9 80.97 30.83 80.97Z"],
  ["F", 122.56, "M4.64 80L4.64 8L52.28 8L52.28 20.56L19.81 20.56L19.81 40.33L49.14 40.33L49.14 52.65L19.81 52.65L19.81 80Z"],
  ["l", 178.48, "M19.33 8L19.33 80L4.4 80L4.4 8Z"],
  ["o", 204.23, "M28.7 81.06Q20.54 81.06 14.57 77.56Q8.6 74.06 5.39 67.8Q2.17 61.54 2.17 53.23Q2.17 44.82 5.39 38.56Q8.6 32.31 14.57 28.8Q20.54 25.3 28.7 25.3Q36.92 25.3 42.89 28.8Q48.85 32.31 52.07 38.56Q55.28 44.82 55.28 53.23Q55.28 61.54 52.07 67.8Q48.85 74.06 42.89 77.56Q36.92 81.06 28.7 81.06ZM28.8 69.37Q32.52 69.37 35.03 67.27Q37.55 65.17 38.83 61.49Q40.11 57.82 40.11 53.13Q40.11 48.4 38.83 44.77Q37.55 41.15 35.03 39.07Q32.52 36.99 28.8 36.99Q25.03 36.99 22.49 39.07Q19.96 41.15 18.68 44.77Q17.4 48.4 17.4 53.13Q17.4 57.82 18.68 61.49Q19.96 65.17 22.49 67.27Q25.03 69.37 28.8 69.37Z"],
  ["w", 261.79, "M14.98 80L0.29 25.98L15.46 25.98L23.82 62.31L24.31 62.31L33.05 25.98L47.89 25.98L56.73 62.07L57.21 62.07L65.43 25.98L80.55 25.98L65.86 80L50.06 80L40.78 46.03L40.11 46.03L30.83 80Z"],
];

/**
 * Napis wariantu „Digital Agency”. Ten sam układ współrzędnych co litery. Podpis DIGITAL AGENCY (2026-12-20)
 * mniejszy niż na obrazku – wersaliki 23,3 j. zamiast 26,4 j. (ok. ⅓ wysokości K3Flow) – ale rozstrzelony tak, by
 * jak na obrazku szedł pod całym napisem: od lewej krawędzi „K” (x = 0) do prawej krawędzi „w” (x ≈ 342,3).
 * Odstęp liter policzony z metryk Inter (D zaczyna się 0,08 em za początkiem, Y kończy 0,019 em przed końcem).
 * viewBox obejmuje tylko blok napisu (od góry wersalików K3Flow do linii bazowej podpisu) – CSS ustawia go na
 * środku wysokości znaku.
 * overflow: visible – podpis stoi na samej dolnej krawędzi viewBox; bez tego przeglądarka ścinała mu dół liter.
 */
export function AgencyWordmark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 8 342.4 110.28" style={{ overflow: "visible" }} fill="currentColor" aria-hidden="true" focusable="false">
      {WORD.map(([ch, x, d]) => (
        <path key={ch} d={d} transform={`translate(${x} 0)`} />
      ))}
      <text
        x="-2.56"
        y="118.28"
        fontSize="32"
        style={{ fontFamily: "var(--font-inter), sans-serif", fontWeight: 400, letterSpacing: "0.1814em" }}
      >
        DIGITAL AGENCY
      </text>
    </svg>
  );
}
