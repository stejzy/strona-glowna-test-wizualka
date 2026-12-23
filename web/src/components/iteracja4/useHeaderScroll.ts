"use client";

import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";

/**
 * Nagłówek przy przewijaniu (2026-12-21): chowa się przy ruchu w dół, wraca przy ruchu w górę.
 * - „top” – góra strony: nagłówek leży na stronie i odjeżdża razem z nią;
 * - „away” – odjechał ze stroną; czeka schowany nad ekranem (bez animacji, bo i tak go nie widać);
 * - „docked” – tylko telefon (bez podniesienia): wrócił i strona dojechała do góry; wygląda już jak „top”, ale jest
 *   jeszcze przyklejony, więc nie rusza go bezwładność ani odbicie strony (iOS). W „top” przechodzi w bezruchu;
 * - „shown” – wrócił nad treść (z tłem);
 * - „hidden” – schował się po ruchu w dół.
 * Powrót na górę: „shown” zmienia się w „top” już --i4-header-lift px przed końcem – dokładnie tam, gdzie nagłówek leżący
 * na stronie jest w tym samym miejscu co przyklejony – i dalej jedzie razem ze stroną. Gdy przewijanie było szybsze
 * (albo nagłówek dopiero wjeżdżał), resztę drogi dojeżdża animacją z miejsca, w którym był widoczny.
 * Nie chowa się, gdy menu jest otwarte albo fokus z klawiatury jest w nagłówku.
 */
export type HeaderState = "top" | "docked" | "away" | "shown" | "hidden";

/** Mniejsze drgnięcia (palec, touchpad) nie zmieniają stanu. */
const MIN_MOVE = 6;

/** Tyle spokoju na górze strony, zanim „docked” zmieni się w „top” – dłużej niż wjazd nagłówka (--i4-t-base). */
const SETTLE_MS = 550;

/** Przesunięcie strony zrobione przez scrollQuietly, którego nagłówek jeszcze nie odliczył. */
let quietShift = 0;

/**
 * Przewija stronę o `dy` px tak, że nagłówek tego nie zauważa (nie chowa się i nie wraca). Do korekt, które mają utrzymać
 * treść w miejscu, gdy coś nad nią zmienia wysokość (np. zwijana odpowiedź w FAQ) – użytkownik wtedy nie przewija.
 */
export function scrollQuietly(dy: number) {
  const from = window.scrollY;
  window.scrollBy({ top: dy, behavior: "instant" });
  quietShift += window.scrollY - from;
}

/** O ile przyklejony nagłówek jest podniesiony (--i4-header-lift): dół tła wypada o tyle nad dołem nagłówka. */
const liftOf = (header: HTMLElement | null) => (header ? parseFloat(getComputedStyle(header, "::before").bottom) || 0 : 0);

/** Przyklejona sekcja „Jak działamy”: na niskim ekranie jej tytuł stoi tak wysoko, że nagłówek by go zasłonił. */
function coversPinnedTitle(headerHeight: number) {
  const sticky = document.querySelector<HTMLElement>(".jd-sticky");
  const title = document.getElementById("jd-title");
  if (!sticky || !title) return false;
  const style = getComputedStyle(sticky);
  if (style.position !== "sticky") return false;
  if (Math.abs(sticky.getBoundingClientRect().top - (parseFloat(style.top) || 0)) > 1) return false;
  return title.getBoundingClientRect().top < headerHeight;
}

export function useHeaderScroll(slot: RefObject<HTMLElement | null>, header: RefObject<HTMLElement | null>, open: boolean) {
  const [state, setState] = useState<HeaderState>("top");
  /** Gdzie nagłówek był widoczny tuż przed zmianą stanu (px od góry ekranu). */
  const seen = useRef<number | null>(null);
  const before = useRef<HeaderState>("top");

  useLayoutEffect(() => {
    const el = header.current;
    const was = before.current;
    before.current = state;
    if (!el || seen.current === null || was === state) return;
    // Pozostałe zmiany (chowanie, powrót nad treść) prowadzi transition w iteracja4.css.
    if (state !== "top" && !(was === "top" && state === "shown")) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rest = state === "top" ? 0 : -liftOf(el);
    const from = seen.current + (state === "top" ? window.scrollY : 0);
    if (Math.abs(from - rest) < 1) return;
    const style = getComputedStyle(el);
    const move = el.animate(
      { translate: [`0 ${from}px`, `0 ${rest}px`] },
      { duration: 450, easing: style.getPropertyValue("--i4-ease-out").trim() || "ease-out" },
    );
    return () => move.cancel();
  }, [state, header]);

  useEffect(() => {
    const position = () => {
      // Bez „odbicia” za krawędzią strony (iOS) – inaczej koniec strony wyglądałby jak ruch w górę.
      const end = document.documentElement.scrollHeight - window.innerHeight;
      return Math.max(0, Math.min(window.scrollY, end));
    };
    const hasKeyboardFocus = () => !!header.current?.querySelector(":focus-visible");
    let last = position();
    let settle = 0;
    quietShift = 0;

    const onScroll = () => {
      const y = position();
      last += quietShift;
      quietShift = 0;
      const delta = y - last;
      const past = y > (slot.current?.offsetHeight ?? 0);
      // delta 0 poniżej nagłówka = pierwsze sprawdzenie po otwarciu strony w połowie – tego nie pomijamy.
      if (y > 0 && !(delta < 0 && y <= liftOf(header.current)) && Math.abs(delta) < MIN_MOVE && (delta !== 0 || !past)) return;
      last = y;
      window.clearTimeout(settle);
      if (y <= 0) {
        settle = window.setTimeout(() => {
          if (window.scrollY !== 0) return;
          seen.current = header.current?.getBoundingClientRect().top ?? null;
          setState((current) => (current === "docked" ? "top" : current));
        }, SETTLE_MS);
      }
      const stay = open || hasKeyboardFocus();
      const lift = liftOf(header.current);
      const blocked = !stay && coversPinnedTitle((header.current?.offsetHeight ?? 0) - 2 * lift);
      seen.current = header.current?.getBoundingClientRect().top ?? null;
      setState((current) => {
        if (y <= 0 && lift < 1) return current === "top" ? "top" : "docked";
        if (y <= 0 || (y <= lift && delta < 0)) return "top";
        if (current === "docked") return past ? (stay ? "shown" : "hidden") : "top";
        if (current === "top") return past ? (stay ? "shown" : "away") : "top";
        if (stay) return "shown";
        if (blocked) return current === "away" ? "away" : "hidden";
        if (delta < 0) return "shown";
        if (delta > 0 && past) return current === "away" ? "away" : "hidden";
        return current;
      });
    };

    onScroll(); // strona otwarta w połowie (odświeżenie, link z #)
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.clearTimeout(settle);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [slot, header, open]);

  /** Pokazuje nagłówek poza górą strony (fokus z klawiatury, otwarcie menu). */
  const reveal = () => {
    if (window.scrollY <= liftOf(header.current)) return; // i tak widać go w całości
    seen.current = header.current?.getBoundingClientRect().top ?? null;
    setState("shown");
  };

  return [state, reveal] as const;
}
