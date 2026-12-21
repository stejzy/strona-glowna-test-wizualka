"use client";

import { useCallback, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { CtaArrow } from "./CtaButton";

/**
 * Para przycisków „poprzedni / następny” (2026-12-21) – jeden wzór dla przechodzenia między elementami
 * (pytania w FAQ, opinie w karuzeli). Same strzałki, bez napisu: opis dla czytnika ekranu w aria-label
 * („Poprzednie pytanie”…). Strzałka ta sama co w całym systemie (CtaArrow).
 *
 * Wygląd do wyboru (2026-12-21, pasek „Strzałki” w podglądach /faq i /opinie; wybór w ?strzalki= i w localStorage –
 * „/” pokazuje wybrany, bez wyboru – „Koła”). Style: iteracja4.css, „Przyciski strzałek”.
 *  0 Koła            – dwa pełne czarne koła, na hover niebieskie (pierwsza wersja);
 *  1 Pigułka         – jedna pigułka z cienkim obrysem, dwie połówki rozdzielone kreską;
 *  2 Pigułka z licznikiem – jak 1, a w środku „02 / 08” (gdy element zna swoją pozycję, np. FAQ);
 *  3 Dwie pigułki    – dwie osobne pigułki z obrysem, na hover wypełniają się kolorem tekstu;
 *  4 Szara pigułka   – jasnoszara pigułka bez obrysu (jak przełącznik), połówka na hover jaśnieje;
 *  5 Same strzałki   – bez tła i obrysu, tylko strzałki; na hover niebieskie i przesuwają się w swoją stronę.
 * `tone` – tło, na którym stoją: „ink” (domyślny) i „soft” na jasnym (w kołach soft = jasnoszare koła),
 * „inverse” na ciemnym. `canPrev`/`canNext` = false – przycisk wyszarzony.
 */
export const ARROW_LOOKS = [
  { id: "circle", num: "0", name: "Koła" },
  { id: "pill", num: "1", name: "Pigułka" },
  { id: "count", num: "2", name: "Pigułka z licznikiem" },
  { id: "pills", num: "3", name: "Dwie pigułki" },
  { id: "soft", num: "4", name: "Szara pigułka" },
  { id: "bare", num: "5", name: "Same strzałki" },
] as const;

export type ArrowLookId = (typeof ARROW_LOOKS)[number]["id"];

const CHANGE_EVENT = "i4-arrow-look-change";
const DEFAULT: ArrowLookId = "circle";
const STORAGE_KEY = "k3flow-strzalki";

function isLook(v: string | null): v is ArrowLookId {
  return ARROW_LOOKS.some((l) => l.id === v);
}

function readLook(): ArrowLookId {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get("strzalki");
    if (isLook(fromUrl)) return fromUrl;
    const stored = localStorage.getItem(STORAGE_KEY);
    if (isLook(stored)) return stored;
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

function useArrowLook() {
  return useSyncExternalStore(subscribe, readLook, () => DEFAULT);
}

const noSubscribe = () => () => {};
// W .i4-root – tam są zmienne kolorów strony (--i4-ink…), z których korzysta wygląd paska.
const getHost = () => document.querySelector<HTMLElement>(".i4-root") ?? document.body;

/** Pasek do porównania wyglądu strzałek – tylko w podglądach (/faq, /opinie), w prawym górnym rogu. */
export function ArrowNavBar() {
  const look = useArrowLook();
  const host = useSyncExternalStore(noSubscribe, getHost, () => null);

  const choose = useCallback((next: ArrowLookId) => {
    try {
      localStorage.setItem(STORAGE_KEY, next);
      const url = new URL(window.location.href);
      url.searchParams.set("strzalki", next);
      window.history.replaceState(window.history.state, "", url);
    } catch {}
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  if (!host) return null;
  return createPortal(
    <div className="i4-introBar i4-arrowBar" role="group" aria-label="Wygląd strzałek">
      <span className="i4-introBarLabel">Strzałki</span>
      {ARROW_LOOKS.map((l) => (
        <button key={l.id} type="button" className="i4-introBarBtn" aria-pressed={look === l.id} onClick={() => choose(l.id)}>
          <span className="i4-introBarNum">{l.num}</span>
          {l.name}
        </button>
      ))}
    </div>,
    host,
  );
}

export function ArrowNav({
  onPrev,
  onNext,
  canPrev = true,
  canNext = true,
  label = "",
  tone = "ink",
  position,
  className,
}: {
  onPrev: () => void;
  onNext: () => void;
  canPrev?: boolean;
  canNext?: boolean;
  /** Dopisek do opisu przycisków, np. „pytanie” → „Poprzednie pytanie”. */
  label?: string;
  tone?: "ink" | "soft" | "inverse";
  /** Pozycja (od 0) i liczba elementów – licznik w wyglądzie „Pigułka z licznikiem”. */
  position?: { index: number; total: number };
  className?: string;
}) {
  const look = useArrowLook();
  const suffix = label ? ` ${label}` : "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <div className={className ? `i4-arrowNav ${className}` : "i4-arrowNav"} data-tone={tone} data-look={look}>
      <button type="button" className="i4-arrowBtn" data-dir="prev" onClick={onPrev} disabled={!canPrev} aria-label={`Poprzednie${suffix}`}>
        <CtaArrow size={20} back />
      </button>
      {look === "count" && position && (
        <span className="i4-arrowCount" aria-hidden="true">
          {pad(position.index + 1)} <span>/</span> {pad(position.total)}
        </span>
      )}
      <button type="button" className="i4-arrowBtn" data-dir="next" onClick={onNext} disabled={!canNext} aria-label={`Następne${suffix}`}>
        <CtaArrow size={20} />
      </button>
    </div>
  );
}
