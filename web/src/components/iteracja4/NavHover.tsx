"use client";

import { useCallback, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

/**
 * Warianty reakcji linków w nagłówku (2026-12-20):
 * - „Kreska” – obecny: kreska pod napisem rozchodzi się od środka, aktywny link ma niebieską kreskę;
 * - „Niebieski napis” – bez kreski: na hover napis robi się niebieski (akcent), aktywny link zostaje niebieski.
 * Jak przy ruchu wstęgi (RibbonMotion.tsx): pasek tylko w podglądzie /hero, wybór w ?menu= i w localStorage – „/”
 * pokazuje wariant wybrany na /hero (bez wyboru – „Kreska”). Style: iteracja4.css, `.i4-nav[data-hover]`.
 */
export const NAV_HOVERS = [
  { id: "line", num: "1", name: "Kreska" },
  { id: "color", num: "2", name: "Niebieski napis" },
] as const;

export type NavHoverId = (typeof NAV_HOVERS)[number]["id"];

const CHANGE_EVENT = "i4-nav-hover-change";
const DEFAULT: NavHoverId = "line";
const STORAGE_KEY = "k3flow-menu-hover";

function isNavHover(v: string | null): v is NavHoverId {
  return NAV_HOVERS.some((h) => h.id === v);
}

function readNavHover(): NavHoverId {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get("menu");
    if (isNavHover(fromUrl)) return fromUrl;
    const stored = localStorage.getItem(STORAGE_KEY);
    if (isNavHover(stored)) return stored;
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

export function useNavHover() {
  return useSyncExternalStore(subscribe, readNavHover, () => DEFAULT);
}

const noSubscribe = () => () => {};
const findBarHost = () => document.querySelector<HTMLElement>(".i4-root[data-hero-bars]");

/** Pasek do przełączania reakcji linków w nagłówku – stoi nad paskiem ruchu wstęgi. */
export function NavHoverBar() {
  const hover = useNavHover();
  const barHost = useSyncExternalStore(noSubscribe, findBarHost, () => null);

  const choose = useCallback((next: NavHoverId) => {
    try {
      localStorage.setItem(STORAGE_KEY, next);
      const url = new URL(window.location.href);
      url.searchParams.set("menu", next);
      window.history.replaceState(window.history.state, "", url);
    } catch {}
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  if (!barHost) return null;
  return createPortal(
    <div className="i4-introBar i4-navHoverBar" role="group" aria-label="Linki w nagłówku">
      <span className="i4-introBarLabel">Linki menu</span>
      {NAV_HOVERS.map((h) => (
        <button key={h.id} type="button" className="i4-introBarBtn" aria-pressed={hover === h.id} onClick={() => choose(h.id)}>
          <span className="i4-introBarNum">{h.num}</span>
          {h.name}
        </button>
      ))}
    </div>,
    barHost,
  );
}
