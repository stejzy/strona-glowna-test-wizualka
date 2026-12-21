import type { ReactNode } from "react";

/* Małe scenki etapów (2026-12-21) do układu na telefon i tablet (Road.tsx), na białych „kartkach”. Kolory z klas sc-* (jak-dzialamy.css). Kolejność jak w steps.ts. */

const Check = ({ x, y }: { x: number; y: number }) => (
  <path className="sc-check" d={`M${x} ${y}l3 3 6-6`} />
);

const Browser = ({ children }: { children: ReactNode }) => (
  <>
    <rect className="sc-paper" x="45" y="8" width="150" height="104" rx="9" />
    <path className="sc-line" d="M45 24h150" />
    <circle className="sc-soft" cx="55" cy="16" r="2.5" />
    <circle className="sc-soft" cx="63" cy="16" r="2.5" />
    <circle className="sc-soft" cx="71" cy="16" r="2.5" />
    {children}
  </>
);

const SCENES: ReactNode[] = [
  // Kontakt: wiadomość i pisząca się odpowiedź
  <>
    <rect className="sc-paper" x="24" y="16" width="130" height="38" rx="14" />
    <text x="38" y="39">Potrzebuję strony</text>
    <rect className="sc-paper" x="146" y="66" width="70" height="36" rx="14" />
    <circle className="sc-acc" cx="168" cy="84" r="4" />
    <circle className="sc-acc sc-mid" cx="181" cy="84" r="4" />
    <circle className="sc-acc sc-low" cx="194" cy="84" r="4" />
  </>,
  // Konsultacja: kalendarz z wybranym dniem i lista tematów
  <>
    <rect className="sc-paper" x="26" y="12" width="92" height="96" rx="10" />
    <path className="sc-line" d="M26 32h92" />
    <rect className="sc-ink" x="38" y="20" width="34" height="5" rx="2.5" />
    {[0, 1, 2].flatMap(row =>
      [0, 1, 2, 3].map(col => (
        <rect
          key={`${row}${col}`}
          className={row === 1 && col === 2 ? "sc-acc" : "sc-soft"}
          x={36 + col * 19}
          y={41 + row * 21}
          width="14"
          height="14"
          rx="4"
        />
      )),
    )}
    <rect className="sc-paper" x="130" y="22" width="86" height="76" rx="10" />
    {["Firma", "Klienci", "Cel"].map((label, i) => (
      <g key={label}>
        <Check x={141} y={42 + i * 21} />
        <text x="157" y={46 + i * 21}>{label}</text>
      </g>
    ))}
  </>,
  // Projekt, termin i wycena: szkic strony i dwie karteczki
  <>
    <rect className="sc-paper" x="26" y="8" width="104" height="104" rx="10" />
    <rect className="sc-soft" x="36" y="18" width="84" height="38" rx="5" />
    <rect className="sc-ink" x="36" y="65" width="56" height="6" rx="3" />
    <rect className="sc-soft" x="36" y="77" width="78" height="4" rx="2" />
    <rect className="sc-acc" x="36" y="90" width="34" height="12" rx="6" />
    {["Termin", "Wycena"].map((label, i) => (
      <g key={label}>
        <rect className="sc-paper" x="116" y={24 + i * 42} width="100" height="32" rx="10" />
        <text x="128" y={44 + i * 42}>{label}</text>
        <Check x={195} y={40 + i * 42} />
      </g>
    ))}
  </>,
  // Projektowanie i budowa: strona składana z klocków, kursor
  <>
    <Browser>
      <rect className="sc-ink" x="57" y="35" width="62" height="7" rx="3.5" />
      <rect className="sc-soft" x="57" y="48" width="48" height="5" rx="2.5" />
      <rect className="sc-acc" x="57" y="61" width="40" height="14" rx="7" />
      <rect className="sc-drop" x="129" y="34" width="54" height="42" rx="6" />
      <rect className="sc-soft" x="57" y="85" width="38" height="17" rx="4" />
      <rect className="sc-soft" x="101" y="85" width="38" height="17" rx="4" />
      <rect className="sc-soft" x="145" y="85" width="38" height="17" rx="4" />
    </Browser>
    <path className="sc-cursor" d="M158 56l6 20 4.5-7.5 8.5-2z" />
  </>,
  // Wdrożenie: gotowa strona z potwierdzeniem publikacji
  <>
    <Browser>
      <rect className="sc-soft" x="57" y="34" width="126" height="34" rx="5" />
      <rect className="sc-soft" x="57" y="85" width="126" height="17" rx="4" />
    </Browser>
    <rect className="sc-paper" x="62" y="52" width="116" height="34" rx="17" />
    <circle className="sc-acc" cx="80" cy="69" r="9" />
    <path className="sc-check sc-onAcc" d="M76 69l3 3 5.5-5.5" />
    <text x="96" y="73">Strona działa</text>
  </>,
  // Wsparcie: pytanie i odpowiedź
  <>
    <rect className="sc-paper" x="24" y="14" width="122" height="38" rx="14" />
    <text x="38" y="37">Coś nie działa</text>
    <rect className="sc-paper" x="92" y="66" width="124" height="38" rx="14" />
    <Check x={105} y={85} />
    <text x="122" y="89">Już pomagamy</text>
  </>,
];

/** Scenka etapu – ozdoba, dla czytnika ekranu wystarcza tytuł i opis. */
export function Scene({ index }: { index: number }) {
  return (
    <svg className="jd-scene" viewBox="0 0 240 120" aria-hidden="true">
      {SCENES[index]}
    </svg>
  );
}
