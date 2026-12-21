import { useSyncExternalStore } from "react";

/* Warianty sekcji: wybór w adresie (?j=) i w localStorage, jak w pozostałych sekcjach. */
const CHANGE_EVENT = "k3flow-proces-change";

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("popstate", onChange);
  };
}

type Option<Id extends string> = { id: Id; name: string };

function createChoice<Id extends string>(param: string, key: string, options: readonly Option<Id>[], fallback: Id) {
  const find = (v: string | null) => options.find(o => o.id === v)?.id;
  const read = (): Id => {
    try {
      return find(new URLSearchParams(window.location.search).get(param)) ?? find(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  };
  const write = (next: Id) => {
    try {
      localStorage.setItem(key, next);
      const url = new URL(window.location.href);
      url.searchParams.set(param, next);
      window.history.replaceState(window.history.state, "", url);
    } catch {}
    window.dispatchEvent(new Event(CHANGE_EVENT));
  };
  return { options, read, write, fallback };
}

/** Lista etapów z cyframi 01–06 albo bez (na każdym ekranie). */
export const NUMBERS = createChoice(
  "j",
  "k3flow-proces-wariant",
  [
    { id: "1", name: "Z cyframi" },
    { id: "2", name: "Bez cyfr" },
  ],
  "1",
);

export const useNumbers = () => useSyncExternalStore(subscribe, NUMBERS.read, () => NUMBERS.fallback);
