"use client";

import { useEffect } from "react";

/** Znaki losowane przed „złamaniem szyfru” – małe litery, cyfry i kilka symboli, zbliżone szerokością do napisów menu. */
const GLYPHS = "abcdeghkmnoprsuwxyz0123456789/<>#";
const TICK = 45; // ms – co tyle niezłamana litera losuje nowy znak
const FIRST = 90; // ms – po tylu pierwsza litera staje na właściwym znaku
const STAGGER = 40; // ms – każda następna litera o tyle później

/**
 * Wariant „Szyfr” napisu w menu nagłówka (pasek: Napis w menu, data-nav-text="scramble"): po najechaniu kursorem
 * litery pogrubionej warstwy (.i3-labelB) przez chwilę losują znaki w kolorze akcentu (.i3-chScr, hover.css),
 * a potem po kolei, od lewej, stają na właściwych. Szerokość każdej litery jest na ten czas zablokowana, więc słowo
 * nie drga. Fokus z klawiatury od razu pokazuje stan końcowy (bez losowania); przy „ogranicz ruch” też bez losowania.
 * Napis dla czytników jest w osobnym .i3-sr, więc losowane znaki nie są czytane.
 */
export function NavScramble() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".i3-root");
    const motionOk = matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)");
    const cleanups = [...document.querySelectorAll<HTMLElement>(".i3-header .i3-navLink")].map((link) => {
      const letters = [...link.querySelectorAll<HTMLElement>(".i3-labelB .i3-ch")];
      const finals = letters.map((el) => el.textContent ?? "");
      let frame = 0;

      const reset = () => {
        cancelAnimationFrame(frame);
        letters.forEach((el, i) => {
          el.textContent = finals[i];
          el.classList.remove("i3-chScr");
          el.style.width = "";
        });
      };

      const start = () => {
        reset();
        if (root?.dataset.navText !== "scramble" || !motionOk.matches) return;
        letters.forEach((el) => (el.style.width = `${el.getBoundingClientRect().width}px`));
        const t0 = performance.now();
        let lastTick = -1;
        const step = (now: number) => {
          const t = now - t0;
          const tick = Math.floor(t / TICK);
          let pending = false;
          letters.forEach((el, i) => {
            if (finals[i].trim() === "") return; // spacja (twarda) zostaje
            if (t >= FIRST + i * STAGGER) {
              if (el.classList.contains("i3-chScr")) {
                el.textContent = finals[i];
                el.classList.remove("i3-chScr");
              }
              return;
            }
            pending = true;
            if (tick !== lastTick || !el.classList.contains("i3-chScr")) {
              el.textContent = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
              el.classList.add("i3-chScr");
            }
          });
          lastTick = tick;
          if (pending) frame = requestAnimationFrame(step);
          else reset();
        };
        frame = requestAnimationFrame(step);
      };

      link.addEventListener("pointerenter", start);
      link.addEventListener("pointerleave", reset);
      return () => {
        link.removeEventListener("pointerenter", start);
        link.removeEventListener("pointerleave", reset);
        reset();
      };
    });
    return () => cleanups.forEach((cleanup) => cleanup());
  }, []);

  return null;
}
