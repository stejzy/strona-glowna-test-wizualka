"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { afterIntro } from "./afterIntro";
import { useHeadline } from "./bgVariant";

/*
 * Zmieniająca się fraza w tytule (pasek: Nagłówek „Tworzymy”) – przejście „pisaniem”: kursor w kolorze akcentu
 * (.i3-rotCaret, hero.css) kasuje frazę do wspólnego początku i wpisuje nową. Gdy fraza stoi, kursor mruga,
 * w trakcie pisania świeci stale. Różne długości fraz nie przeszkadzają – tekst rośnie i maleje znak po znaku.
 * Wybrano 2026-12-11 spośród sześciu przejść (rolka, litery, ostrość, klapki, pisanie, szyfr).
 * Przy „ogranicz ruch” fraza podmienia się od razu.
 */
const HOLD = 2800; // ile fraza stoi w spokoju
const DELETE = 35; // ms na skasowanie znaku
const PAUSE = 220; // ms przerwy między kasowaniem a pisaniem
const TYPE = 55; // ms na wpisanie znaku (plus losowo do TYPE_JITTER – rytm jak przy prawdziwym pisaniu)
const TYPE_JITTER = 30;

export function TitleRotator({ phrases, first }: { phrases: string[]; first: ReactNode }) {
  const boxRef = useRef<HTMLSpanElement>(null);
  const liveRef = useRef<HTMLSpanElement>(null);
  // Pierwsza fraza to słowa z wejściem tytułu (Words z Hero); po wejściu tekst pisze sam ten komponent
  // w pustym <span> (React nie ma tam dzieci, więc nie koliduje z ręczną zmianą DOM).
  const [live, setLive] = useState(false);
  const indexRef = useRef(0);
  const active = useHeadline() === "rotate";

  useEffect(() => {
    const box = boxRef.current;
    if (!active || !box || phrases.length < 2) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timers: number[] = [];
    const caret = document.createElement("span");
    caret.className = "i3-rotCaret";
    let el: HTMLSpanElement | null = null;
    const show = (text: string) => el?.replaceChildren(text, caret);

    /** Kasowanie do wspólnego początku, przerwa, wpisywanie. Zwraca czas trwania (ms). */
    const change = () => {
      // Karta w tle albo hero przewinięte poza ekran – bez zmiany.
      if (document.hidden || box.getBoundingClientRect().bottom < 0) return 0;
      const from = phrases[indexRef.current];
      indexRef.current = (indexRef.current + 1) % phrases.length;
      const to = phrases[indexRef.current];
      if (reduce) {
        show(to);
        return 0;
      }
      let prefix = 0;
      while (prefix < from.length && prefix < to.length && from[prefix] === to[prefix]) prefix++;
      caret.dataset.busy = "";
      let t = 0;
      for (let k = from.length - 1; k >= prefix; k--) {
        t += DELETE;
        timers.push(window.setTimeout(() => show(from.slice(0, k)), t));
      }
      t += PAUSE;
      for (let k = prefix + 1; k <= to.length; k++) {
        t += TYPE + Math.random() * TYPE_JITTER;
        timers.push(window.setTimeout(() => show(to.slice(0, k)), t));
      }
      t += 100;
      timers.push(window.setTimeout(() => delete caret.dataset.busy, t));
      return t;
    };

    let stopped = false;
    const start = () => {
      if (stopped || el) return;
      // Kursor za frazą (zamiast słów z wejścia – zwykły tekst w <span> komponentu).
      if (!liveRef.current) flushSync(() => setLive(true));
      el = liveRef.current as HTMLSpanElement | null;
      show(phrases[indexRef.current]);
      // Pierwsza zmiana dopiero po wejściu tytułu, potem po każdym przejściu znowu HOLD.
      const loop = () => {
        const took = change();
        timers.push(window.setTimeout(loop, took + HOLD));
      };
      timers.push(window.setTimeout(loop, HOLD));
    };
    const cancel = afterIntro(box, () => {
      // Słowa pierwszej frazy wjeżdżają od dołu razem z „Tworzymy” (intro.css) – podmiana na zwykły tekst dopiero
      // po ich wejściu, inaczej wjazd zostałby ucięty i fraza pojawiłaby się od razu.
      const entering = Array.from(box.querySelectorAll<HTMLElement>(".i3-wi")).flatMap((w) => w.getAnimations());
      void Promise.all(entering.map((a) => a.finished.catch(() => undefined))).then(start);
      timers.push(window.setTimeout(start, 6000)); // bezpiecznik
    });
    return () => {
      stopped = true;
      cancel();
      timers.forEach((t) => window.clearTimeout(t));
      // Przerwane pisanie albo zmiana nagłówka – od razu właściwa fraza, bez kursora.
      if (liveRef.current) liveRef.current.textContent = phrases[indexRef.current];
    };
  }, [active, phrases]);

  return (
    <span ref={boxRef} className="i3-rot i3-titleMark">
      <span className="i3-titleMarkText">{live ? <span ref={liveRef} /> : first}</span>
    </span>
  );
}
