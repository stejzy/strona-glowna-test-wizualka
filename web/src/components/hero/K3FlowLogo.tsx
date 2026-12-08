/**
 * Znak K3Flow: masywne „K” złożone z trzech osobnych brył (K3 = trzy części, trzy obszary usług):
 * pionowy trzon, ukośne ramię i dolna noga zakończona łukiem – „flow”. Między bryłami wąskie szczeliny.
 * Kolor z `currentColor` (domyślnie czarny przez `text-ink` rodzica).
 * Inspiracja stylem geometrycznych znaków z brył – świadomie nie kopia żadnego istniejącego logo.
 */
export function K3FlowMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" fill="currentColor" className={`block ${className}`}>
      <path d="M3 3H12V29H3Z" />
      <path d="M14 11L22 3H31L14 20Z" />
      <path d="M14 22H20.5A8.5 7 0 0 1 29 29H14Z" />
    </svg>
  );
}
