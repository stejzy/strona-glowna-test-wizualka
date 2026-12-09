/**
 * Wspólne dane krążących plakietek (wersja CSS – OrbitTiles, wersja three.js – OrbitTiles3D).
 * Ikony to ścieżki SVG w polu 24 × 24 (obrys 2 px): w CSS idą do <path d>, w three.js do Path2D na canvasie.
 */
export type OrbitIcon = "web" | "shop" | "calendar" | "chat" | "cycle";

export const ORBIT_ICON_PATHS: Record<OrbitIcon, string> = {
  web: "M3 5h18v14H3zM3 9h18M6.5 7h.01M9.5 7h.01",
  shop: "M5 8h14l-1.2 12H6.2zM9 8V6.5a3 3 0 0 1 6 0V8",
  calendar: "M4 6h16v14H4zM4 10h16M8 3.5v4M16 3.5v4M8 14h3v3H8z",
  chat: "M4 5h16v11H10l-5 4v-4H4zM9 10.5h.01M12 10.5h.01M15 10.5h.01",
  cycle: "M19.5 10A8 8 0 0 0 5.3 7.5M4.5 3.5v4h4M4.5 14a8 8 0 0 0 14.2 2.5M19.5 20.5v-4h-4",
};

/**
 * Plakietki = nasze usługi (PRODUCT.md), w kolejności oferty; h – wysokość toru względem środka orbity
 * (ułamek wysokości pudełka zdjęcia). Zamiast haseł („Zysk”, „Sukces”) – to, co naprawdę robimy.
 */
export const ORBIT_TILES: { label: string; icon: OrbitIcon; dark: boolean; h: number }[] = [
  { label: "Strony", icon: "web", dark: false, h: -0.22 },
  { label: "Sklepy", icon: "shop", dark: true, h: -0.06 },
  { label: "Rezerwacje", icon: "calendar", dark: false, h: 0.1 },
  { label: "Asystent AI", icon: "chat", dark: true, h: -0.14 },
  { label: "Automatyzacje", icon: "cycle", dark: false, h: 0.04 },
];

export const ORBIT_REVOLUTION_S = 36; // pełne okrążenie (s)
export const ORBIT_HOVER_SPEED = 0.25; // prędkość po najechaniu na zdjęcie (ułamek zwykłej)
