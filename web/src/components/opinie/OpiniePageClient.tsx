"use client";

import { useEffect, useSyncExternalStore } from "react";
import { ArrowNavBar } from "@/components/iteracja4/ArrowNav";
import { AutoCarousel } from "./AutoCarousel";
import { Board, Carousel, Fan, FanScroll, Featured, Wall } from "./variants";

/* Wybór wariantu w adresie (?w=) i w localStorage – sekcja na „/” pokaże to samo, a link z wyborem można komuś
   wysłać (jak w „Usługach” i „Realizacjach”). */
const CHANGE_EVENT = "k3flow-opinie-change";
const KEY = "k3flow-opinie-wariant";
const PARAM = "w";

export const VARIANTS = [
  {
    id: "1",
    name: "Karuzela",
    note: "Wysokie karty w rzędzie: zdjęcie i firma u góry, najważniejsze zdanie dużym krojem, osoba na dole; strzałki przesuwają o kartę.",
  },
  {
    id: "2",
    name: "Ocena i opinie",
    note: "Pas w cienkiej ramce: z lewej stoi średnia ocena z Google, obok przewijane opinie z linkiem do realizacji.",
  },
  {
    id: "3",
    name: "Wachlarz",
    note: "Stos kart na jasnym polu rozkłada się przy przewijaniu w przechylony wachlarz; najechanie prostuje i podnosi kartę.",
  },
  {
    id: "4",
    name: "Wyróżniona",
    note: "Jedna duża opinia naraz, z prawej lista osób – zmienia się sama co 8 s (pasek odlicza), najechanie zatrzymuje.",
  },
  {
    id: "5",
    name: "Ściana",
    note: "Dwa rzędy kart płyną w przeciwne strony przez cały ekran; najechanie zatrzymuje rząd. Pod spodem ocena z Google.",
  },
  {
    id: "6",
    name: "Wachlarz – stos",
    note: "Jak Wachlarz, ale bez szarego pola i paska „40+ firm”: pierwsza karta to ocena z Google, z linkiem „Zobacz wszystkie opinie w Google”, obok stos 4 opinii – po dojechaniu do sekcji wlatują z prawej i kładą się jedna na drugiej; najechanie wysuwa kartę przed szereg – sąsiadki rozsuwają się na boki.",
  },
  {
    id: "7",
    name: "Same opinie – karuzela",
    note: "5 opinii na pełnych kartach, które jadą same w pętli; najechanie zatrzymuje, można je przeciągać i przesuwać strzałkami, a po zjechaniu kursorem ruszają dalej. Bez oceny Google i linków do realizacji. Na telefonie dłuższe cytaty mają „Czytaj więcej”.",
  },
] as const;

type VariantId = (typeof VARIANTS)[number]["id"];

function makeChoice<T extends string>(key: string, param: string, ids: readonly T[], fallback: T) {
  const is = (v: string | null): v is T => ids.includes(v as T);
  const read = (): T => {
    try {
      const v = new URLSearchParams(window.location.search).get(param);
      if (is(v)) return v;
      const stored = localStorage.getItem(key);
      return is(stored) ? stored : fallback;
    } catch {
      return fallback;
    }
  };
  const write = (next: T) => {
    try {
      localStorage.setItem(key, next);
      const url = new URL(window.location.href);
      url.searchParams.set(param, next);
      window.history.replaceState(window.history.state, "", url);
    } catch {}
    window.dispatchEvent(new Event(CHANGE_EVENT));
  };
  return { is, read, write, fallback };
}

/* Domyślnie 7 „Same opinie – karuzela” (2026-12-20) – w tym wariancie sekcja idzie na „/” na start strony. */
const variant = makeChoice<VariantId>(KEY, PARAM, VARIANTS.map((v) => v.id), "7");
const is = variant.is;
const write = variant.write;

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("popstate", onChange);
  };
}

const useVariant = () => useSyncExternalStore(subscribe, variant.read, () => variant.fallback);

const BY_ID = {
  "1": Carousel,
  "2": Board,
  "3": Fan,
  "4": Featured,
  "5": Wall,
  "6": FanScroll,
  "7": AutoCarousel,
} as const;

/** Sekcja „Opinie” (iteracja 4, 2026-12-20) w wariancie wybranym w podglądzie /opinie – ten sam komponent idzie na „/”. */
export function OpinieSection() {
  const w = useVariant();
  const Variant = BY_ID[w];
  return (
    <section id="opinie" className="op" data-w={w} aria-labelledby="op-title">
      <Variant />
    </section>
  );
}

/** Podgląd /opinie: sekcja i pasek wariantów (klawisze 1–7; pasek chowa skrót H). */
export function OpiniePageClient() {
  const w = useVariant();
  const current = VARIANTS.find((v) => v.id === w) ?? VARIANTS[0];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.target instanceof Element && e.target.closest("input, textarea, select, [contenteditable]")) return;
      if (is(e.key)) write(e.key);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <OpinieSection key={w} />
      {/* Wygląd strzałek „poprzednie / następne” (wspólny z FAQ) – pasek w prawym górnym rogu. */}
      <ArrowNavBar />
      <aside className="op-bar" aria-label="Przełącznik wariantów sekcji Opinie">
        <div className="op-barRow">
          <span className="op-barLabel">Układ</span>
          <div className="op-barGroup" role="group" aria-label="Wariant sekcji">
            {VARIANTS.map((v) => (
              <button
                key={v.id}
                type="button"
                className="op-barBtn"
                aria-pressed={v.id === w}
                title={`${v.note} (klawisz ${v.id})`}
                onClick={() => write(v.id)}
              >
                {v.id} · {v.name}
              </button>
            ))}
          </div>
        </div>
        <p className="op-barNote">
          <strong>
            {current.id} · {current.name}.
          </strong>{" "}
          {current.note}
        </p>
      </aside>
    </>
  );
}
