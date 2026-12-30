"use client";

import { useEffect } from "react";

/**
 * Wysokość hero i jasnych rozdziałów w zmiennej --pin-h. nasuwanie.css przykleja je dołem do dołu ekranu
 * (position: sticky), a sam CSS nie zna wysokości elementu.
 */
export function PinHeights() {
  useEffect(() => {
    const ro = new ResizeObserver((entries) => {
      for (const { target } of entries) {
        const el = target as HTMLElement;
        el.style.setProperty("--pin-h", `${el.offsetHeight}px`);
      }
    });
    for (const el of document.querySelectorAll(".i4-site :is(.i4-hero, .home-light)")) ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return null;
}
