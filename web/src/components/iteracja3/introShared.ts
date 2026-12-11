import type { IntroMode } from "./bgVariant";

/**
 * Wspólne kawałki ekranów ładowania: mozaiki (IntroLoader.tsx) i wariantów 1–5 (IntroVariants.tsx).
 * Wariant wybiera data-intro-mode na .i3-root (skrypt przed pierwszym malowaniem, config.ts) – każdy przebieg sprawdza
 * go sam i nic nie robi, gdy wybrany jest inny.
 */

/** sessionStorage: ekran ładowania tylko przy pierwszym wejściu w sesji („Ponów intro” w BgVariantBar go kasuje). */
export const INTRO_SEEN_KEY = "i3-intro-seen";

export function introModeOf(root: HTMLElement): IntroMode {
  return (root.dataset.introMode as IntroMode | undefined) ?? "mosaic";
}

/** Powrót w tej samej sesji albo „ogranicz ruch”: bez ekranu ładowania, od razu wejście hero. */
export function shouldSkipIntro(root: HTMLElement): boolean {
  let seen = false;
  try {
    seen = sessionStorage.getItem(INTRO_SEEN_KEY) !== null;
  } catch {}
  return seen || root.dataset.introSkip !== undefined || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function markIntroSeen() {
  try {
    sessionStorage.setItem(INTRO_SEEN_KEY, "1");
  } catch {}
}

/** Koniec ekranu ładowania: hero gra wejście (intro.css), data-intro-end zdejmuje stany zależne od wariantu. */
export function playHero(root: HTMLElement) {
  root.dataset.intro = "play";
}
export function endIntro(root: HTMLElement) {
  root.dataset.introEnd = "";
  try {
    sessionStorage.removeItem(INTRO_SLOW_KEY); // zwolnienie tylko dla jednego odtworzenia
  } catch {}
}

/*
 * Zwolnione tempo (pasek: „Intro 5 s”): przycisk zapisuje INTRO_SLOW_KEY i przeładowuje stronę. Samo intro trwa
 * wtedy ok. SLOW_TARGET_MS – czasy w JS mnoży introSlow(), a animacje i przejścia CSS (także wejście hero po intro)
 * zwalnia startSlowMotion przez playbackRate. Czekanie na zasoby (fonty, three.js) się nie zmienia.
 */
export const INTRO_SLOW_KEY = "i3-intro-slow";
const SLOW_TARGET_MS = 5000;
/** Zwykła długość samego ekranu ładowania (bez wejścia hero), ms – z niej mnożnik do SLOW_TARGET_MS. */
const NOMINAL_MS: Record<IntroMode, number> = {
  mosaic: 2500,
  grid: 2600,
  ribbon: 2400,
  curtain: 2800,
  terminal: 2600,
  scan: 1400,
};
let slowFactor: number | null = null;

/** Mnożnik czasu intro: 1 normalnie, ok. 2–3,6 w zwolnieniu (zależnie od wariantu). Stały do końca wizyty. */
export function introSlow(): number {
  if (slowFactor !== null) return slowFactor;
  slowFactor = 1;
  try {
    const root = document.querySelector<HTMLElement>(".i3-root");
    if (root && sessionStorage.getItem(INTRO_SLOW_KEY) !== null) slowFactor = SLOW_TARGET_MS / NOMINAL_MS[introModeOf(root)];
  } catch {}
  return slowFactor;
}

let slowRunning = false;
/**
 * Zwalnia wszystkie animacje i przejścia CSS / Web Animations na stronie do końca intro i wejścia hero
 * (do ok. 1,8 s · mnożnik po data-intro-end).
 */
export function startSlowMotion(root: HTMLElement) {
  const f = introSlow();
  if (f === 1 || slowRunning) return;
  slowRunning = true;
  let endAt = 0;
  const tick = (now: number) => {
    for (const a of document.getAnimations()) if (a.playbackRate === 1) a.playbackRate = 1 / f;
    if (!endAt && root.dataset.introEnd !== undefined) endAt = now + 1800 * f;
    if (endAt && now > endAt) {
      slowRunning = false;
      return;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/** Blokada przewijania na czas ładowania; zwraca przywrócenie. */
export function lockScroll(): () => void {
  const html = document.documentElement;
  const prev = html.style.overflow;
  html.style.overflow = "hidden";
  return () => {
    html.style.overflow = prev;
  };
}

/** Użytkownik nie czeka na animację: klik, klawisz, kółko albo dotyk przyspieszają koniec. */
export function watchSkip() {
  const state = { skipped: false, dispose: () => {} };
  const onSkip = () => (state.skipped = true);
  const types = ["pointerdown", "keydown", "wheel", "touchstart"] as const;
  for (const type of types) window.addEventListener(type, onSkip, { passive: true });
  state.dispose = () => {
    for (const type of types) window.removeEventListener(type, onSkip);
  };
  return state;
}

/** Zasoby, na które czeka postęp: fonty i widoczne zdjęcie hero (ukryte warianty zdjęć nie blokują). */
export function watchResources(root: HTMLElement) {
  const state = { fonts: !document.fonts, images: false };
  document.fonts?.ready.then(() => (state.fonts = true));
  const pending = new Set(
    Array.from(root.querySelectorAll<HTMLImageElement>(".i3-image")).filter(
      (img) => img.getClientRects().length > 0 && !img.complete,
    ),
  );
  state.images = pending.size === 0;
  for (const img of pending) {
    const ok = () => {
      pending.delete(img);
      if (pending.size === 0) state.images = true;
    };
    img.addEventListener("load", ok, { once: true });
    img.addEventListener("error", ok, { once: true });
  }
  return state;
}

/**
 * Wstęga w czasie ładowania (warianty „Wstęga” i „Skan”): Ribbon.tsx startuje przed wejściem hero, czyta reveal
 * w każdej klatce (0 – niewidoczna, 1 – cała) i zgłasza ready po pierwszej narysowanej klatce. driven – ekran
 * ładowania steruje wstęgą (bez zwykłego rozjaśnienia płótna).
 */
export const ribbonIntro = { driven: false, reveal: 1, ready: false };

/** Warianty, w których wstęga rusza przed wejściem hero (afterIntro z early): siatka, wstęga, skan. */
export function ribbonStartsEarly(root: HTMLElement | null): boolean {
  if (!root || root.dataset.introSkip !== undefined) return false;
  const mode = introModeOf(root);
  return mode === "ribbon" || mode === "scan" || mode === "grid";
}

export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
export const easeOut = (t: number) => 1 - (1 - t) ** 3;
