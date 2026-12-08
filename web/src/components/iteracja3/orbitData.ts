/**
 * Wspólne dane krążących plakietek (wersja CSS – OrbitTiles, wersja three.js – OrbitTiles3D).
 * Ikony to ścieżki SVG w polu 24 × 24 (obrys 2 px): w CSS idą do <path d>, w three.js do Path2D na canvasie.
 */
export type OrbitIcon = "bulb" | "coins" | "arrow" | "case" | "lock" | "clock" | "scale";

export const ORBIT_ICON_PATHS: Record<OrbitIcon, string> = {
  bulb: "M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.6.6 1 1.4 1 2.5h6c0-1.1.4-1.9 1-2.5A6 6 0 0 0 12 3z",
  coins: "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6",
  arrow: "M7 17 17 7M8 7h9v9",
  case: "M3 8h18v12H3zM8 8V5h8v3",
  lock: "M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2",
  scale: "M4 20 20 4M9 4h11v11M4 14v6h6",
};

/** Plakietki jak na zdjęciu; h – wysokość toru względem środka orbity (ułamek wysokości pudełka zdjęcia). */
export const ORBIT_TILES: { label: string; icon: OrbitIcon; dark: boolean; h: number }[] = [
  { label: "Pomysł", icon: "bulb", dark: false, h: -0.3 },
  { label: "Zysk", icon: "coins", dark: true, h: -0.08 },
  { label: "Rozwój", icon: "arrow", dark: false, h: -0.2 },
  { label: "Sukces", icon: "case", dark: false, h: 0.04 },
  { label: "Automatyzacja", icon: "lock", dark: true, h: -0.14 },
  { label: "Skala", icon: "scale", dark: true, h: 0.16 },
  { label: "Czas", icon: "clock", dark: true, h: 0.26 },
  { label: "Biznes", icon: "case", dark: false, h: 0.1 },
];

export const ORBIT_REVOLUTION_S = 36; // pełne okrążenie (s)
export const ORBIT_HOVER_SPEED = 0.25; // prędkość po najechaniu na zdjęcie (ułamek zwykłej)
