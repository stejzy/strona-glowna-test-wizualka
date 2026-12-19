"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import { LIVE_SERVICES } from "./data";
import { Uslugi } from "./Uslugi";

/* Wariant animacji zdjęcia (?a=1|2), zapamiętany też w localStorage – link z konkretnym wariantem można komuś
   wysłać. */
const A_KEY = "k3flow-uslugi-animacja";
const CHANGE_EVENT = "k3flow-uslugi-change";

/** Warianty rozwijania zdjęcia (2026-12-17) – czasy w uslugi.css. */
const ANIMS = [
  { id: "1", name: "Oryginalny", note: "Okno zdjęcia rośnie w bok i w dół razem z kartą." },
  {
    id: "2",
    name: "Najpierw w bok",
    note: "W bok razem z kartą, w dół dopiero od 0,4 s. Przy zwijaniu najpierw szybko chowa się dół zdjęcia.",
  },
] as const;
type AnimId = (typeof ANIMS)[number]["id"];
const isAnim = (v: string | null): v is AnimId => ANIMS.some((a) => a.id === v);
const DEFAULT: AnimId = "1"; // 2026-12-19, wybór klienta: „Oryginalny”

function readAnim(): AnimId {
  try {
    const a = new URLSearchParams(window.location.search).get("a");
    if (isAnim(a)) return a;
    const stored = localStorage.getItem(A_KEY);
    return isAnim(stored) ? stored : DEFAULT;
  } catch {
    return DEFAULT;
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("popstate", onChange);
  };
}

const useAnim = () => useSyncExternalStore(subscribe, readAnim, () => DEFAULT);

/**
 * Sama sekcja „Usługi” z obecnymi usługami (zapowiadane czekają w data.ts z `soon`) – na całej stronie („/”).
 * Animacja zdjęcia: wariant wybrany w podglądzie /uslugi (?a= albo localStorage).
 */
export function UslugiSection() {
  const anim = useAnim();
  return (
    <section id="uslugi" className="sv" data-anim={anim} aria-labelledby="sv-title">
      <Uslugi services={LIVE_SERVICES} all={false} />
    </section>
  );
}

/**
 * Podgląd sekcji „Usługi” (/uslugi, iteracja 4, 2026-12-17): sekcja i pasek z wyborem animacji zdjęcia (też klawisze
 * 1–2). Pasek chowa skrót H.
 */
export function UslugiPageClient() {
  const anim = useAnim();
  const current = ANIMS.find((a) => a.id === anim) ?? ANIMS[0];

  const write = useCallback((next: AnimId) => {
    try {
      localStorage.setItem(A_KEY, next);
      const url = new URL(window.location.href);
      url.searchParams.set("a", next);
      // dawne przełączniki: wariant sekcji (w), liczba usług (n), tempo (t) – już nieużywane
      for (const key of ["w", "n", "t"]) url.searchParams.delete(key);
      window.history.replaceState(window.history.state, "", url);
    } catch {}
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.target instanceof Element && e.target.closest("input, textarea, select, [contenteditable]")) return;
      if (isAnim(e.key)) write(e.key);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [write]);

  return (
    <>
      <UslugiSection />

      <aside className="sv-bar" aria-label="Przełącznik animacji w sekcji Usługi">
        <div className="sv-barRow">
          <span className="sv-barLabel">Animacja</span>
          <div className="sv-barGroup" role="group" aria-label="Wariant animacji zdjęcia">
            {ANIMS.map((a) => (
              <button
                key={a.id}
                type="button"
                className="sv-barBtn"
                aria-pressed={a.id === anim}
                title={`${a.note} (klawisz ${a.id})`}
                onClick={() => write(a.id)}
              >
                {a.id} · {a.name}
              </button>
            ))}
          </div>
        </div>
        <p className="sv-barNote">
          <strong>
            {current.id} · {current.name}.
          </strong>{" "}
          {current.note}
        </p>
      </aside>
    </>
  );
}
