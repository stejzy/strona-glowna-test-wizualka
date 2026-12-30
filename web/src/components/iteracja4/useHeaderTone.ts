"use client";

import { useEffect, type RefObject } from "react";

/** Rozdział strony (components/strona/Rozdzialy.tsx) → kolor nagłówka nad nim. */
const TONES = { "home-dark": "dark", "home-blue": "blue", "home-talk": "talk" } as const;

/**
 * Nagłówek dopasowany do sekcji, nad którą stoi: data-tone = dark | blue | talk (na bieli i w hero brak). Kolory
 * w naglowek.css. Liczy się rozdział pod środkiem paska; rozdziały nasuwają się na siebie, więc wygrywa ostatni,
 * który już tam dojechał. Atrybut wpisujemy wprost, bez ponownego rysowania Reacta przy przewijaniu.
 */
export function useHeaderTone(header: RefObject<HTMLElement | null>) {
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = header.current;
      if (!el) return;
      const middle = el.offsetHeight / 2;
      let tone = "";
      for (const chapter of document.querySelectorAll(".home > *")) {
        if (chapter.getBoundingClientRect().top > middle) break;
        tone = Object.entries(TONES).find(([name]) => chapter.classList.contains(name))?.[1] ?? "";
      }
      if ((el.getAttribute("data-tone") ?? "") === tone) return;
      if (tone) el.setAttribute("data-tone", tone);
      else el.removeAttribute("data-tone");
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, [header]);
}
