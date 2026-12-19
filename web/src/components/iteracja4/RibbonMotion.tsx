"use client";

import { useCallback, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

/**
 * Warianty ruchu wstęgi (2026-12-17): klient uznał obecny ruch za zbyt intensywny – trzy spokojniejsze do porównania.
 * speed – tempo fali i odbić na tkaninie (1 = obecne); amp – wysokość fali (1 = obecna; spoczynkowe położenie wstęgi
 * zostaje, mniejsze są tylko wychylenia, także po najechaniu i kliknięciu); length – ile fali mieści się na
 * szerokości (8,2 = obecnie; mniej = dłuższa, łagodniejsza fala).
 * Jak przy przycisku (HeroCta.tsx): pasek tylko w podglądzie /hero, wybór w ?ruch= i w localStorage – „/” pokazuje
 * ruch wybrany na /hero (bez wyboru – „Spokojny”).
 */
export const RIBBON_MOTIONS = [
  { id: "base", num: "0", name: "Obecny", speed: 1, amp: 1, length: 8.2 },
  { id: "calm", num: "1", name: "Spokojny", speed: 0.6, amp: 0.7, length: 8.2 },
  { id: "swell", num: "2", name: "Łagodna fala", speed: 0.42, amp: 0.5, length: 6 },
  { id: "breath", num: "3", name: "Oddech", speed: 0.28, amp: 0.35, length: 4.8 },
] as const;

export type RibbonMotionId = (typeof RIBBON_MOTIONS)[number]["id"];
export type MotionParams = { speed: number; amp: number; length: number };

const CHANGE_EVENT = "i4-ribbon-motion-change";
const DEFAULT: RibbonMotionId = "calm"; // 2026-12-19, wybór klienta: „Spokojny”
const STORAGE_KEY = "k3flow-hero-wstega";

export function motionParams(id: RibbonMotionId): MotionParams {
  const { speed, amp, length } = RIBBON_MOTIONS.find((m) => m.id === id)!;
  return { speed, amp, length };
}

function isMotion(v: string | null): v is RibbonMotionId {
  return RIBBON_MOTIONS.some((m) => m.id === v);
}

function readMotion(): RibbonMotionId {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get("ruch");
    if (isMotion(fromUrl)) return fromUrl;
    const stored = localStorage.getItem(STORAGE_KEY);
    if (isMotion(stored)) return stored;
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

export function useRibbonMotion() {
  return useSyncExternalStore(subscribe, readMotion, () => DEFAULT);
}

const noSubscribe = () => () => {};
const findBarHost = () => document.querySelector<HTMLElement>(".i4-root[data-hero-bars]");

/** Pasek do przełączania ruchu wstęgi – stoi nad paskiem przycisku. */
export function RibbonMotionBar() {
  const motion = useRibbonMotion();
  const barHost = useSyncExternalStore(noSubscribe, findBarHost, () => null);

  const choose = useCallback((next: RibbonMotionId) => {
    try {
      localStorage.setItem(STORAGE_KEY, next);
      const url = new URL(window.location.href);
      url.searchParams.set("ruch", next);
      window.history.replaceState(window.history.state, "", url);
    } catch {}
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  if (!barHost) return null;
  return createPortal(
    <div className="i4-introBar i4-motionBar" role="group" aria-label="Ruch wstęgi">
      <span className="i4-introBarLabel">Ruch wstęgi</span>
      {RIBBON_MOTIONS.map((m) => (
        <button key={m.id} type="button" className="i4-introBarBtn" aria-pressed={motion === m.id} onClick={() => choose(m.id)}>
          <span className="i4-introBarNum">{m.num}</span>
          {m.name}
        </button>
      ))}
    </div>,
    barHost,
  );
}
