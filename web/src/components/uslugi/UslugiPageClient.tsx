"use client";

import { useEffect, useSyncExternalStore } from "react";
import { LIVE_SERVICES } from "./data";
import { Uslugi } from "./Uslugi";

/* Wygląd karty w adresie (?k=1|2) i w localStorage – sekcja na „/” pokaże to samo, a link można komuś wysłać. */
const KEY = "k3flow-uslugi-karta";
const PARAM = "k";
const CHANGE_EVENT = "k3flow-uslugi-change";

const CARDS = [
  { id: "1", name: "Zdjęcie nad tekstem", note: "Jasna karta: zdjęcie u góry, pod nim nazwa, opis i link." },
  {
    id: "2",
    name: "Pełne zdjęcie",
    note: "Zdjęcie na całą kartę, dół stopniowo się rozmywa, na nim nazwa, opis i wspólny przycisk strony.",
  },
] as const;
export type CardId = (typeof CARDS)[number]["id"];
const isCard = (v: string | null): v is CardId => CARDS.some((c) => c.id === v);
const DEFAULT: CardId = "1";

function read(): CardId {
  try {
    const k = new URLSearchParams(window.location.search).get(PARAM);
    if (isCard(k)) return k;
    const stored = localStorage.getItem(KEY);
    return isCard(stored) ? stored : DEFAULT;
  } catch {
    return DEFAULT;
  }
}

function write(next: CardId) {
  try {
    localStorage.setItem(KEY, next);
    const url = new URL(window.location.href);
    url.searchParams.set(PARAM, next);
    window.history.replaceState(window.history.state, "", url);
  } catch {}
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("popstate", onChange);
  };
}

const useCard = () => useSyncExternalStore(subscribe, read, () => DEFAULT);

/**
 * Sekcja „Usługi” z obecnymi usługami (zapowiadane czekają w data.ts z `soon`) – ta sama na całej stronie („/”)
 * i w podglądzie /uslugi, z wyglądem karty wybranym w podglądzie.
 */
export function UslugiSection() {
  const card = useCard();
  return (
    <section id="uslugi" className="sv" aria-labelledby="sv-title">
      <Uslugi services={LIVE_SERVICES} all={false} card={card} />
    </section>
  );
}

/** Podgląd /uslugi: sekcja i pasek z wyborem wyglądu karty (klawisze 1–2; pasek chowa skrót H). */
export function UslugiPageClient() {
  const card = useCard();
  const current = CARDS.find((c) => c.id === card) ?? CARDS[0];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.target instanceof Element && e.target.closest("input, textarea, select, [contenteditable]")) return;
      if (isCard(e.key)) write(e.key);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <UslugiSection />
      <aside className="sv-bar" aria-label="Przełącznik wyglądu kart w sekcji Usługi">
        <div className="sv-barRow">
          <span className="sv-barLabel">Karta</span>
          <div className="sv-barGroup" role="group" aria-label="Wygląd karty">
            {CARDS.map((c) => (
              <button
                key={c.id}
                type="button"
                className="sv-barBtn"
                aria-pressed={c.id === card}
                title={`${c.note} (klawisz ${c.id})`}
                onClick={() => write(c.id)}
              >
                {c.id} · {c.name}
              </button>
            ))}
          </div>
        </div>
        <p className="sv-barNote">{current.note}</p>
      </aside>
    </>
  );
}
