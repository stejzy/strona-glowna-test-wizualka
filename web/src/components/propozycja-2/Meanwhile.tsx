"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Icon, type IconName } from "./icons";

/**
 * „Tymczasem w internecie…” (2026-12-23) – powiadomienia obok hasła w hero. Pokazują obietnicę z hasła („Zajmij się
 * firmą, nam zostaw internet”) zamiast o niej mówić: właściciel pracuje, a rezerwacje i zamówienia wpadają same.
 * Nowe wchodzi od dołu, starsze podjeżdżają, czwarte znika. Idzie dwie rundy i staje; poza ekranem, w ukrytej karcie
 * i pod kursorem czeka. „Ogranicz ruch” – od razu trzy ostatnie, bez animacji. Treść poglądowa, więc aria-hidden.
 */
const NOTES: { icon: IconName; title: string; text: string; time: string }[] = [
  { icon: "calendar", title: "Nowa rezerwacja", text: "Anna, czwartek 17:30", time: "8:12" },
  { icon: "shop", title: "Zamówienie opłacone", text: "Kawa ziarnista, 2 szt.", time: "9:40" },
  { icon: "message", title: "Nowe zapytanie", text: "„Macie wolny termin?”", time: "11:05" },
  { icon: "truck", title: "Paczka nadana", text: "Odbiór w paczkomacie", time: "13:20" },
  { icon: "call", title: "Telefon ze strony", text: "Nowy klient dzwoni", time: "14:48" },
  { icon: "bell", title: "Przypomnienie wysłane", text: "Jutro 6 wizyt", time: "16:00" },
];
const SHOWN = 3;
const EVERY_MS = 2600;
const FIRST_MS = 1500;
const ROUNDS = 2;

export function Meanwhile() {
  const box = useRef<HTMLDivElement>(null);
  /** Ile powiadomień już przyszło. */
  const [count, setCount] = useState(0);
  const last = NOTES.length * ROUNDS;

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer = 0;
    let visible = false;
    let hover = false;
    let n = 0;

    const plan = (ms: number) => {
      window.clearTimeout(timer);
      if (n >= last || !visible || hover || document.hidden) return;
      timer = window.setTimeout(() => {
        n = still.matches ? last : n + 1;
        setCount(n);
        plan(EVERY_MS);
      }, still.matches ? 0 : ms);
    };
    const resume = () => plan(n ? EVERY_MS : FIRST_MS);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      resume();
    });
    const onEnter = () => {
      hover = true;
      window.clearTimeout(timer);
    };
    const onLeave = () => {
      hover = false;
      resume();
    };
    io.observe(el);
    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", resume);
    return () => {
      window.clearTimeout(timer);
      io.disconnect();
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", resume);
    };
  }, [last]);

  // Jedno więcej niż widać – to, które właśnie znika.
  const from = Math.max(0, count - SHOWN - 1);
  const items = Array.from({ length: count - from }, (_, k) => from + k);

  return (
    <div ref={box} className="p2-mean" data-live={count > 0 || undefined} aria-hidden="true">
      <p className="p2-meanLabel" style={{ "--shown": Math.min(SHOWN, count) } as CSSProperties}>
        Tymczasem w&nbsp;internecie
      </p>
      <ul className="p2-meanList">
        {items.map((id) => {
          const note = NOTES[id % NOTES.length];
          return (
            <li key={id} className="p2-note" data-pos={count - 1 - id}>
              <span className="p2-noteIcon">
                <Icon name={note.icon} size="100%" />
              </span>
              <span className="p2-noteText">
                <strong>{note.title}</strong>
                <span>{note.text}</span>
              </span>
              <time>{note.time}</time>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
