"use client";

import { useCallback, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

/**
 * Warianty menu mobilnego (do 900 px, 2026-12-21) – każdy ma własny wygląd i własny ruch, treść jest ta sama
 * (MobileMenu.tsx, style: mobile-menu.css):
 * - „Rozwijane” – biała kartka rozwija się spod nagłówka;
 * - „Pełny ekran” – kurtyna z góry, duże, numerowane linki odsłaniają się linia po linii jak hasło w hero;
 * - „Z boku” – panel wjeżdża z prawej, linki dojeżdżają po kolei;
 * - „Arkusz z dołu” – wysuwa się od dołu, blisko kciuka, można go też ściągnąć palcem;
 * - „Karta z kafelkami” – mała karta wyrasta spod przycisku Menu.
 * Jak przy logo (LogoVariant.tsx): pasek tylko w podglądzie /hero, wybór w ?panel= i w localStorage – „/” pokazuje
 * wariant wybrany na /hero. (?menu= jest zajęte przez reakcję linków, NavHover.tsx).
 */
export const MENU_PANELS = [
  { id: "drop", num: "1", name: "Rozwijane" },
  { id: "full", num: "2", name: "Pełny ekran" },
  { id: "side", num: "3", name: "Z boku" },
  { id: "sheet", num: "4", name: "Arkusz z dołu" },
  { id: "card", num: "5", name: "Karta z kafelkami" },
] as const;

export type MenuPanelId = (typeof MENU_PANELS)[number]["id"];

const CHANGE_EVENT = "i4-menu-panel-change";
const DEFAULT: MenuPanelId = "full"; // wybrany 2026-12-21
const STORAGE_KEY = "k3flow-menu-panel";

function isPanel(v: string | null): v is MenuPanelId {
  return MENU_PANELS.some((p) => p.id === v);
}

function readPanel(): MenuPanelId {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get("panel");
    if (isPanel(fromUrl)) return fromUrl;
    const stored = localStorage.getItem(STORAGE_KEY);
    if (isPanel(stored)) return stored;
  } catch {}
  return DEFAULT;
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("popstate", onChange);
  };
}

export function useMenuPanel() {
  return useSyncExternalStore(subscribe, readPanel, () => DEFAULT);
}

const noSubscribe = () => () => {};
const findBarHost = () => document.querySelector<HTMLElement>(".i4-root[data-hero-bars]");

/**
 * Pasek do przełączania menu – nad paskiem logo. `onPick` od razu otwiera wybrane menu (do 900 px); na czas otwarcia
 * wszystkie paski znikają (globals.css, html[data-i4-menu]), żeby nie zasłaniać menu, i wracają po zamknięciu.
 */
export function MenuPanelBar({ onPick }: { onPick: () => void }) {
  const panel = useMenuPanel();
  const barHost = useSyncExternalStore(noSubscribe, findBarHost, () => null);

  const choose = useCallback((next: MenuPanelId) => {
    try {
      localStorage.setItem(STORAGE_KEY, next);
      const url = new URL(window.location.href);
      url.searchParams.set("panel", next);
      window.history.replaceState(window.history.state, "", url);
    } catch {}
    window.dispatchEvent(new Event(CHANGE_EVENT));
    onPick();
  }, [onPick]);

  if (!barHost) return null;
  return createPortal(
    <div className="i4-introBar i4-panelBar" role="group" aria-label="Wariant menu mobilnego (do 900 px)">
      <span className="i4-introBarLabel">Menu do 900 px</span>
      {MENU_PANELS.map((p) => (
        <button key={p.id} type="button" className="i4-introBarBtn" aria-label={p.name} aria-pressed={panel === p.id} onClick={() => choose(p.id)}>
          <span className="i4-introBarNum">{p.num}</span>
          <span className="i4-panelBarName">{p.name}</span>
        </button>
      ))}
    </div>,
    barHost,
  );
}
