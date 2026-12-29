"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { RIBBON_CONFIG } from "./ribbonConfig";
import { ribbonEngine, type RibbonElement } from "./ribbonEngine";
import { RibbonPoster } from "./RibbonPoster";

/*
 * Wstęga i obracany znak K3Flow w jednym płótnie; `.i4-spin` to niewidoczny przycisk na znaku.
 * Kształt, kolory i shadery: ribbonConfig.ts, rysowanie: ribbonEngine.ts.
 *
 * Start (2026-12-29): silnik jest wpisany w HTML strony i rusza od razu, gdy przeglądarka go wczyta – inaczej na telefonie
 * wstęga czekała na pobranie i uruchomienie całego kodu strony i pojawiała się długo po tekście. React potem tylko ją
 * przejmuje. Przy przejściu z innej podstrony skrypt się nie wykona, więc silnik uruchamia wtedy useEffect.
 * Pauza poza ekranem i w ukrytej karcie, przy „ogranicz ruch” jedna nieruchoma klatka. Bez WebGL i bez JavaScriptu widać
 * pierwszą klatkę jako obraz (RibbonPoster.tsx).
 */
const EMPTY = { __html: "" }; // zawartością (płótnem) zarządza silnik, React jej nie dotyka
const START = {
  __html: `(${ribbonEngine})(document.querySelector(".i4-ribbon[data-live]"),${JSON.stringify(RIBBON_CONFIG).replace(/</g, "\\u003c")})`,
};
const never = () => () => {};

export function RibbonWide() {
  const wrapRef = useRef<HTMLDivElement>(null);
  // Skrypt tylko w HTML-u z serwera; po przejęciu strony przez Reacta znika.
  const inHtml = useSyncExternalStore(never, () => false, () => true);
  const releaseRef = useRef(0);
  useEffect(() => {
    const wrap: RibbonElement | null = wrapRef.current;
    if (!wrap) return;
    clearTimeout(releaseRef.current);
    ribbonEngine(wrap, RIBBON_CONFIG); // nic nie robi, gdy wstęga już działa
    // Z opóźnieniem: w trybie deweloperskim React odłącza i od razu podłącza komponent – wtedy nic nie gaśnie.
    return () => {
      releaseRef.current = window.setTimeout(() => wrap.__ribbon?.());
    };
  }, []);
  return (
    <>
      <div
        ref={wrapRef}
        className="i4-ribbon"
        data-live=""
        aria-hidden="true"
        dangerouslySetInnerHTML={EMPTY}
        suppressHydrationWarning
      />
      <RibbonPoster />
      <button type="button" className="i4-spin" aria-label="Obróć znak K3Flow" suppressHydrationWarning />
      {inHtml && <script dangerouslySetInnerHTML={START} suppressHydrationWarning />}
    </>
  );
}
