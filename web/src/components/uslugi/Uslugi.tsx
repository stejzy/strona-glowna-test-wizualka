"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import { SECTION, serviceHref, type Service } from "./data";
import { Photo, Soon, tone } from "./parts";
import { CtaArrow } from "@/components/iteracja4/CtaButton";

/**
 * Sekcja „Usługi” (iteracja 4, 2026-12-16; wybrany wariant 8 z 8 – „Karuzela bez przycisków”, inspiracja: „What We
 * Do”). Nagłówek jak w „Jak działamy” (tytuł z lewej, opis z prawej), pod nim karty przewijane w bok do prawej
 * krawędzi ekranu. Każda karta ma zdjęcie: w zwiniętej stoi w wolnym miejscu między nazwą a opisem, a wybrana karta –
 * najechana albo z klawiatury – rozszerza się i zdjęcie płynnie przejeżdża na jej lewą część (2026-12-16). Pod kartami paski
 * na środku: pokazują, która usługa jest wybrana, a kliknięcie paska przewija do niej. Kolejne usługi wydłużają pas,
 * układ się nie zmienia.
 */
export function Uslugi({ services, all }: { services: Service[]; all: boolean }) {
  const [open, setOpen] = useState(0);
  const track = useRef<HTMLUListElement>(null);
  const router = useRouter();

  const go = (i: number) => {
    setOpen(i);
    const card = track.current?.children[i] as HTMLElement | undefined;
    const el = track.current;
    if (card && el) {
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollTo({ left: card.offsetLeft - el.offsetLeft, behavior: still ? "auto" : "smooth" });
    }
  };

  /* Najechanie myszą (2026-12-16, płynność): kartę rozwija dopiero ruch kursora nad nią i chwila zatrzymania (70 ms).
     Wcześniej (mouseenter) karty, które przesuwały się pod nieruchomym kursorem w trakcie animacji, same się
     rozwijały jedna po drugiej. Przesuwanie karty pod kursorem nie wywołuje pointermove, więc teraz to nie zachodzi. */
  const pending = useRef<number | null>(null);
  const hoverTimer = useRef(0);
  const cancelHover = () => {
    window.clearTimeout(hoverTimer.current);
    pending.current = null;
  };
  const hoverTo = (i: number, e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    if (i === open) return cancelHover();
    if (pending.current === i) return;
    cancelHover();
    pending.current = i;
    hoverTimer.current = window.setTimeout(() => {
      pending.current = null;
      setOpen(i);
    }, 70);
  };
  useEffect(() => () => window.clearTimeout(hoverTimer.current), []);

  /* Na telefonie (karty równej szerokości, bez najeżdżania) paski idą za przesuwaniem palcem: aktywna jest karta
     najbliżej lewej krawędzi pasa, a na samym końcu – ostatnia. Na komputerze aktywną kartę wybiera najechanie. */
  const frame = useRef(0);
  const onScroll = () => {
    cancelAnimationFrame(frame.current);
    // Odczyt w następnej klatce – po ustaleniu pozycji (przyciąganie kart, skok na koniec pasa).
    frame.current = requestAnimationFrame(() => {
      const el = track.current;
      if (!el || !matchMedia("(max-width: 900px)").matches) return;
      const cards = Array.from(el.children) as HTMLElement[];
      const atEnd = el.scrollLeft >= el.scrollWidth - el.clientWidth - 2;
      const dist = (c: HTMLElement) => Math.abs(c.offsetLeft - el.offsetLeft - el.scrollLeft);
      let best = 0;
      cards.forEach((c, i) => {
        if (dist(c) < dist(cards[best])) best = i;
      });
      setOpen(atEnd ? cards.length - 1 : best);
    });
  };

  /* Miejsce na zdjęcie w zwiniętej karcie (2026-12-16): w opisie karty jest pusty „slot” między nazwą a kreską.
     Zdjęcie leży nad kartą (position: absolute) i dostaje pozycję slotu w zmiennych --sv-slot-top / --sv-slot-h;
     w rozwiniętej karcie CSS odsłania lewą część – przejście clip-path daje płynny ruch.
     Slot ma tę samą pozycję w obu stanach (opis karty ma stałą szerokość), więc wystarczy mierzyć przy zmianie
     rozmiaru. */
  useLayoutEffect(() => {
    const el = track.current;
    if (!el) return;
    const measure = () => {
      for (const card of Array.from(el.children) as HTMLElement[]) {
        const slot = card.querySelector<HTMLElement>(".sv-slot");
        if (!slot) continue;
        // Pozycja względem karty – opis (.sv-body) ma position: relative, więc sumujemy po drodze.
        let top = slot.offsetTop;
        for (let p = slot.offsetParent as HTMLElement | null; p && p !== card; p = p.offsetParent as HTMLElement | null) {
          top += p.offsetTop;
        }
        card.style.setProperty("--sv-slot-top", `${top}px`);
        card.style.setProperty("--sv-slot-h", `${slot.offsetHeight}px`);
      }
      // Animacja zdjęcia dopiero po pierwszym pomiarze – inaczej po wczytaniu „dojeżdżałoby” na miejsce.
      requestAnimationFrame(() => {
        el.dataset.ready = "";
      });
    };
    measure();
    document.fonts?.ready.then(measure);
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [services]);

  return (
    <div className="sv-in i4-container">
      <header className="sv-head" data-head>
        <h2 id="sv-title" className="sv-title">
          {SECTION.title}
        </h2>
        <p className="sv-lead">{all ? SECTION.lead.all : SECTION.lead.now}</p>
      </header>

      <div>
        <div className="sv-rail">
          <ul ref={track} className="sv-track" onScroll={onScroll} onPointerLeave={cancelHover}>
            {services.map((s, i) => (
              <li
                key={s.id}
                className="sv-card"
                data-open={i === open}
                data-soon={s.soon || undefined}
                style={tone(s)}
                onPointerMove={(e) => hoverTo(i, e)}
                onFocus={() => setOpen(i)}
                /* Klik w dowolne miejsce karty prowadzi na podstronę usługi; do klawiatury i czytników jest link
                   „Zobacz szczegóły”. Karta zapowiadana nie ma podstrony – zostaje fokusowalna, żeby dało się ją
                   rozwinąć z klawiatury. */
                onClick={s.soon ? undefined : () => router.push(serviceHref(s))}
                data-link={s.soon ? undefined : ""}
                tabIndex={s.soon ? 0 : undefined}
              >
                <div className="sv-media" />
                <div className="sv-photoBox">
                  <Photo service={s} />
                </div>
                <div className="sv-body">
                  <h3 className="sv-name">{s.name}</h3>
                  <div className="sv-slot" />
                  <div className="sv-bottom">
                    <div className="sv-ruleRow">
                      <span className="sv-rule" />
                      {s.soon && <Soon />}
                    </div>
                    <p className="sv-cardLead">{s.lead}</p>
                    {!s.soon && (
                      <Link href={serviceHref(s)} className="sv-more i4-arrowLink" onClick={(e) => e.stopPropagation()}>
                        Zobacz szczegóły
                        <CtaArrow size={16} />
                      </Link>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="sv-dots" role="group" aria-label="Usługi">
          {services.map((s, i) => (
            <button
              key={s.id}
              type="button"
              className="sv-dot"
              aria-label={s.name}
              aria-current={i === open ? "true" : undefined}
              onClick={() => go(i)}
            >
              <span />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
