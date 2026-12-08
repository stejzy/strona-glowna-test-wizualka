"use client";

import { useCallback, useEffect, useState } from "react";
import { DemoBar, demoActionClass } from "@/components/demo/DemoBar";
import { HeroDemoContext } from "./HeroDemoContext";
import { K3_VARIANTS, k3Overrides } from "./k3";
import { ACCENTS } from "./accents";
import { CARD_VARIANTS } from "./k3/cards";
import { HeroSection } from "./HeroSection";
import { HeroLoader } from "./loaders/HeroLoader";
import { SiteHeader } from "./SiteHeader";
import { HERO_VARIANTS } from "./variants";

/* ───────── Zapamiętywanie wyboru (po identyfikatorach, więc nowe warianty niczego nie przesuną) ───────── */

const STORAGE_KEY = "k3flow-hero-podglad";
const OLD_STORAGE_KEY = "cumo-hero-podglad"; // zapis sprzed zmiany nazwy – czytamy go, jeśli nowego jeszcze nie ma
type Saved = { bg?: string; k3?: string; cards?: string; accent?: string };

function readSaved(): Saved {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(OLD_STORAGE_KEY) ?? "{}") as Saved;
  } catch {
    return {};
  }
}

/** Kategoria „K3Flow”: bez zapisanego wyboru startujemy od wariantu 9 (najnowszy: do lewej + talia kart). */
const DEFAULT_K3 = "9";
/** Karty w K3Flow 9: bez zapisanego wyboru – talia ze szklaną teczką (najnowsza). */
const DEFAULT_CARDS = "6";
const K3_CARDS = Math.max(0, K3_VARIANTS.findIndex((v) => v.id === "9"));

const indexOf = (list: { id: string }[], id: string | undefined) => Math.max(0, list.findIndex((v) => v.id === id));

/**
 * Podgląd hero: nagłówek strony + wybrany wariant hero + pasek wariantów.
 * `.hero-fold` (globals.css) spina nagłówek i hero w jeden ekran na desktopie;
 * tło wariantu (Backdrop) obejmuje cały ten ekran, także pas za nagłówkiem.
 * Kategorie: „K3Flow” (0 i 5–9; 0 = klasyczne), „Tło” (A, B, C…). Plakietki (twarde) i ich treść są stałe – badges.ts.
 * Loader (intro „Przypływ z chmurką”) odtwarza się przy każdym wejściu; przycisk „Odtwórz loader” puszcza go ponownie.
 * Ustawienia trafiają do hero przez HeroDemoContext.
 * Wybór jest zapamiętywany w localStorage: po odświeżeniu warianty zostają te same.
 * Komponent renderuje się tylko w przeglądarce (HeroDemoClient), więc stan startowy czytamy od razu.
 */
export function HeroDemo() {
  const [saved] = useState(readSaved);
  const [index, setIndex] = useState(() => indexOf(HERO_VARIANTS, saved.bg));
  const [k3, setK3] = useState(() => indexOf(K3_VARIANTS, saved.k3 ?? DEFAULT_K3));
  const [cards, setCards] = useState(() => indexOf(CARD_VARIANTS, saved.cards ?? DEFAULT_CARDS));
  const [accent, setAccent] = useState(() => indexOf(ACCENTS, saved.accent));
  const [playKey, setPlayKey] = useState(0);
  // Loader odtwarza się przy każdym wejściu na stronę.
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    const data: Saved = {
      bg: HERO_VARIANTS[index].id,
      k3: K3_VARIANTS[k3].id,
      cards: CARD_VARIANTS[cards].id,
      accent: ACCENTS[accent].id,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [index, k3, cards, accent]);
  const { Hero, Backdrop, id } = HERO_VARIANTS[index];
  const k3v = K3_VARIANTS[k3];
  const inkTitle = k3v.inkTitle === true;
  // Wariant K3Flow z własnym tłem (6): klasyczne hero, ale tło z wariantu zamiast z kategorii „Tło”.
  const FoldBackdrop = k3v.Backdrop ?? Backdrop;
  const Aside = k3v.Aside;
  // Kolor akcentu: zmienne CSS nadpisane na hero i loaderze (pasek wariantów zostaje pomarańczowy).
  const accentVars = ACCENTS[accent].vars;

  const play = useCallback(() => {
    setPlayKey((k) => k + 1);
    setPlaying(true);
  }, []);
  const onLoaderDone = useCallback(() => setPlaying(false), []);

  // Wybór tła dotyczy klasycznego hero, więc przełącza z powrotem z kategorii K3Flow.
  // Warianty, które niczego nie nadpisują poza kolorem tytułu (0 i 5), zostają.
  const pickBackground = useCallback((i: number) => {
    setIndex(i);
    setK3((k) => (k3Overrides(K3_VARIANTS[k]) ? 0 : k));
  }, []);

  // Wybór kart przełącza na wariant z kartami (9), chyba że już jest na takim (9 albo 10).
  const pickCards = (i: number) => {
    setCards(i);
    setK3((k) => (K3_VARIANTS[k].Aside ? k : K3_CARDS));
  };

  return (
    <HeroDemoContext.Provider value={{ inkTitle, cards, accent }}>
      {/* isolate: tło wariantu (-z-10) leży za nagłówkiem i hero, ale nad tłem strony. */}
      <div key={`${id}-${k3}`} className="hero-fold relative isolate" style={accentVars}>
        {FoldBackdrop && <FoldBackdrop />}
        <SiteHeader />
        <main className="flex min-h-0 flex-1 flex-col">
          {k3v.Backdrop ? <HeroSection textBackdrop={k3v.textBackdrop ?? true} layout={k3v.layout} aside={Aside && <Aside />} /> : <Hero />}
        </main>
      </div>
      <section className="border-t border-ink px-4 py-28 min-[821px]:px-8">
        <p className="mx-auto max-w-[1376px] font-mono text-sm text-muted">[następna sekcja – tylko jako odstęp]</p>
      </section>

      {playing && (
        <div style={accentVars}>
          <HeroLoader key={playKey} onDone={onLoaderDone} />
        </div>
      )}

      {/* Pasek domyślnie zwinięty, żeby nie zasłaniał dolnej części hero. */}
      <DemoBar
        variants={HERO_VARIANTS}
        index={index}
        onChange={pickBackground}
        label="Tło"
        groups={[
          { label: "K3Flow", variants: K3_VARIANTS, index: k3, onChange: setK3 },
          // Karty są tylko w wariancie 9 – wybór karty przełącza na niego.
          { label: "Karty (9)", variants: CARD_VARIANTS, index: cards, onChange: pickCards },
          // Kolor akcentu zamiast pomarańczu – działa w każdym wariancie (najlepiej widać w K3Flow 10).
          { label: "Kolor", variants: ACCENTS, index: accent, onChange: setAccent },
        ]}
        defaultCollapsed
      >
        <button type="button" onClick={play} className={demoActionClass}>
          ▶ Odtwórz loader
        </button>
      </DemoBar>
    </HeroDemoContext.Provider>
  );
}
