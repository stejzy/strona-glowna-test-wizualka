"use client";

/** Strzałka pozioma (→) z hero iteracji 4 – na hover unosi się o 45° w górę (↗). */
export function ArrowIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g className="i4-ctaArrow">
        <path d="M5 12h14M13 6l6 6-6 6" />
      </g>
    </svg>
  );
}

/** Minimalistyczne potwierdzenie po wysłaniu formularza (symulacja do testów UX). */
export function SentPanel({
  title,
  summary,
  dark = false,
  onReset,
}: {
  title: string;
  summary: string;
  dark?: boolean;
  onReset: () => void;
}) {
  return (
    <div className={`k4-sent ${dark ? "k4-sentDark" : ""}`} role="status" aria-live="polite">
      <div className="k4-sentIcon" aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <h2 className="k4-sentTitle">{title}</h2>
      <p className="k4-sentDesc">{summary}</p>
      <button type="button" onClick={onReset} className="k4-sentReset">
        Wyślij kolejną wiadomość
      </button>
    </div>
  );
}
