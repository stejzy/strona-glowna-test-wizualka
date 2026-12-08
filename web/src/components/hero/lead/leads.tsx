"use client";

import { useEffect, useState } from "react";

/**
 * Opis pod tytułem hero (dawny wariant 3 „Rotujące słowo”): „Tworzymy” + zmieniające się co chwilę pomarańczowe
 * słowo (strony internetowe, sklepy internetowe, systemy rezerwacji, asystentów AI, automatyzacje) w jednej linii,
 * pod spodem „dla kogo”. `backdrop` = klasa jasnego podkładu (przy ruchliwych tłach).
 */

/**
 * Ile miejsca (px) w hero zajmuje wszystko poza tytułem (odstępy + opis z przyciskami) – z tego liczy się
 * wielkość tytułu, żeby opis z przyciskami zawsze mieścił się na pierwszym ekranie.
 */
export const LEAD_RESERVE = 200;

/* ───────────── Rotujące słowo ───────────── */

const ROTATING = ["strony internetowe", "sklepy internetowe", "systemy rezerwacji", "asystentów AI", "automatyzacje"];

/** Słowo zmieniające się co ~2,4 s z wjazdem od dołu. Szerokość stała (najdłuższe słowo), więc tekst nie skacze. */
function RotatingWord() {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setI((n) => (n + 1) % ROTATING.length), 2400);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <span aria-hidden="true" className="relative inline-grid overflow-hidden align-bottom">
      {/* Niewidoczne słowa rezerwują szerokość najdłuższego. */}
      {ROTATING.map((w) => (
        <span key={w} className="invisible col-start-1 row-start-1 whitespace-nowrap">
          {w}
        </span>
      ))}
      <span
        key={i}
        className="col-start-1 row-start-1 whitespace-nowrap k3-accent-text font-semibold text-orange-deep underline decoration-orange decoration-2 underline-offset-[6px] motion-safe:animate-[lead-word_.55s_cubic-bezier(.2,.8,.2,1)]"
      >
        {ROTATING[i]}
      </span>
    </span>
  );
}

export function Lead({ backdrop }: { backdrop: string }) {
  return (
    <div className={`min-w-0 max-w-[560px] ${backdrop}`}>
      <style>{`@keyframes lead-word{from{transform:translateY(70%);opacity:0}to{transform:none;opacity:1}}`}</style>
      {/* Czytniki ekranu dostają pełne zdanie zamiast migającego słowa. */}
      <p className="sr-only">
        Tworzymy strony internetowe, sklepy internetowe, systemy rezerwacji, asystentów AI i automatyzacje dla firm
        usługowych i średnich przedsiębiorstw.
      </p>
      <p aria-hidden="true" className="m-0 whitespace-nowrap text-[22px] font-medium leading-[1.3] min-[821px]:text-[26px]">
        Tworzymy <RotatingWord />
      </p>
      <p aria-hidden="true" className="m-0 mt-2 text-[16px] text-muted min-[821px]:text-[17px]">
        dla firm usługowych i średnich przedsiębiorstw.
      </p>
    </div>
  );
}
