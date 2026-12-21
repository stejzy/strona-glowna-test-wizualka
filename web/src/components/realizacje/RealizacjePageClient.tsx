"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import { MoreLabel, PreviewContext, SwitchLookContext, type SwitchLook } from "./parts";
import { Bento, ListPreview, Stack, Stage, StageDim, StageMax, Strip } from "./variants";

/* Wybory podglądu, każdy w adresie (?w=, ?u=, ?c=, ?p=, ?a=) i w localStorage – sekcja na „/” pokaże to samo, a link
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

/** Przejście między realizacjami w Scenie (2026-12-20) – jak przełącza się ekran laptopa. */
export const SWITCHES = [
  { id: "mac", name: "macOS", note: "Jak Cmd+Tab: pasek z ikonami realizacji, po puszczeniu okno wychodzi na wierzch." },
  {
    id: "win",
    name: "Windows",
    note: "Jak Alt+Tab w Windows 11: ciemny panel z miniaturami okien, wybrane w białej ramce; okno wchodzi z dołu.",
  },
] as const satisfies readonly { id: SwitchLook; name: string; note: string }[];

/** Napis przycisku i linków do realizacji (2026-12-19). */
export const LABELS = [
  { id: "1", text: "Zobacz realizację" },
  { id: "2", text: "Zobacz szczegóły" },
  { id: "3", text: "Zobacz szczegóły realizacji" },
] as const;

/** Wygląd wybranej pozycji na liście obok sceny (2026-12-20). Najechanie we wszystkich: szare tło, ciemny tekst. */
export const ACTIVES = [
  { id: "1", name: "Czarna pigułka", note: "Czarne tło i biały tekst – jak wybrane przyciski w systemie." },
  { id: "2", name: "Pasek z lewej", note: "Szare tło jak przy najechaniu i niebieski pasek przy lewej krawędzi." },
  { id: "3", name: "Niebieska", note: "Jasnoniebieskie tło, nazwa i numer w kolorze akcentu." },
  { id: "4", name: "Karta", note: "Biała karta z cienką linią i miękkim cieniem – pozycja „wystaje” nad listę." },
  { id: "5", name: "Strzałka", note: "Bez tła: ciemna nazwa, niebieski numer i strzałka → wskazująca scenę." },
  { id: "6", name: "Czarna pigułka, niebieski numer", note: "Jak 1 – czarne tło i biały tekst – ale numer w kolorze akcentu." },
] as const;

type VariantId = (typeof VARIANTS)[number]["id"];
type ActiveId = (typeof ACTIVES)[number]["id"];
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

const variant = makeChoice<VariantId>("k3flow-realizacje-wariant", "w", VARIANTS.map((v) => v.id), "6"); // wybrane 2026-12-20: Scena – maksimum (lista z lewej wypełniona)
const device = makeChoice<DeviceId>("k3flow-realizacje-urzadzenia", "u", DEVICES.map((d) => d.id), "apple"); // wybrane 2026-12-19: MacBook i iPhone
const switchChoice = makeChoice<SwitchLook>("k3flow-realizacje-przejscie", "p", SWITCHES.map((s) => s.id), "mac");
/* Domyślnie (2026-12-19, wybór klienta): „Zobacz szczegóły”. */
const labelChoice = makeChoice<LabelId>("k3flow-realizacje-napis", "c", LABELS.map((l) => l.id), "2");
const activeChoice = makeChoice<ActiveId>("k3flow-realizacje-aktywna", "a", ACTIVES.map((a) => a.id), "6"); // wybrane 2026-12-20: czarna pigułka z niebieskim numerem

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
const useSwitch = () => useSyncExternalStore(subscribe, switchChoice.read, () => switchChoice.fallback);
const useActive = () => useSyncExternalStore(subscribe, activeChoice.read, () => activeChoice.fallback);

const BY_ID = { "1": Stack, "2": Stage, "3": Bento, "4": ListPreview, "5": Strip, "6": StageMax, "7": StageDim } as const;

/**
 * Sekcja „Realizacje” (iteracja 4, 2026-12-19) w wariancie i z urządzeniami wybranymi w podglądzie /realizacje –
 * ten sam komponent jest na „/”. Od 2026-12-20 domyślnie wariant 6 (Scena – maksimum) – także na „/”.
 */
export function RealizacjeSection({ preview = false }: { preview?: boolean }) {
  const w = useVariant();
  const dev = useDevice();
  const label = useLabel();
  const look = useSwitch();
  const active = useActive();
  const Variant = BY_ID[w];
  return (
    <MoreLabel.Provider value={(LABELS.find((l) => l.id === label) ?? LABELS[0]).text}>
      <SwitchLookContext.Provider value={look}>
        <PreviewContext.Provider value={preview}>
          <section id="realizacje" className="rz" data-w={w} data-dev={dev} data-active={active} aria-labelledby="rz-title">
            <Variant />
          </section>
        </PreviewContext.Provider>
      </SwitchLookContext.Provider>
    </MoreLabel.Provider>
  );
}

/** Podgląd /realizacje: sekcja i pasek wyboru (klawisze 1–7 – wariant, U – urządzenia, P – przejście, A – wygląd
    wybranej pozycji; pasek chowa skrót H). */
export function RealizacjePageClient() {
  const w = useVariant();
  const dev = useDevice();
  const label = useLabel();
  const look = useSwitch();
  const active = useActive();
  const current = VARIANTS.find((v) => v.id === w) ?? VARIANTS[0];
  const currentDev = DEVICES.find((d) => d.id === dev) ?? DEVICES[0];

  const onKey = useCallback(
    (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.target instanceof Element && e.target.closest("input, textarea, select, [contenteditable]")) return;
      if (variant.is(e.key)) variant.write(e.key);
      else if (e.key.toLowerCase() === "u") device.write(dev === "line" ? "apple" : "line");
      else if (e.key.toLowerCase() === "p") switchChoice.write(look === "mac" ? "win" : "mac");
      else if (e.key.toLowerCase() === "a") {
        const i = ACTIVES.findIndex((a) => a.id === active);
        activeChoice.write(ACTIVES[(i + 1) % ACTIVES.length].id);
      }
    },
    [dev, look, active],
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
          <span className="rz-barLabel">Przejście</span>
          <div className="rz-barGroup" role="group" aria-label="Przejście między realizacjami w Scenie">
            {SWITCHES.map((t, i) => (
              <button
                key={t.id}
                type="button"
                className="rz-barBtn"
                aria-pressed={t.id === look}
                title={`${t.note} (klawisz P)`}
                onClick={() => switchChoice.write(t.id)}
              >
                {i + 1} · {t.name}
              </button>
            ))}
          </div>
        </div>
        <div className="rz-barRow">
          <span className="rz-barLabel">Aktywna</span>
          <div className="rz-barGroup" role="group" aria-label="Wygląd wybranej pozycji na liście">
            {ACTIVES.map((a) => (
              <button
                key={a.id}
                type="button"
                className="rz-barBtn"
                aria-pressed={a.id === active}
                title={`${a.note} (klawisz A)`}
                onClick={() => activeChoice.write(a.id)}
              >
                {a.id} · {a.name}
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
