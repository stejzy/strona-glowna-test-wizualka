"use client";

import { useEffect, useState } from "react";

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

/**
 * Minimalistyczna ikonka kopiowania – w spoczynku pokazuje wyłącznie ikonę,
 * a po najechaniu / fokusie płynnie wysuwa napis „Kopiuj” (po kliknięciu „Skopiowano”).
 */
export function CopyButton({ value, dark = false }: { value: string; dark?: boolean }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(t);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      // Brak dostępu do schowka w niepewnym kontekście – ignorujemy bez błędu.
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      className={`k4-copyBtn ${dark ? "k4-copyBtnDark" : ""} ${copied ? "is-copied" : ""}`}
      aria-label={copied ? "Skopiowano adres e-mail" : `Skopiuj ${value}`}
    >
      <span className="k4-copyIcon" aria-hidden="true">
        {copied ? (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 13l4 4L19 7" />
          </svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <rect x="9" y="9" width="11" height="11" rx="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
          </svg>
        )}
      </span>
      <span className="k4-copyReveal" aria-hidden="true">
        <span className="k4-copyText">{copied ? "Skopiowano" : "Kopiuj"}</span>
      </span>
    </button>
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
