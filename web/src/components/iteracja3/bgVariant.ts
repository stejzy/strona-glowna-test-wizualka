"use client";

import { useSyncExternalStore } from "react";
import { DEFAULT_BG, DEFAULT_PHOTO, DEFAULT_TILES } from "./config";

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
      return migrate?.(stored) ?? fallback;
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
 * 4 – nieruchome linie, przez które przechodzi fala koloru (WavesBackground).
 */
export type BgVariant = "1" | "2" | "3" | "4";

export const BG_VARIANTS: { id: BgVariant; label: string }[] = [
  { id: "1", label: "Raster" },
  { id: "2", label: "Linie" },
  { id: "3", label: "Linie w ruchu" },
  { id: "4", label: "Fala koloru" },
];

/** Zapisy z wcześniejszej wersji przełącznika: linie były wariantem „3a–3c”. */
const bgVariant = storedChoice<BgVariant>(
  "i3-bg",
  BG_VARIANTS.map((v) => v.id),
  DEFAULT_BG,
  (stored) => (stored.startsWith("3") ? "2" : null), // „3” i „4” same są już poprawnymi wariantami
);
export const setBgVariant = bgVariant.set;
export function useBgVariant(): BgVariant {
  return useSyncExternalStore(subscribe, bgVariant.read, bgVariant.fallback);
}

/**
 * Plakietki wokół postaci: „photo” – tylko te ze zdjęcia, „css” – krążące plakietki w HTML/CSS (OrbitTiles),
 * „3d” – krążące plakietki w three.js (OrbitTiles3D).
 */
export type TilesMode = "photo" | "css" | "3d";

export const TILES_MODES: { id: TilesMode; label: string }[] = [
  { id: "photo", label: "Zdjęcie" },
  { id: "css", label: "CSS" },
  { id: "3d", label: "3D" },
];

const tilesMode = storedChoice<TilesMode>(
  "i3-tiles",
  TILES_MODES.map((m) => m.id),
  DEFAULT_TILES,
  (stored) => (stored === "orbit" ? "3d" : null), // zapis z wcześniejszej wersji przełącznika
);
export const setTilesMode = tilesMode.set;
export function useTilesMode(): TilesMode {
  return useSyncExternalStore(subscribe, tilesMode.read, tilesMode.fallback);
}

/**
 * Zdjęcie w hero: „new” – nowa postać (jedno zdjęcie dla wszystkich wariantów tła), „old” – poprzednie zdjęcia
 * (raster: postać z kafelkami, linie: postać bez kafelków).
 */
export type PhotoMode = "new" | "old";

export const PHOTO_MODES: { id: PhotoMode; label: string }[] = [
  { id: "new", label: "Nowe" },
  { id: "old", label: "Poprzednie" },
];

const photoMode = storedChoice<PhotoMode>(
  "i3-photo",
  PHOTO_MODES.map((m) => m.id),
  DEFAULT_PHOTO,
  (stored) => (stored === "real" ? "old" : null), // zapis z wcześniejszej wersji przełącznika
);
export const setPhotoMode = photoMode.set;
export function usePhotoMode(): PhotoMode {
  return useSyncExternalStore(subscribe, photoMode.read, photoMode.fallback);
}

/**
 * Krążące plakietki mają sens tylko wokół postaci ze zdjęcia bez wtopionych plakietek: wyłączone przy poprzednim
 * zdjęciu rastra (plakietki w pliku – byłyby podwójne) i na telefonie (etykiety ok. 9 px, nieczytelne).
 */
export function useOrbitAllowed(): boolean {
  const bg = useBgVariant();
  const photo = usePhotoMode();
  const desktop = useSyncExternalStore(subscribeDesktop, readDesktop, () => true);
  return desktop && (photo === "new" || bg !== "1");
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
