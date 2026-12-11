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

/*
 * Karty 3D (OrbitTiles3D) to etykiety techniczne: liczba (value) i podpis wersalikami (caption).
 * UWAGA: liczby są PRZYKŁADOWE – przed publikacją podmienić na prawdziwe dane z naszych wdrożeń albo usunąć.
 */

/**
 * Plakietki = nasze usługi (PRODUCT.md), w kolejności oferty; h – wysokość toru względem środka orbity
 * (ułamek wysokości pudełka zdjęcia). Zamiast haseł („Zysk”, „Sukces”) – to, co naprawdę robimy.
 * label i icon – wersja CSS (OrbitTiles); value i caption – karty 3D: liczba opisująca daną usługę.
 */
export const ORBIT_TILES: { label: string; icon: OrbitIcon; value: string; caption: string; dark: boolean; h: number }[] = [
  { label: "Strony", icon: "web", value: "<\u00a01\u00a0s", caption: "ładowanie strony", dark: false, h: -0.22 },
  { label: "Sklepy", icon: "shop", value: "24/7", caption: "sprzedaż online", dark: true, h: -0.06 },
  { label: "Rezerwacje", icon: "calendar", value: "0\u00a0zł", caption: "prowizji od wizyt", dark: false, h: 0.1 },
  { label: "Asystent AI", icon: "chat", value: "<\u00a030\u00a0s", caption: "odpowiedź AI", dark: true, h: -0.14 },
  { label: "Automatyzacje", icon: "cycle", value: "\u221210\u00a0h", caption: "pracy w tygodniu", dark: false, h: 0.04 },
];

/**
 * Druga orbita (tylko wokół kuli ziemskiej, OrbitTiles3D): jasne karty z tym, co klient z tego ma – zawsze jasne,
 * także przy ciemnej kuli i ciemnych plakietkach usług. label – czego dotyczy karta (nie jest rysowany).
 */
export const ORBIT_TILES_OUTER: { label: string; value: string; caption: string }[] = [
  { label: "Klienci", value: "+120", caption: "nowych klientów" },
  { label: "Wyświetlenia", value: "2\u00d7", caption: "więcej wyświetleń" },
  { label: "Sprzedaż", value: "+24%", caption: "sprzedaży online" },
  { label: "Czas", value: "\u22126\u00a0h", caption: "przy telefonie" },
  { label: "Wzrost", value: "+38%", caption: "rezerwacji online" },
];

export const ORBIT_REVOLUTION_S = 36; // pełne okrążenie (s)
export const ORBIT_HOVER_SPEED = 0.25; // prędkość po najechaniu na zdjęcie (ułamek zwykłej)

/*
 * Perspektywa sceny plakietek 3D (OrbitTiles3D), wspólna z kulą ziemską (Globe): przy tej samej odległości kamery
 * kula na swoim płótnie i jej niewidoczna zasłona w scenie plakietek mają ten sam obrys.
 */
export const ORBIT_DESIGN_WIDTH = 640; // szerokość zdjęcia (pola zdjęcia) na desktopie ≥ 1440 px; tu plakietki mają pełny rozmiar
export const ORBIT_CAMERA_DISTANCE = 1400; // przy ORBIT_DESIGN_WIDTH; skaluje się z szerokością: przód toru ok. ×1,16, tył ok. ×0,88

/**
 * Kula ziemska w polu zdjęcia (.i3-imageBox): środek i promień w px względem lewego górnego rogu pola.
 * Na komputerze mniejsza – wokół krążą tory plakietek (OrbitTiles3D) – w poziomie pośrodku wolnego miejsca między
 * tytułem a prawą linią kolumny (x, globeSpaceX), w pionie trochę poniżej środka pola (GLOBE_Y). Gdy z lewej tor
 * wszedłby na tytuł, OrbitTiles3D odsuwa kulę w prawo, najdalej do GLOBE_X_MAX, a dopiero dalej zmniejsza plakietki;
 * jego położenie (data-globe-x na polu) czyta też Globe.tsx. Na telefonie bez plakietek, więc prawie całe pole, na środku.
 */
export const GLOBE_X_MAX = 0.54;
export const GLOBE_Y = 0.63;
export const GLOBE_X_EVENT = "i3-globe-x"; // na polu zdjęcia, gdy OrbitTiles3D zmienia data-globe-x

export function globeCircle(width: number, height: number, mobile: boolean, x?: number) {
  if (mobile) return { x: width / 2, y: height / 2, r: Math.min(width, height) * 0.44 };
  const r = Math.min(width * 0.28, height * 0.3);
  return { x: Math.min(x ?? width / 2, width - r), y: height * GLOBE_Y, r }; // kula nie wychodzi poza pole
}

/** Środek wolnego miejsca między tytułem (h1 sekcji) a prawą krawędzią pola – px od lewej krawędzi pola. */
export function globeSpaceX(box: HTMLElement) {
  const title = box.closest("section")?.querySelector("h1");
  if (!title) return undefined;
  const br = box.getBoundingClientRect();
  return (title.getBoundingClientRect().right + br.right) / 2 - br.left;
}

/** Położenie kuli w poziomie ustalone przez OrbitTiles3D (px od lewej krawędzi pola) albo undefined. */
export function readGlobeX(box: HTMLElement | null) {
  const value = box?.dataset.globeX;
  return value ? Number(value) : undefined;
}
