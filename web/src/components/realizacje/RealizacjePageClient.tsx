"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import { MoreLabel } from "./parts";
import { Bento, ListPreview, Stack, Stage, StageDim, StageMax, Strip } from "./variants";

/* Dwa wybory podglądu, każdy w adresie (?w=, ?u=) i w localStorage – sekcja na „/” pokaże to samo, a link
   z wyborem można komuś wysłać (jak w „Usługach”). */
const CHANGE_EVENT = "k3flow-realizacje-change";

export const VARIANTS = [
  { id: "1", name: "Stos kart", note: "Duże karty w kolorach realizacji nakładają się przy przewijaniu – z poprzednich zostaje pasek z nazwą." },
  {
    id: "2",
    name: "Scena",
    note: "Scena z laptopem i telefonem, z lewej lista realizacji – przy przewijaniu zjeżdża w dół do końca obrazka; nad sceną kursor „↗ Zobacz realizację”.",
  },
  { id: "3", name: "Kafle", note: "Filtry według usług, pierwsza realizacja duża, reszta obok; najechanie unosi makietę." },
  { id: "4", name: "Lista", note: "Wiersze z liniami jak w „Jak działamy”; za kursorem pływa podgląd realizacji." },
  { id: "5", name: "Taśma", note: "Przewijanie w dół przesuwa karty w bok, taśma przyklejona na środku ekranu." },
  {
    id: "6",
    name: "Scena – maksimum",
    note: "Wizualizacja: lista obok sceny wypełniona do końca (12 przykładowych realizacji) – ile się zmieści.",
  },
  {
    id: "7",
    name: "Scena – przyciemnienie",
    note: "Po najechaniu cała scena lekko ciemnieje i na środku pojawia się przycisk; telefon przechylony na zewnątrz, odsłania więcej ekranu laptopa.",
  },
] as const;

/** Wygląd urządzeń w makietach (2026-12-19) – style w realizacje.css (data-dev). */
export const DEVICES = [
  { id: "line", name: "Kontur", note: "Białe urządzenia z cienką szarą linią – jak w inspiracji." },
  { id: "apple", name: "MacBook i iPhone", note: "Czarna ramka z notchem, aluminiowa podstawa; iPhone z wyspą i tytanową ramką." },
] as const;

/** Napis przycisku i linków do realizacji (2026-12-19). */
export const LABELS = [
  { id: "1", text: "Zobacz realizację" },
  { id: "2", text: "Zobacz szczegóły" },
  { id: "3", text: "Zobacz szczegóły realizacji" },
] as const;

type VariantId = (typeof VARIANTS)[number]["id"];
type LabelId = (typeof LABELS)[number]["id"];
type DeviceId = (typeof DEVICES)[number]["id"];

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

const variant = makeChoice<VariantId>("k3flow-realizacje-wariant", "w", VARIANTS.map((v) => v.id), "2"); // wybrane 2026-12-19: Scena
const device = makeChoice<DeviceId>("k3flow-realizacje-urzadzenia", "u", DEVICES.map((d) => d.id), "apple"); // wybrane 2026-12-19: MacBook i iPhone
/* Domyślnie (2026-12-19, wybór klienta): „Zobacz szczegóły”. */
const labelChoice = makeChoice<LabelId>("k3flow-realizacje-napis", "c", LABELS.map((l) => l.id), "2");

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("popstate", onChange);
  };
}

const useVariant = () => useSyncExternalStore(subscribe, variant.read, () => variant.fallback);
const useDevice = () => useSyncExternalStore(subscribe, device.read, () => device.fallback);
const useLabel = () => useSyncExternalStore(subscribe, labelChoice.read, () => labelChoice.fallback);

const BY_ID = { "1": Stack, "2": Stage, "3": Bento, "4": ListPreview, "5": Strip, "6": StageMax, "7": StageDim } as const;

/**
 * Sekcja „Realizacje” (iteracja 4, 2026-12-19) w wariancie i z urządzeniami wybranymi w podglądzie /realizacje –
 * ten sam komponent jest na „/”. Wariant 6 to tylko pomiar w podglądzie (przykładowe 12 realizacji), więc poza
 * podglądem pokazuje się w jego miejsce zwykła Scena (2).
 */
export function RealizacjeSection({ preview = false }: { preview?: boolean }) {
  const stored = useVariant();
  const dev = useDevice();
  const label = useLabel();
  const w = !preview && stored === "6" ? "2" : stored;
  const Variant = BY_ID[w];
  return (
    <MoreLabel.Provider value={(LABELS.find((l) => l.id === label) ?? LABELS[0]).text}>
      <section id="realizacje" className="rz" data-w={w} data-dev={dev} aria-labelledby="rz-title">
        <Variant />
      </section>
    </MoreLabel.Provider>
  );
}

/** Podgląd /realizacje: sekcja i pasek wyboru (klawisze 1–7 – wariant, U – urządzenia; pasek chowa skrót H). */
export function RealizacjePageClient() {
  const w = useVariant();
  const dev = useDevice();
  const label = useLabel();
  const current = VARIANTS.find((v) => v.id === w) ?? VARIANTS[0];
  const currentDev = DEVICES.find((d) => d.id === dev) ?? DEVICES[0];

  const onKey = useCallback(
    (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.target instanceof Element && e.target.closest("input, textarea, select, [contenteditable]")) return;
      if (variant.is(e.key)) variant.write(e.key);
      else if (e.key.toLowerCase() === "u") device.write(dev === "line" ? "apple" : "line");
    },
    [dev],
  );
  useEffect(() => {
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onKey]);

  return (
    <>
      <RealizacjeSection key={w} preview />
      <aside className="rz-bar" aria-label="Przełącznik wariantów sekcji Realizacje">
        <div className="rz-barRow">
          <span className="rz-barLabel">Układ</span>
          <div className="rz-barGroup" role="group" aria-label="Wariant sekcji">
            {VARIANTS.map((v) => (
              <button
                key={v.id}
                type="button"
                className="rz-barBtn"
                aria-pressed={v.id === w}
                title={`${v.note} (klawisz ${v.id})`}
                onClick={() => variant.write(v.id)}
              >
                {v.id} · {v.name}
              </button>
            ))}
          </div>
        </div>
        <div className="rz-barRow">
          <span className="rz-barLabel">Urządzenia</span>
          <div className="rz-barGroup" role="group" aria-label="Wygląd urządzeń">
            {DEVICES.map((d, i) => (
              <button
                key={d.id}
                type="button"
                className="rz-barBtn"
                aria-pressed={d.id === dev}
                title={`${d.note} (klawisz U)`}
                onClick={() => device.write(d.id)}
              >
                {i + 1} · {d.name}
              </button>
            ))}
          </div>
        </div>
        <div className="rz-barRow">
          <span className="rz-barLabel">Przycisk</span>
          <div className="rz-barGroup" role="group" aria-label="Napis przycisku">
            {LABELS.map((l) => (
              <button
                key={l.id}
                type="button"
                className="rz-barBtn"
                aria-pressed={l.id === label}
                onClick={() => labelChoice.write(l.id)}
              >
                {l.id} · {l.text}
              </button>
            ))}
          </div>
        </div>
        <p className="rz-barNote">
          <strong>
            {current.id} · {current.name}.
          </strong>{" "}
          {current.note} <strong>{currentDev.name}:</strong> {currentDev.note.charAt(0).toLowerCase() + currentDev.note.slice(1)}
        </p>
      </aside>
    </>
  );
}
