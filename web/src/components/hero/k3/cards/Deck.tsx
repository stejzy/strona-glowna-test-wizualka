"use client";

import { useLayoutEffect, useRef, type CSSProperties } from "react";
import { WORKS } from "./data";
import { WorkCard } from "./WorkCard";

/** Odstęp talii od tytułu (px). */
const TITLE_GAP = 48;
/** Odstęp talii od górnej i dolnej krawędzi sekcji hero (px) – obrócone karty nie mogą się o nią obciąć. */
const EDGE_PAD = 28;

/**
 * 6 · Talia – karty rozłożone wachlarzem jak banknoty w dłoni („money spread”): każda następna przesunięta
 * w prawo i w dół i obrócona o kilka stopni więcej. Wsuwają się po kolei z prawego górnego rogu.
 * Pod kursorem karta wysuwa się w prawo spod poprzednich (miejsce na to jest zarezerwowane po prawej), a jej
 * „Zobacz szczegóły” zwija się do strzałki. Hover łapie <li>, które stoi w miejscu – rusza się tylko środek
 * (.k3-card-slide), więc karta nie „ucieka” spod kursora i nie migocze.
 * Geometria w globals.css (.k3-deck / .k3-card).
 *
 * Pole talii jest większe od pola po prawej: sięga w lewo aż do tytułu (wolne miejsce między tytułem a kartami)
 * oraz w górę i w dół do krawędzi sekcji. Mierzymy to w układzie (offset*), nie w getBoundingClientRect,
 * bo loader animuje tytuł transformacjami.
 */
export function CardDeck() {
  const n = WORKS.length;
  const ref = useRef<HTMLUListElement>(null);

  useLayoutEffect(() => {
    const deck = ref.current;
    const box = deck?.parentElement; // [data-showcase]
    const row = box?.offsetParent as HTMLElement | null; // wiersz tytuł + pole (relative)
    const section = deck?.closest("section");
    const title = section?.querySelector("h1");
    if (!deck || !box || !row || !section || !title) return;

    const fit = () => {
      const titleRight = title.offsetLeft + title.offsetWidth;
      const boxTop = row.offsetTop + box.offsetTop;
      const below = section.clientHeight - boxTop - box.offsetHeight;
      deck.style.left = `${Math.min(0, titleRight + TITLE_GAP - box.offsetLeft)}px`;
      deck.style.top = `${Math.min(0, EDGE_PAD - boxTop)}px`;
      deck.style.bottom = `${Math.min(0, EDGE_PAD - below)}px`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(section);
    ro.observe(title);
    return () => ro.disconnect();
  }, []);

  return (
    <ul ref={ref} aria-label="Realizacje" className="k3-deck m-0 list-none p-0">
      {WORKS.map((w, i) => (
        <li key={w.t} className="k3-card group/card cursor-pointer" style={{ "--i": i, zIndex: n - i } as CSSProperties}>
          <div className="k3-card-slide">
            <WorkCard work={w} priority={i === 0} className="k3-card-in" />
          </div>
        </li>
      ))}
    </ul>
  );
}
