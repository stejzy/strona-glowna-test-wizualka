/** Podpis w miejscu, na które nie ma jeszcze zdjęcia (steps.ts, `image`). */
export function PhotoSlot() {
  return (
    <span className="jd-ph">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="3" />
        <circle cx="9" cy="9" r="2" />
        <path d="m21 15-5-5L5 21" />
      </svg>
      Miejsce na zdjęcie
    </span>
  );
}
