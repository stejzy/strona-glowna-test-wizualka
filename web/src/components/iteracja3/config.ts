/* Stałe wspólne dla serwera (Hero.tsx) i klienta (bgVariant.ts) – bez "use client", żeby Hero mógł czytać wartości. */

/**
 * Domyślna konfiguracja (zatwierdzona 2026-12-10 – punkt wyjścia dla kolejnych zmian): tło 2b „Linie w centrum”,
 * czcionka i napis w logo Geist (logo – od 2026-12-11), po prawej ciemna wstęga (1 · Ciemna) bez plakietek, tytuł „Tworzymy…” bez podświetlenia,
 * bez linii podziału, krzyżyki „Do środka”, akcent Sky Blue (jedyny dostępny).
 * Te same wartości stoją w HTML z serwera (Hero.tsx), a skrypt przed pierwszym malowaniem
 * podmienia je na zapisane w localStorage – bez mignięcia innego wariantu po hydracji.
 */
export const DEFAULT_BG = "2b" as const;
export const DEFAULT_TILES = "photo" as const; // plakietki: „Bez” (przy wstędze i tak niewidoczne)
export const DEFAULT_PHOTO = "ribbon" as const; // zamiast zdjęcia: wstęga WebGL (Ribbon.tsx)
export const DEFAULT_RIBBON_TONE = "dark" as const; // kolorystyka wstęgi (Zdjęcie: „Wstęga”): 1 · Ciemna
export const DEFAULT_GLOBE_TONE = "dark" as const; // ciemna kula i ciemne plakietki – mniej bieli na stronie
export const DEFAULT_ACCENT = "sky" as const;
export const DEFAULT_RULE = "1" as const; // grubość linii siatki w px (data-rule); 1 px – decyzja z 2026-12-10, bez przełącznika
export const DEFAULT_CROSSES = "center" as const; // krzyżyki na przecięciach: lżejsze, ramiona ku środkowi dłuższe – „Do środka” (data-crosses)
export const DEFAULT_NAV = "right" as const; // menu nagłówka przy przycisku Kontakt (data-nav); decyzja z 2026-12-10, bez przełącznika
export const DEFAULT_NAV_TEXT = "scan" as const; // hover menu (celownik): napis pojawia się skanem (data-nav-text); decyzja z 2026-12-10, bez przełącznika
export const DEFAULT_MARK = "none" as const; // bez podświetlenia ostatniego wiersza tytułu akcentem (data-mark, pasek: Podświetlenie)
export const DEFAULT_ROWS = "none" as const; // bez linii pod tytułem i pod opisem (data-rows, pasek: Podział)
export const DEFAULT_HEADLINE = "rotate" as const; // tytuł: „Strony, sklepy i systemy…” albo „Tworzymy” + zmieniająca się fraza (data-headline)
export const DEFAULT_FONT = "geist" as const; // krój pisma hero: Geist (data-font, pasek: Czcionka; drugi wariant – Inter Tight)
export const DEFAULT_LOGO_FONT = "geist" as const; // napis w logo (data-logo-font, pasek: Logo): tekst Geist Bold (decyzja z 2026-12-11); drugi wariant – kontury Inter Tight
export const DEFAULT_INTRO = "grid" as const; // ekran ładowania (data-intro-mode): siatka rysowana od krzyżyków z rosnącą wstęgą (IntroVariants.tsx); jedyny wariant
export const DEFAULT_GLASS = "clear" as const; // nagłówek i pasy boczne nad wstęgą: sama przezroczystość (data-glass, pasek: Szkło; „blur” – z rozmyciem)
export const DEFAULT_GLASS_ALPHA = 0.3; // ile wstęgi prześwituje przez nagłówek i pasy boczne (--ribbon-glass, suwak „Przezroczystość”)
export const DEFAULT_GLASS_BLUR = 18; // px – rozmycie szkła w wariancie „Rozmyte” (--glass-blur, suwak „Rozmycie”)
export const DEFAULT_CONTACT = "glass" as const; // przycisk Kontakt nad wstęgą (data-contact, pasek: Kontakt): ciemne szkło

/** localStorage: pasek wariantów schowany klawiszem H (BgVariantBar); na .i3-root jako data-bar-hidden. */
export const BAR_HIDDEN_KEY = "i3-bar-hidden";

/**
 * Skrypt przed pierwszym malowaniem (Hero.tsx): przenosi zapisane wybory na .i3-root, żeby HTML z serwera
 * (z wartościami domyślnymi) nie mignął innym wariantem; przy powrocie w tej samej sesji albo „ogranicz ruch”
 * oznacza, że ekran ładowania ma się nie pokazać.
 */
export const PRE_PAINT_SCRIPT =
  "(function(){var r=document.currentScript.parentElement;try{" +
  // Tło: 2b albo 0 („Bez linii”); po włączeniu innych wariantów (BG_VARIANTS) trzeba je dopisać tutaj.
  // Akcent: w pasku jedna opcja (ACCENT_MODES), więc zostaje domyślny z serwera – odczyt "i3-accent" (sky, blue) wróci po włączeniu Kobaltu.
  'var b=localStorage.getItem("i3-bg");if(b==="2b"||b==="0")r.setAttribute("data-bg",b);' +
  // Zdjęcie (wstęga), krzyżyki (do środka), linie (1 px), menu (po prawej) i napis w menu (skan) mają jedną opcję –
  // zostają wartości z serwera; odczyty "i3-photo-v2", "i3-crosses", "i3-rule", "i3-nav", "i3-nav-text" wrócą po włączeniu wariantów.
  // Intro (siatka) też ma jeden wariant – odczyt "i3-intro" (mosaic, grid, ribbon, curtain, terminal, scan) wróci razem z nimi.
  'var m=localStorage.getItem("i3-mark");if(m==="on"||m==="none")r.setAttribute("data-mark",m);' +
  'var w=localStorage.getItem("i3-rows");if(w==="on"||w==="none")r.setAttribute("data-rows",w);' +
  'var h=localStorage.getItem("i3-headline");if(h==="classic"||h==="rotate")r.setAttribute("data-headline",h);' +
  'var f=localStorage.getItem("i3-font");if(f==="inter"||f==="geist")r.setAttribute("data-font",f);' +
  'var lf=localStorage.getItem("i3-logo-font");if(lf==="inter"||lf==="geist")r.setAttribute("data-logo-font",lf);' +
  'var g=localStorage.getItem("i3-glass");if(g==="clear"||g==="blur")r.setAttribute("data-glass",g);' +
  'var k=localStorage.getItem("i3-contact");if(k==="glass"||k==="solid"||k==="navy")r.setAttribute("data-contact",k);' +
  // Suwaki szkła: wartości wprost do zmiennych CSS (te same zakresy co w bgVariant.ts – GLASS_ALPHA_RANGE, GLASS_BLUR_RANGE).
  'var ga=parseFloat(localStorage.getItem("i3-glass-alpha"));if(ga>=0&&ga<=1)r.style.setProperty("--ribbon-glass",String(ga));' +
  'var gb=parseFloat(localStorage.getItem("i3-glass-blur"));if(gb>=0&&gb<=40)r.style.setProperty("--glass-blur",gb+"px");' +
  'if(localStorage.getItem("' + BAR_HIDDEN_KEY + '")!==null)r.setAttribute("data-bar-hidden","");' +
  "}catch(e){}try{" +
  'if(sessionStorage.getItem("i3-intro-seen")!==null||matchMedia("(prefers-reduced-motion: reduce)").matches)r.setAttribute("data-intro-skip","")' +
  "}catch(e){}})()";
