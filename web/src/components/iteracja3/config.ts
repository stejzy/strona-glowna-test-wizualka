/* Stałe wspólne dla serwera (Hero.tsx) i klienta (bgVariant.ts) – bez "use client", żeby Hero mógł czytać wartości. */

/**
 * Domyślna konfiguracja (decyzja po krytyce z 2026-12-09): tło 2 „Linie”, bez krążących plakietek, nowe
 * zdjęcie postaci. Te same wartości stoją w HTML z serwera (Hero.tsx), a skrypt przed pierwszym malowaniem
 * podmienia je na zapisane w localStorage – bez mignięcia innego wariantu po hydracji.
 */
export const DEFAULT_BG = "2" as const;
export const DEFAULT_TILES = "photo" as const;
export const DEFAULT_PHOTO = "new" as const;

/**
 * Skrypt przed pierwszym malowaniem (Hero.tsx): przenosi zapisane wybory na .i3-root, żeby HTML z serwera
 * (z wartościami domyślnymi) nie mignął innym wariantem; przy powrocie w tej samej sesji albo „ogranicz ruch”
 * oznacza, że ekran ładowania ma się nie pokazać.
 */
export const PRE_PAINT_SCRIPT =
  "(function(){var r=document.currentScript.parentElement;try{" +
  'var b=localStorage.getItem("i3-bg");if(b==="1"||b==="2"||b==="3"||b==="4")r.setAttribute("data-bg",b);' +
  'var p=localStorage.getItem("i3-photo");if(p==="real")p="old";if(p==="new"||p==="old")r.setAttribute("data-photo-mode",p);' +
  "}catch(e){}try{" +
  'if(sessionStorage.getItem("i3-intro-seen")!==null||matchMedia("(prefers-reduced-motion: reduce)").matches)r.setAttribute("data-intro-skip","")' +
  "}catch(e){}})()";
