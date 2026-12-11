"use client";

import { useSyncExternalStore } from "react";
import {
  DEFAULT_ACCENT,
  DEFAULT_BG,
  DEFAULT_CROSSES,
  DEFAULT_FONT,
  DEFAULT_LOGO_FONT,
  DEFAULT_GLOBE_TONE,
  DEFAULT_NAV,
  DEFAULT_NAV_TEXT,
  DEFAULT_PHOTO,
  DEFAULT_RIBBON_TONE,
  DEFAULT_RULE,
  DEFAULT_TILES,
  DEFAULT_MARK,
  DEFAULT_ROWS,
  DEFAULT_HEADLINE,
  DEFAULT_INTRO,
  DEFAULT_GLASS,
  DEFAULT_GLASS_ALPHA,
  DEFAULT_GLASS_BLUR,
  DEFAULT_CONTACT,
} from "./config";

/**
 * Ustawienia prototypu zapamiętywane w localStorage, wspólne dla przełącznika (BgVariantBar) i komponentów hero.
 */
const CHANGE_EVENT = "i3-choice-change";

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** Wybór jednej z wartości pod kluczem w localStorage; fallback – gdy brak zapisu lub wartość nieznana. */
function storedChoice<T extends string>(key: string, values: readonly T[], fallback: T, migrate?: (stored: string) => T | null) {
  const read = (): T => {
    try {
      const stored = localStorage.getItem(key);
      if (stored === null) return fallback;
      if ((values as readonly string[]).includes(stored)) return stored as T;
      const migrated = migrate?.(stored);
      return migrated && (values as readonly string[]).includes(migrated) ? migrated : fallback;
    } catch {
      return fallback;
    }
  };
  const set = (value: T) => {
    try {
      localStorage.setItem(key, value);
    } catch {
      // bez localStorage wybór działa tylko do przeładowania
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  };
  return { read, set, fallback: () => fallback };
}

/**
 * Wariant tła hero: 1 – raster WebGL (zdjęcie z kafelkami), 2 – nieregularne linie od prawego górnego rogu
 * (zdjęcie postaci bez kafelków), 3 – te same linie, niebieskie przy rogu i powoli płynące ku lewemu dolnemu rogowi,
 * 4 – nieruchome linie, przez które przechodzi fala koloru (WavesBackground), 0 – gładkie tło bez linii i rastra.
 */
export type BgVariant = "0" | "1" | "2" | "2b" | "3" | "4" | "5";

/**
 * Warianty dostępne w pasku: 2b „Linie w centrum” (decyzja z 2026-12-09; wcześniej tego dnia wyłączone 3 i 4)
 * i 0 „Bez linii” (dodany 2026-12-10 do porównania). Kod pozostałych został – wystarczy odkomentować tutaj
 * i dopisać w PRE_PAINT_SCRIPT (config.ts). Przy jednym wariancie pasek nie pokazuje grupy „Tło”.
 */
export const BG_VARIANTS: { id: BgVariant; label: string }[] = [
  // { id: "1", label: "Raster" },
  // { id: "2", label: "Linie" },
  { id: "2b", label: "Linie w centrum" }, // linie tylko w kolumnie treści – bez bocznych pasów (hero.css)
  { id: "0", label: "Bez linii" }, // gładkie tło, bez fal w kolumnie treści (WavesBackground nieaktywny)
  // { id: "3", label: "Linie w ruchu" },
  // { id: "4", label: "Fala koloru" },
  // { id: "5", label: "Pasy" }, // pionowe pasy w odcieniach akcentu (StripesBackground.tsx)
];

/** Zapis spoza listy (wyłączone warianty, dawne „3a–3c”) – wracamy do domyślnego. */
const bgVariant = storedChoice<BgVariant>(
  "i3-bg",
  BG_VARIANTS.map((v) => v.id),
  DEFAULT_BG,
  () => DEFAULT_BG,
);
export const setBgVariant = bgVariant.set;
export function useBgVariant(): BgVariant {
  return useSyncExternalStore(subscribe, bgVariant.read, bgVariant.fallback);
}

/**
 * Plakietki wokół postaci (albo kuli ziemskiej): „photo” – tylko te ze zdjęcia, „css” – krążące plakietki w HTML/CSS
 * (OrbitTiles), „3d” – krążące plakietki w three.js (OrbitTiles3D).
 */
export type TilesMode = "photo" | "css" | "3d";

/**
 * Został tylko „Bez” (decyzja z 2026-12-10: krążące plakietki wycofane, grupa zniknęła z paska); wcześniej wyłączony
 * CSS (2026-12-09). Kod OrbitTiles i OrbitTiles3D został – wystarczy odkomentować tutaj.
 */
export const TILES_MODES: { id: TilesMode; label: string }[] = [
  { id: "photo", label: "Bez" },
  // { id: "css", label: "CSS" },
  // { id: "3d", label: "3D" },
];

// Klucz z „-v2”: przy przejściu na kulę ziemską (domyślnie z plakietkami 3D) wcześniejszy zapis nie obowiązuje.
const tilesMode = storedChoice<TilesMode>(
  "i3-tiles-v2",
  TILES_MODES.map((m) => m.id),
  DEFAULT_TILES,
  (stored) => (stored === "orbit" ? "3d" : null), // zapis z wcześniejszej wersji przełącznika
);
export const setTilesMode = tilesMode.set;
export function useTilesMode(): TilesMode {
  return useSyncExternalStore(subscribe, tilesMode.read, tilesMode.fallback);
}

/**
 * Zdjęcie w hero: „globe” – zamiast osoby obracająca się kula ziemska z kropek (Globe.tsx), „new” – nowa postać (jedno zdjęcie dla wszystkich wariantów tła), „old” – poprzednie zdjęcia
 * (raster: postać z kafelkami, linie: postać bez kafelków), „duet” – dwóch chłopaków (polo i biała koszulka),
 * „solo” – chłopak w czarnej koszuli w kolorze (to samo ujęcie co czarno-białe „poprzednie” przy liniach),
 * „ribbon” – zamiast kuli skręcona wstęga w odcieniach akcentu (Ribbon.tsx, WebGL),
 * „none” – bez zdjęcia: prawa strona hero pusta (miejsce na przyszły placeholder zamiast osób).
 */
export type PhotoMode = "globe" | "ribbon" | "new" | "old" | "duet" | "solo" | "none";

/**
 * Została tylko wstęga (decyzja z 2026-12-10) – grupa „Zdjęcie” (i „Kula”, która dotyczyła globu) zniknęła z paska.
 * Kod i pliki pozostałych zostały: wystarczy odkomentować tutaj i dopisać odczyt "i3-photo-v2" w PRE_PAINT_SCRIPT.
 */
export const PHOTO_MODES: { id: PhotoMode; label: string }[] = [
  // { id: "globe", label: "Glob" },
  { id: "ribbon", label: "Wstęga" }, // wstęga WebGL zamiast kuli (Ribbon.tsx)
  // { id: "new", label: "Nowe" },
  // { id: "old", label: "Poprzednie" },
  // { id: "duet", label: "Duet" },
  // { id: "solo", label: "Solo" },
  // { id: "none", label: "Brak" },
];

// Klucz z „-v2” (jak plakietki): kula ziemska jest nowym domyślnym wyborem, także tam, gdzie zapisano osobę.
const photoMode = storedChoice<PhotoMode>(
  "i3-photo-v2",
  PHOTO_MODES.map((m) => m.id),
  DEFAULT_PHOTO,
  (stored) => (stored === "real" ? "old" : null), // zapis z wcześniejszej wersji przełącznika
);
export const setPhotoMode = photoMode.set;
export function usePhotoMode(): PhotoMode {
  return useSyncExternalStore(subscribe, photoMode.read, photoMode.fallback);
}

/**
 * Kolorystyka wstęgi (Zdjęcie: „Wstęga”, Ribbon.tsx – TONES): „dark” – ciemna (granat → akcent), „mid” – pośrednia
 * (kobalt → akcent, mniej ciemnych pól), „darkUp” – ciemna z przejściem po wysokości: jasno u góry, granat na dole.
 * Jasna wersja z 2026-12-10 wycofana.
 */
export type RibbonTone = "dark" | "mid" | "darkUp";

export const RIBBON_TONES: { id: RibbonTone; label: string }[] = [
  { id: "dark", label: "1 · Ciemna" },
  { id: "mid", label: "2 · Pośrednia" },
  { id: "darkUp", label: "3 · Ciemna, jasna góra" },
];

const ribbonTone = storedChoice<RibbonTone>(
  "i3-ribbon-tone",
  RIBBON_TONES.map((m) => m.id),
  DEFAULT_RIBBON_TONE,
);
export const setRibbonTone = ribbonTone.set;
export function useRibbonTone(): RibbonTone {
  return useSyncExternalStore(subscribe, ribbonTone.read, ribbonTone.fallback);
}

/**
 * Kolor kuli ziemskiej (Zdjęcie: „Glob”): „dark” – prawie czarna kula z jasnymi kropkami lądów i ciemne krążące
 * plakietki, „light” – jasna kula z ciemnymi kropkami i jasne plakietki. Przy zdjęciach osób plakietki zostają jasne.
 */
export type GlobeTone = "dark" | "light";

export const GLOBE_TONES: { id: GlobeTone; label: string }[] = [
  { id: "dark", label: "Ciemna" },
  { id: "light", label: "Jasna" },
];

const globeTone = storedChoice<GlobeTone>(
  "i3-globe-tone",
  GLOBE_TONES.map((m) => m.id),
  DEFAULT_GLOBE_TONE,
);
export const setGlobeTone = globeTone.set;
export function useGlobeTone(): GlobeTone {
  return useSyncExternalStore(subscribe, globeTone.read, globeTone.fallback);
}

/**
 * Grubość linii siatki (ramy kolumny, wierszy, nagłówka) – do porównania. Ten sam ciemny kolor i grube krzyżyki
 * w obu wariantach; na .i3-root jako data-rule, w hero.css zmienna --rule.
 */
export type RuleWidth = "1" | "2";

export const RULE_WIDTHS: { id: RuleWidth; label: string }[] = [
  { id: "1", label: "1 px" },
  // { id: "2", label: "2 px" }, // wyłączone (decyzja z 2026-12-10) – zostaje 1 px
];

const ruleWidth = storedChoice<RuleWidth>(
  "i3-rule",
  RULE_WIDTHS.map((m) => m.id),
  DEFAULT_RULE,
);
export const setRuleWidth = ruleWidth.set;
export function useRuleWidth(): RuleWidth {
  return useSyncExternalStore(subscribe, ruleWidth.read, ruleWidth.fallback);
}

/**
 * Krzyżyki na przecięciach linii siatki (data-crosses): z dłuższym ramieniem do środka – czarne i niebieskie na przemian
 * albo same ciemne; albo zwykłe „+” o równych ramionach, ciemne – w obecnej wadze albo lżejsze (cieńsze i jaśniejsze);
 * albo lżejsze z ramionami ku środkowi hero delikatnie dłuższymi („Do środka”).
 */
export type CrossesMode = "mixed" | "ink" | "even" | "even-light" | "center" | "none";

/** Został tylko „Do środka” (decyzja z 2026-12-10) – grupa zniknęła z paska; style pozostałych są w hero.css. */
export const CROSSES_MODES: { id: CrossesMode; label: string }[] = [
  // { id: "mixed", label: "Czarne i niebieskie" },
  // { id: "ink", label: "Ciemne" },
  // { id: "even", label: "Równe" },
  // { id: "even-light", label: "Równe lżejsze" },
  { id: "center", label: "Do środka" },
  // { id: "none", label: "Brak" }, // same linie siatki, bez krzyżyków na przecięciach
];

const crossesMode = storedChoice<CrossesMode>(
  "i3-crosses",
  CROSSES_MODES.map((m) => m.id),
  DEFAULT_CROSSES,
);
export const setCrossesMode = crossesMode.set;
export function useCrossesMode(): CrossesMode {
  return useSyncExternalStore(subscribe, crossesMode.read, crossesMode.fallback);
}

/**
 * Położenie menu nagłówka (Usługi, Projekty, O nas, Wycena): po prawej, przy przycisku Kontakt, albo na środku kolumny –
 * logo i Kontakt na brzegach. Na .i3-root jako data-nav (hero.css).
 */
export type NavPlacement = "right" | "center";

export const NAV_PLACEMENTS: { id: NavPlacement; label: string }[] = [
  { id: "right", label: "Po prawej" },
  // { id: "center", label: "Na środku" }, // wyłączone (decyzja z 2026-12-10) – menu po prawej
];

const navPlacement = storedChoice<NavPlacement>(
  "i3-nav",
  NAV_PLACEMENTS.map((m) => m.id),
  DEFAULT_NAV,
);
export const setNavPlacement = navPlacement.set;
export function useNavPlacement(): NavPlacement {
  return useSyncExternalStore(subscribe, navPlacement.read, navPlacement.fallback);
}

/**
 * Hover menu w nagłówku: zawsze „celownik” (narożniki zjeżdżają się wokół słowa, hover.css); do wyboru sposób, w jaki
 * pojawia się pogrubiony napis (data-nav-text): rolka liter, klapki, ostrość, skan, szyfr (losowanie – NavScramble).
 */
export type NavText = "roll" | "flip" | "focus" | "scan" | "scramble";

export const NAV_TEXTS: { id: NavText; label: string }[] = [
  // Został tylko skan (decyzja z 2026-12-10); kod pozostałych w hover.css i NavScramble – wystarczy odkomentować
  // tutaj i dopisać odczyt "i3-nav-text" w PRE_PAINT_SCRIPT (config.ts).
  // { id: "roll", label: "Rolka" },
  // { id: "flip", label: "Klapki" },
  // { id: "focus", label: "Ostrość" },
  { id: "scan", label: "Skan" },
  // { id: "scramble", label: "Szyfr" },
];

const navText = storedChoice<NavText>(
  "i3-nav-text",
  NAV_TEXTS.map((m) => m.id),
  DEFAULT_NAV_TEXT,
);
export const setNavText = navText.set;
export function useNavText(): NavText {
  return useSyncExternalStore(subscribe, navText.read, navText.fallback);
}

/**
 * Kolor akcentu: „sky” – Sky Blue #72e1ea (tekst na nim ciemny), „blue” – kobaltowy błękit #2f5bff z inspiracji
 * (tekst na nim biały). Na .i3-root jako data-accent (hero.css).
 * Został tylko Sky Blue (decyzja z 2026-12-09); Kobalt wyłączony – kod został, wystarczy odkomentować tutaj
 * i w PRE_PAINT_SCRIPT (config.ts). Przy jednym akcencie pasek nie pokazuje grupy „Akcent”.
 */
export type AccentMode = "sky" | "blue";

export const ACCENT_MODES: { id: AccentMode; label: string }[] = [
  { id: "sky", label: "Sky Blue" },
  // { id: "blue", label: "Kobalt" },
];

const accentMode = storedChoice<AccentMode>(
  "i3-accent",
  ACCENT_MODES.map((m) => m.id),
  DEFAULT_ACCENT,
);
export const setAccentMode = accentMode.set;
export function useAccentMode(): AccentMode {
  return useSyncExternalStore(subscribe, accentMode.read, accentMode.fallback);
}

/**
 * Krój pisma całego hero (data-font na .i3-root, w hero.css zmienna --font-ui): Inter Tight albo Geist – do porównania.
 * Oba to fonty zmienne z next/font/google (Hero.tsx), z polskimi znakami.
 */
export type FontMode = "inter" | "geist";

export const FONT_MODES: { id: FontMode; label: string }[] = [
  { id: "inter", label: "Inter Tight" },
  { id: "geist", label: "Geist" },
];

const fontMode = storedChoice<FontMode>(
  "i3-font",
  FONT_MODES.map((m) => m.id),
  DEFAULT_FONT,
);
export const setFontMode = fontMode.set;
export function useFontMode(): FontMode {
  return useSyncExternalStore(subscribe, fontMode.read, fontMode.fallback);
}

/** Krój napisu w logo (data-logo-font na .i3-root, hero.css): kontury Inter Tight (obecne) albo tekst Geist Bold – Logo.tsx. */
export type LogoFontMode = "inter" | "geist";

export const LOGO_FONT_MODES: { id: LogoFontMode; label: string }[] = [
  { id: "inter", label: "Inter Tight" },
  { id: "geist", label: "Geist" },
];

const logoFontMode = storedChoice<LogoFontMode>(
  "i3-logo-font",
  LOGO_FONT_MODES.map((m) => m.id),
  DEFAULT_LOGO_FONT,
);
export const setLogoFontMode = logoFontMode.set;
export function useLogoFontMode(): LogoFontMode {
  return useSyncExternalStore(subscribe, logoFontMode.read, logoFontMode.fallback);
}

/** Podświetlenie ostatniego wiersza tytułu („gabinetów i warsztatów.”) tłem w kolorze akcentu – albo sam tekst (data-mark). */
export type MarkMode = "on" | "none";

export const MARK_MODES: { id: MarkMode; label: string }[] = [
  { id: "on", label: "Z tłem" },
  { id: "none", label: "Bez" },
];

const markMode = storedChoice<MarkMode>(
  "i3-mark",
  MARK_MODES.map((m) => m.id),
  DEFAULT_MARK,
);
export const setMarkMode = markMode.set;
export function useMarkMode(): MarkMode {
  return useSyncExternalStore(subscribe, markMode.read, markMode.fallback);
}

/**
 * Poziome linie między tytułem a opisem i między opisem a przyciskami (data-rows): są albo ich nie ma – wtedy
 * znikają też krzyżyki na tych liniach. Linia nad pustym pasem na dole i pionowe ramy kolumny zostają.
 */
export type RowsMode = "on" | "none";

export const ROWS_MODES: { id: RowsMode; label: string }[] = [
  { id: "on", label: "Z liniami" },
  { id: "none", label: "Bez linii" },
];

const rowsMode = storedChoice<RowsMode>(
  "i3-rows",
  ROWS_MODES.map((m) => m.id),
  DEFAULT_ROWS,
);
export const setRowsMode = rowsMode.set;
export function useRowsMode(): RowsMode {
  return useSyncExternalStore(subscribe, rowsMode.read, rowsMode.fallback);
}

/**
 * Treść tytułu (data-headline): „classic” – „Strony, sklepy i systemy rezerwacji dla salonów, gabinetów i warsztatów.”,
 * „rotate” – „Tworzymy” i w drugim wierszu zmieniająca się fraza (TitleRotator, przejście jak na good-fella.com).
 */
export type HeadlineMode = "classic" | "rotate";

export const HEADLINE_MODES: { id: HeadlineMode; label: string }[] = [
  { id: "classic", label: "Strony, sklepy…" },
  { id: "rotate", label: "Tworzymy…" },
];

const headlineMode = storedChoice<HeadlineMode>(
  "i3-headline",
  HEADLINE_MODES.map((m) => m.id),
  DEFAULT_HEADLINE,
);
export const setHeadline = headlineMode.set;
export function useHeadline(): HeadlineMode {
  return useSyncExternalStore(subscribe, headlineMode.read, headlineMode.fallback);
}

/**
 * Ekran ładowania (data-intro-mode, pasek: Intro): „mosaic” – mozaika kostek z logo (IntroLoader.tsx), pozostałe –
 * IntroVariants.tsx: 1 siatka rysowana od krzyżyków, 2 wstęga rosnąca razem z postępem, 3 licznik i kurtyna
 * wzdłuż linii kolumny, 4 terminal zamieniający się w tytuł, 5 skan rastra. Zmiana działa po przeładowaniu.
 */
export type IntroMode = "mosaic" | "grid" | "ribbon" | "curtain" | "terminal" | "scan";

/**
 * Została tylko „Siatka” (z rosnącą wstęgą; decyzja z 2026-12-10) – pasek nie pokazuje wyboru, tylko „Ponów intro”
 * i „Intro 5 s”. Kod pozostałych (IntroLoader.tsx, IntroVariants.tsx) został: wystarczy odkomentować tutaj i dopisać
 * odczyt "i3-intro" w PRE_PAINT_SCRIPT (config.ts).
 */
export const INTRO_MODES: { id: IntroMode; label: string }[] = [
  // { id: "mosaic", label: "Mozaika" },
  { id: "grid", label: "1 · Siatka" },
  // { id: "ribbon", label: "2 · Wstęga" },
  // { id: "curtain", label: "3 · Kurtyna" },
  // { id: "terminal", label: "4 · Terminal" },
  // { id: "scan", label: "5 · Skan" },
];

const introMode = storedChoice<IntroMode>(
  "i3-intro",
  INTRO_MODES.map((m) => m.id),
  DEFAULT_INTRO,
);
export const setIntroMode = introMode.set;
export function useIntroMode(): IntroMode {
  return useSyncExternalStore(subscribe, introMode.read, introMode.fallback);
}

/**
 * Szkło nagłówka i pasów bocznych nad wstęgą (data-glass, hero.css): „clear” – sama przezroczystość, „blur” – do tego
 * rozmycie wstęgi pod spodem (czytelniejsze menu).
 */
export type GlassMode = "clear" | "blur";

export const GLASS_MODES: { id: GlassMode; label: string }[] = [
  { id: "clear", label: "Przezroczyste" },
  { id: "blur", label: "Rozmyte" },
];

const glassMode = storedChoice<GlassMode>(
  "i3-glass",
  GLASS_MODES.map((m) => m.id),
  DEFAULT_GLASS,
);
export const setGlassMode = glassMode.set;
export function useGlassMode(): GlassMode {
  return useSyncExternalStore(subscribe, glassMode.read, glassMode.fallback);
}

/** Liczba z localStorage w zakresie [min, max]; fallback – gdy brak zapisu albo zapis spoza zakresu. */
function storedNumber(key: string, min: number, max: number, fallback: number) {
  const read = (): number => {
    try {
      const n = parseFloat(localStorage.getItem(key) ?? "");
      return n >= min && n <= max ? n : fallback;
    } catch {
      return fallback;
    }
  };
  const set = (value: number | null) => {
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, String(value));
    } catch {}
    window.dispatchEvent(new Event(CHANGE_EVENT));
  };
  return { read, set, fallback: () => fallback };
}

/**
 * Suwaki szkła nad wstęgą (pasek: Szkło): przezroczystość – ile wstęgi prześwituje przez nagłówek i pasy boczne
 * (--ribbon-glass, 0 – pełna biel, 1 – sama wstęga), rozmycie w px (--glass-blur, tylko wariant „Rozmyte”).
 * Te same zakresy czyta skrypt przed pierwszym malowaniem (config.ts).
 */
export const GLASS_ALPHA_RANGE = { min: 0, max: 1, step: 0.05 } as const;
export const GLASS_BLUR_RANGE = { min: 0, max: 40, step: 1 } as const;

const glassAlpha = storedNumber("i3-glass-alpha", GLASS_ALPHA_RANGE.min, GLASS_ALPHA_RANGE.max, DEFAULT_GLASS_ALPHA);
const glassBlur = storedNumber("i3-glass-blur", GLASS_BLUR_RANGE.min, GLASS_BLUR_RANGE.max, DEFAULT_GLASS_BLUR);
export const setGlassAlpha = glassAlpha.set;
export const setGlassBlur = glassBlur.set;
export function useGlassAlpha(): number {
  return useSyncExternalStore(subscribe, glassAlpha.read, glassAlpha.fallback);
}
export function useGlassBlur(): number {
  return useSyncExternalStore(subscribe, glassBlur.read, glassBlur.fallback);
}

/**
 * Przycisk Kontakt nad wstęgą (data-contact, hero.css) – ma przyciągać wzrok, więc wszystkie warianty są ciemne:
 * „glass” – czerń 88% (wstęga ledwie prześwituje), „solid” – pełna czerń, „navy” – pełny granat z palety wstęgi.
 * Kontakt nie zależy od suwaka przezroczystości.
 */
export type ContactMode = "glass" | "solid" | "navy";

export const CONTACT_MODES: { id: ContactMode; label: string }[] = [
  { id: "glass", label: "1 · Ciemne szkło" },
  { id: "solid", label: "2 · Czerń" },
  { id: "navy", label: "3 · Granat" },
];

const contactMode = storedChoice<ContactMode>(
  "i3-contact",
  CONTACT_MODES.map((m) => m.id),
  DEFAULT_CONTACT,
);
export const setContactMode = contactMode.set;
export function useContactMode(): ContactMode {
  return useSyncExternalStore(subscribe, contactMode.read, contactMode.fallback);
}

/** Klucz ustawień kolorów (dziś sam akcent) – tła z canvasa rysują się od nowa, gdy się zmieni. */
export function useColorKey(): string {
  return useAccentMode();
}

/**
 * Krążące plakietki mają sens tylko wokół postaci ze zdjęcia bez wtopionych plakietek: wyłączone przy poprzednim
 * zdjęciu rastra (plakietki w pliku – byłyby podwójne) i na telefonie (etykiety ok. 9 px, nieczytelne).
 */
export function useOrbitAllowed(): boolean {
  const bg = useBgVariant();
  const photo = usePhotoMode();
  const desktop = useSyncExternalStore(subscribeDesktop, readDesktop, () => true);
  // Bez zdjęcia (opcja „Brak”) nie ma wokół czego krążyć; wstęga (Ribbon) przecina całe pole – plakietki bez niej.
  return desktop && photo !== "none" && photo !== "ribbon" && (photo !== "old" || bg !== "1");
}

const DESKTOP_QUERY = "(min-width: 861px)";
function subscribeDesktop(onChange: () => void) {
  const mq = window.matchMedia(DESKTOP_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}
function readDesktop() {
  return window.matchMedia(DESKTOP_QUERY).matches;
}
