"use client";

import { useEffect, useSyncExternalStore } from "react";
import { KontaktSection } from "@/components/kontakt/KontaktPageClient";
import {
  VariantCompact,
  VariantIndex,
  VariantLogo,
  VariantMark,
  VariantPhone,
  VariantRibbon,
  VariantSlogan,
} from "./variants";

/* Wybór wariantu w adresie (?f=) i w localStorage, jak w pozostałych sekcjach („w” zajmuje już Kontakt, który
   stoi w podglądzie nad stopką). */
const CHANGE_EVENT = "k3flow-footer-change";
const KEY = "k3flow-footer-wariant";
const PARAM = "f";

const VARIANTS = [
  { id: "1", name: "Wielkie logo", View: VariantLogo, note: "Ciemna, z dużymi linkami i logo na trzy czwarte szerokości. Wzór: Retool." },
  { id: "2", name: "Wstęga", View: VariantRibbon, note: "Jasna karta, na dole wstęga z hero z drobnym ziarnem – strona kończy się tak, jak się zaczyna. Wzór: Ironclad Labs." },
  { id: "3", name: "Hasło", View: VariantSlogan, note: "Cała niebieska, hasło z hero od krawędzi do krawędzi i przycisk w wolnym miejscu. Wzór: Fierté Montréal." },
  { id: "4", name: "Telefon", View: VariantPhone, note: "Numer na całą szerokość i informacja na żywo, czy ktoś teraz odbierze." },
  { id: "5", name: "Spis treści", View: VariantIndex, note: "Każda część strony jako duży wiersz z jednym zdaniem, co tam jest." },
  { id: "6", name: "Znak", View: VariantMark, note: "Trzy ramiona logo wypełnione wstęgą składają się przy przewijaniu do końca strony." },
  { id: "7", name: "Zwięzła", View: VariantCompact, note: "Niska, domyka siatkę sekcji Kontakt i nie powtarza numeru, który stoi tuż nad nią." },
] as const;

type VariantId = (typeof VARIANTS)[number]["id"];
const DEFAULT: VariantId = "2"; // Wstęga – wybrana 2026-12-21
const isId = (v: string | null): v is VariantId => VARIANTS.some((x) => x.id === v);

function read(): VariantId {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get(PARAM);
    if (isId(fromUrl)) return fromUrl;
    const stored = localStorage.getItem(KEY);
    if (isId(stored)) return stored;
  } catch {}
  return DEFAULT;
}

function write(next: VariantId) {
  try {
    localStorage.setItem(KEY, next);
    const url = new URL(window.location.href);
    url.searchParams.set(PARAM, next);
    window.history.replaceState(window.history.state, "", url);
  } catch {}
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("popstate", onChange);
  };
}

const useVariant = () => useSyncExternalStore(subscribe, read, () => DEFAULT);

/** Stopka (2026-12-21) w wariancie wybranym na /footer. Ten sam komponent idzie na „/”, domyślnie 2 · Wstęga. */
export function FooterSection() {
  const id = useVariant();
  const { View } = VARIANTS.find((v) => v.id === id) ?? VARIANTS[0];
  return (
    <footer className="ft" data-f={id}>
      <View key={id} />
    </footer>
  );
}

/**
 * Podgląd /footer: nad stopką stoi prawdziwa sekcja Kontakt (żeby było widać przejście), a strona sama staje na
 * stopce. Pasek wariantów jest u góry, bo na dole zasłaniałby stopkę. Klawisze 1–7, H chowa pasek.
 */
export function FooterPageClient() {
  const id = useVariant();
  const current = VARIANTS.find((v) => v.id === id) ?? VARIANTS[0];

  useEffect(() => {
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });
    // Na telefonie pasek przewija się w bok – wybrany wariant ma być na nim widoczny.
    const group = document.querySelector<HTMLElement>(".ft-barGroup");
    const btn = group?.querySelector<HTMLElement>("[aria-pressed='true']");
    if (group && btn) group.scrollLeft = btn.offsetLeft - group.clientWidth / 2 + btn.offsetWidth / 2;
  }, [id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.target instanceof Element && e.target.closest("input, textarea, select, [contenteditable]")) return;
      if (isId(e.key)) write(e.key);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <aside className="ft-bar" aria-label="Przełącznik wariantów stopki">
        <div className="ft-barGroup" role="group" aria-label="Wariant stopki">
          {VARIANTS.map((v) => (
            <button
              key={v.id}
              type="button"
              className="ft-barBtn"
              aria-pressed={v.id === id}
              title={`${v.note} (klawisz ${v.id})`}
              onClick={() => write(v.id)}
            >
              {v.id} · {v.name}
            </button>
          ))}
        </div>
        <p className="ft-barNote">{current.note}</p>
      </aside>
      <main className="ft-preview">
        <KontaktSection />
      </main>
      <FooterSection />
    </>
  );
}
