"use client";

import { useEffect, useRef } from "react";
import {
  ACCENT_MODES,
  BG_VARIANTS,
  CROSSES_MODES,
  FONT_MODES,
  GLOBE_TONES,
  RIBBON_TONES,
  NAV_TEXTS,
  NAV_PLACEMENTS,
  PHOTO_MODES,
  RULE_WIDTHS,
  TILES_MODES,
  setAccentMode,
  setBgVariant,
  setCrossesMode,
  setFontMode,
  setGlobeTone,
  setRibbonTone,
  setNavText,
  setNavPlacement,
  setPhotoMode,
  setRuleWidth,
  setTilesMode,
  useAccentMode,
  useBgVariant,
  useCrossesMode,
  useFontMode,
  useGlobeTone,
  useRibbonTone,
  useNavText,
  useNavPlacement,
  useOrbitAllowed,
  usePhotoMode,
  useRuleWidth,
  useTilesMode,
  MARK_MODES,
  ROWS_MODES,
  setMarkMode,
  setRowsMode,
  useMarkMode,
  useRowsMode,
  HEADLINE_MODES,
  setHeadline,
  useHeadline,
  INTRO_MODES,
  setIntroMode,
  useIntroMode,
  GLASS_MODES,
  setGlassMode,
  useGlassMode,
  GLASS_ALPHA_RANGE,
  GLASS_BLUR_RANGE,
  setGlassAlpha,
  setGlassBlur,
  useGlassAlpha,
  useGlassBlur,
  CONTACT_MODES,
  setContactMode,
  useContactMode,
  LOGO_FONT_MODES,
  setLogoFontMode,
  useLogoFontMode,
} from "./bgVariant";
import { BAR_HIDDEN_KEY } from "./config";
import { INTRO_SEEN_KEY, INTRO_SLOW_KEY } from "./introShared";

const BAR_TOGGLE_KEY = "h";

/**
 * Pasek prototypu: kolor akcentu (data-accent), wariant tła hero (trafia na .i3-root jako data-bg, style w hero.css), zdjęcie (kula ziemska,
 * nowe albo poprzednie – data-photo-mode), plakietki wokół postaci lub kuli (ze zdjęcia albo krążące – OrbitTiles)
 * oraz linie siatki: grubość (data-rule) i kolory krzyżyków na przecięciach (data-crosses); położenie menu nagłówka (data-nav) i sposób pojawiania się napisu menu przy hover (data-nav-text).
 */
export function BgVariantBar() {
  const ref = useRef<HTMLDivElement>(null);
  const variant = useBgVariant();
  const tiles = useTilesMode();
  const photo = usePhotoMode();
  const orbitAllowed = useOrbitAllowed();
  const accent = useAccentMode();
  const globeTone = useGlobeTone();
  const ribbonTone = useRibbonTone();
  const rule = useRuleWidth();
  const crosses = useCrossesMode();
  const nav = useNavPlacement();
  const navText = useNavText();
  const font = useFontMode();
  const logoFont = useLogoFontMode();
  const mark = useMarkMode();
  const rows = useRowsMode();
  const headline = useHeadline();
  const intro = useIntroMode();
  const glass = useGlassMode();
  const glassAlpha = useGlassAlpha();
  const glassBlur = useGlassBlur();
  const contact = useContactMode();

  useEffect(() => {
    const root = ref.current?.closest<HTMLElement>(".i3-root");
    if (!root) return;
    root.dataset.bg = variant;
    root.dataset.photoMode = photo;
    root.dataset.accent = accent;
    root.dataset.rule = rule;
    root.dataset.crosses = crosses;
    root.dataset.nav = nav;
    root.dataset.navText = navText;
    root.dataset.font = font;
    root.dataset.logoFont = logoFont;
    root.dataset.mark = mark;
    root.dataset.rows = rows;
    root.dataset.headline = headline;
    root.dataset.glass = glass;
    root.dataset.contact = contact;
  }, [variant, photo, accent, rule, crosses, nav, navText, font, logoFont, mark, rows, headline, glass, contact]);

  // Suwaki szkła – wprost w zmienne CSS na .i3-root (styl inline wygrywa z wartościami z hero.css).
  useEffect(() => {
    const root = ref.current?.closest<HTMLElement>(".i3-root");
    if (!root) return;
    root.style.setProperty("--ribbon-glass", String(glassAlpha));
    root.style.setProperty("--glass-blur", `${glassBlur}px`);
  }, [glassAlpha, glassBlur]);

  // Klawisz H chowa i pokazuje cały pasek (np. do zrzutów ekranu i prezentacji); wybór zostaje w localStorage,
  // a skrypt przed pierwszym malowaniem (config.ts) ukrywa pasek od razu po przeładowaniu.
  useEffect(() => {
    const root = ref.current?.closest<HTMLElement>(".i3-root");
    if (!root) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== BAR_TOGGLE_KEY || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target;
      if (t instanceof Element && t.closest("input, textarea, select, [contenteditable]")) return;
      const hidden = root.dataset.barHidden === undefined;
      if (hidden) root.dataset.barHidden = "";
      else delete root.dataset.barHidden;
      try {
        if (hidden) localStorage.setItem(BAR_HIDDEN_KEY, "1");
        else localStorage.removeItem(BAR_HIDDEN_KEY);
      } catch {}
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div ref={ref} className="i3-bgBar">
      {/* Grupy z jedną opcją (dziś akcent, zdjęcie, plakietki, krzyżyki, menu, napis w menu i linie) nie mają czego
          przełączać – pasek ich nie pokazuje. „Kula” dotyczy tylko globu, więc znika razem z nim. */}
      {ACCENT_MODES.length > 1 && (
        <div className="i3-bgBarGroup" role="group" aria-label="Akcent">
          <span className="i3-bgBarTitle">Akcent</span>
          {ACCENT_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              className="i3-bgBarBtn"
              aria-pressed={accent === m.id}
              onClick={() => setAccentMode(m.id)}
            >
              {m.label}
            </button>
          ))}
        </div>
      )}
      {BG_VARIANTS.length > 1 && (
        <div className="i3-bgBarGroup" role="group" aria-label="Wariant tła">
          <span className="i3-bgBarTitle">Tło</span>
          {BG_VARIANTS.map((v) => (
            <button
              key={v.id}
              type="button"
              className="i3-bgBarBtn"
              aria-pressed={variant === v.id}
              onClick={() => setBgVariant(v.id)}
            >
              {v.id} · {v.label}
            </button>
          ))}
        </div>
      )}
      <div className="i3-bgBarGroup" role="group" aria-label="Czcionka">
        <span className="i3-bgBarTitle">Czcionka</span>
        {FONT_MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            className="i3-bgBarBtn"
            aria-pressed={font === m.id}
            onClick={() => setFontMode(m.id)}
          >
            {m.label}
          </button>
        ))}
      </div>
      <div className="i3-bgBarGroup" role="group" aria-label="Logo">
        <span className="i3-bgBarTitle">Logo</span>
        {LOGO_FONT_MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            className="i3-bgBarBtn"
            aria-pressed={logoFont === m.id}
            onClick={() => setLogoFontMode(m.id)}
          >
            {m.label}
          </button>
        ))}
      </div>
      {PHOTO_MODES.length > 1 && (
        <div className="i3-bgBarGroup" role="group" aria-label="Zdjęcie">
          <span className="i3-bgBarTitle">Zdjęcie</span>
          {PHOTO_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              className="i3-bgBarBtn"
              aria-pressed={photo === m.id}
              onClick={() => setPhotoMode(m.id)}
            >
              {m.label}
            </button>
          ))}
        </div>
      )}
      {PHOTO_MODES.some((m) => m.id === "globe") && (
        <div className="i3-bgBarGroup" role="group" aria-label="Kula">
          <span className="i3-bgBarTitle">Kula</span>
          {GLOBE_TONES.map((m) => (
            <button
              key={m.id}
              type="button"
              className="i3-bgBarBtn"
              aria-pressed={globeTone === m.id}
              // Tylko przy kuli ziemskiej (Zdjęcie: „Glob”); razem z kulą ciemnieją krążące plakietki.
              disabled={photo !== "globe"}
              onClick={() => setGlobeTone(m.id)}
            >
              {m.label}
            </button>
          ))}
        </div>
      )}
      <div className="i3-bgBarGroup" role="group" aria-label="Wstęga">
        <span className="i3-bgBarTitle">Wstęga</span>
        {RIBBON_TONES.map((m) => (
          <button
            key={m.id}
            type="button"
            className="i3-bgBarBtn"
            aria-pressed={ribbonTone === m.id}
            // Tylko przy wstędze (Zdjęcie: „Wstęga”).
            disabled={photo !== "ribbon"}
            onClick={() => setRibbonTone(m.id)}
          >
            {m.label}
          </button>
        ))}
      </div>
      {TILES_MODES.length > 1 && (
        <div className="i3-bgBarGroup" role="group" aria-label="Plakietki">
          <span className="i3-bgBarTitle">Plakietki</span>
          {TILES_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              className="i3-bgBarBtn"
              aria-pressed={tiles === m.id}
              // Krążące plakietki tylko przy obecnym zdjęciu, tłach 2–4 i na komputerze (useOrbitAllowed).
              disabled={m.id !== "photo" && !orbitAllowed}
              onClick={() => setTilesMode(m.id)}
            >
              {m.label}
            </button>
          ))}
        </div>
      )}
      {NAV_PLACEMENTS.length > 1 && (
        <div className="i3-bgBarGroup" role="group" aria-label="Menu w nagłówku">
          <span className="i3-bgBarTitle">Menu</span>
          {NAV_PLACEMENTS.map((m) => (
            <button
              key={m.id}
              type="button"
              className="i3-bgBarBtn"
              aria-pressed={nav === m.id}
              onClick={() => setNavPlacement(m.id)}
            >
              {m.label}
            </button>
          ))}
        </div>
      )}
      {NAV_TEXTS.length > 1 && (
        <div className="i3-bgBarGroup" role="group" aria-label="Pojawianie się napisu w menu">
          <span className="i3-bgBarTitle">Napis w menu</span>
          {NAV_TEXTS.map((m) => (
            <button
              key={m.id}
              type="button"
              className="i3-bgBarBtn"
              aria-pressed={navText === m.id}
              onClick={() => setNavText(m.id)}
            >
              {m.label}
            </button>
          ))}
        </div>
      )}
      {RULE_WIDTHS.length > 1 && (
        <div className="i3-bgBarGroup" role="group" aria-label="Linie siatki">
          <span className="i3-bgBarTitle">Linie</span>
          {RULE_WIDTHS.map((m) => (
            <button
              key={m.id}
              type="button"
              className="i3-bgBarBtn"
              aria-pressed={rule === m.id}
              onClick={() => setRuleWidth(m.id)}
            >
              {m.label}
            </button>
          ))}
        </div>
      )}
      <div className="i3-bgBarGroup" role="group" aria-label="Szkło nagłówka i pasów bocznych">
        <span className="i3-bgBarTitle">Szkło</span>
        {GLASS_MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            className="i3-bgBarBtn"
            aria-pressed={glass === m.id}
            // Szkło dotyczy wstęgi – przy innym zdjęciu nagłówek jest pełny.
            disabled={photo !== "ribbon"}
            onClick={() => setGlassMode(m.id)}
          >
            {m.label}
          </button>
        ))}
        <label className="i3-bgBarRange">
          Przezroczystość
          <input
            type="range"
            min={GLASS_ALPHA_RANGE.min}
            max={GLASS_ALPHA_RANGE.max}
            step={GLASS_ALPHA_RANGE.step}
            value={glassAlpha}
            disabled={photo !== "ribbon"}
            onChange={(e) => setGlassAlpha(Number(e.currentTarget.value))}
          />
          <output>{Math.round(glassAlpha * 100)}%</output>
        </label>
        <label className="i3-bgBarRange">
          Rozmycie
          <input
            type="range"
            min={GLASS_BLUR_RANGE.min}
            max={GLASS_BLUR_RANGE.max}
            step={GLASS_BLUR_RANGE.step}
            value={glassBlur}
            // Rozmycie działa tylko w wariancie „Rozmyte”.
            disabled={photo !== "ribbon" || glass !== "blur"}
            onChange={(e) => setGlassBlur(Number(e.currentTarget.value))}
          />
          <output>{glassBlur} px</output>
        </label>
        <button
          type="button"
          className="i3-bgBarBtn"
          title="Przywróć domyślną przezroczystość i rozmycie"
          onClick={() => {
            setGlassAlpha(null);
            setGlassBlur(null);
          }}
        >
          ↺
        </button>
      </div>
      <div className="i3-bgBarGroup" role="group" aria-label="Przycisk Kontakt">
        <span className="i3-bgBarTitle">Kontakt</span>
        {CONTACT_MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            className="i3-bgBarBtn"
            aria-pressed={contact === m.id}
            onClick={() => setContactMode(m.id)}
          >
            {m.label}
          </button>
        ))}
      </div>
      <div className="i3-bgBarGroup" role="group" aria-label="Treść nagłówka">
        <span className="i3-bgBarTitle">Nagłówek</span>
        {HEADLINE_MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            className="i3-bgBarBtn"
            aria-pressed={headline === m.id}
            onClick={() => setHeadline(m.id)}
          >
            {m.label}
          </button>
        ))}
      </div>
      <div className="i3-bgBarGroup" role="group" aria-label="Podświetlenie tytułu">
        <span className="i3-bgBarTitle">Podświetlenie</span>
        {MARK_MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            className="i3-bgBarBtn"
            aria-pressed={mark === m.id}
            onClick={() => setMarkMode(m.id)}
          >
            {m.label}
          </button>
        ))}
      </div>
      <div className="i3-bgBarGroup" role="group" aria-label="Linie pod tytułem i opisem">
        <span className="i3-bgBarTitle">Podział</span>
        {ROWS_MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            className="i3-bgBarBtn"
            aria-pressed={rows === m.id}
            onClick={() => setRowsMode(m.id)}
          >
            {m.label}
          </button>
        ))}
      </div>
      {CROSSES_MODES.length > 1 && (
        <div className="i3-bgBarGroup" role="group" aria-label="Krzyżyki na przecięciach">
          <span className="i3-bgBarTitle">Krzyżyki</span>
          {CROSSES_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              className="i3-bgBarBtn"
              aria-pressed={crosses === m.id}
              onClick={() => setCrossesMode(m.id)}
            >
              {m.label}
            </button>
          ))}
        </div>
      )}
      <div className="i3-bgBarGroup" role="group" aria-label="Ekran ładowania">
        <span className="i3-bgBarTitle">Intro</span>
        {/* Wybór wariantu tylko, gdy jest z czego wybierać (dziś sama „Siatka”). */}
        {INTRO_MODES.length > 1 && INTRO_MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            className="i3-bgBarBtn"
            aria-pressed={intro === m.id}
            // Wariant intro widać tylko przy wejściu na stronę – wybór od razu je odtwarza.
            onClick={() => {
              setIntroMode(m.id);
              replayIntro();
            }}
          >
            {m.label}
          </button>
        ))}
        <button type="button" className="i3-bgBarBtn" onClick={() => replayIntro()}>
          Ponów intro
        </button>
        {/* Zwolnione tempo: samo intro ok. 5 s, wejście hero zwolnione tak samo (introShared.ts). */}
        <button type="button" className="i3-bgBarBtn" onClick={() => replayIntro(true)}>
          Intro 5 s
        </button>
      </div>
    </div>
  );
}

/**
 * Ekran ładowania pokazuje się raz na sesję (IntroLoader) – kasujemy znacznik i przeładowujemy stronę od góry.
 * slow – jednorazowo w zwolnionym tempie (ok. 5 s).
 */
function replayIntro(slow = false) {
  try {
    sessionStorage.removeItem(INTRO_SEEN_KEY);
    if (slow) sessionStorage.setItem(INTRO_SLOW_KEY, "1");
    else sessionStorage.removeItem(INTRO_SLOW_KEY);
  } catch {}
  window.scrollTo(0, 0);
  window.location.reload();
}
