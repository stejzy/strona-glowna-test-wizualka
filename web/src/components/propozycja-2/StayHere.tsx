"use client";

import { useEffect } from "react";

/**
 * Tylko podglądy propozycji: przyciski i linki stopki prowadzą do sekcji strony głównej („/#kontakt”). Tu zostają na
 * oglądanej stronie, jeśli ma ona tę sekcję – inaczej każde „Umów rozmowę” przenosiłoby na „/”.
 */
export function StayHere() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element).closest?.<HTMLAnchorElement>('a[href^="/#"]');
      const id = link?.getAttribute("href")?.slice(2);
      const section = id ? document.getElementById(id) : null;
      if (!section) return;
      e.preventDefault();
      e.stopPropagation();
      window.history.pushState(null, "", `#${id}`);
      section.scrollIntoView();
      section.tabIndex = -1;
      section.style.outline = "none";
      section.focus({ preventScroll: true });
    };
    // Faza przechwytywania – przed obsługą kliknięcia w next/link.
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return null;
}
