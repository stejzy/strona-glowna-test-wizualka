"use client";

import { useEffect } from "react";
import "./section-head.css";

/**
 * Wejście nagłówków sekcji (2026-12-17): odsłania każdy [data-head], gdy wjeżdża w ekran (raz). Montowany raz,
 * w głównym układzie – działa tak samo na „/” i na podglądach sekcji.
 *
 * Nagłówki szukamy przy starcie i za każdym razem, gdy w dokumencie pojawi się coś nowego: React podczas hydracji
 * albo przejścia na inną stronę potrafi podmienić węzeł nagłówka, a stary, już obserwowany, wypada z dokumentu.
 * Atrybut data-shown dopisujemy dopiero, gdy React przejmie (zhydratuje) nagłówek – dopisany wcześniej byłby
 * zgłoszony jako niezgodność z HTML z serwera.
 */
export function SectionHeads() {
  useEffect(() => {
    const watched = new WeakSet<Element>();
    const waiting = new Set<HTMLElement>();
    let frame = 0;
    let scanFrame = 0;

    const hydrated = (el: HTMLElement) => Object.keys(el).some((k) => k.startsWith("__reactFiber"));
    const flush = () => {
      frame = 0;
      for (const el of waiting) {
        if (!el.isConnected) waiting.delete(el);
        else if (hydrated(el)) {
          el.dataset.shown = "";
          waiting.delete(el);
        }
      }
      if (waiting.size) frame = requestAnimationFrame(flush);
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          // W ekranie albo już nad nim (odświeżenie w połowie strony, skok na dół) – pokazujemy.
          if (entry.isIntersecting || entry.boundingClientRect.bottom < 0) {
            io.unobserve(entry.target);
            waiting.add(entry.target as HTMLElement);
          }
        }
        if (waiting.size && !frame) flush();
      },
      // Wielki margines u góry: nagłówek przeskoczony jednym ruchem (End, szybkie przewinięcie) też liczy się jako widziany.
      { rootMargin: "100000px 0px -12% 0px" },
    );

    const scan = () => {
      scanFrame = 0;
      for (const head of document.querySelectorAll<HTMLElement>("[data-head]:not([data-shown])")) {
        if (watched.has(head)) continue;
        watched.add(head);
        io.observe(head);
      }
    };
    const mo = new MutationObserver(() => {
      if (!scanFrame) scanFrame = requestAnimationFrame(scan);
    });
    mo.observe(document.body, { childList: true, subtree: true });
    scan();

    return () => {
      mo.disconnect();
      io.disconnect();
      cancelAnimationFrame(frame);
      cancelAnimationFrame(scanFrame);
    };
  }, []);

  return null;
}
