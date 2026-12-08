import type { ReactNode } from "react";
import type { ProcessStep } from "../steps";

export type Kind = "desktop" | "mobile";

/** Charakter animacji pojawiania się etapu – obsługiwany w animate.ts. */
export type RevealStyle = "pin" | "stamp" | "trail" | "neon";

/**
 * Wariant wizualny sekcji. Układ (gdzie co stoi) jest wspólny,
 * wariant decyduje o wyglądzie i charakterze animacji.
 *
 * Konwencja atrybutów data-* (czyta je silnik animacji):
 * - Track: jeden `data-base` (geometria) i co najmniej jeden `data-trail` (wypełniany obrys).
 * - Mark: rysowany względem punktu na ścieżce (0,0). Animowane: data-pin | data-mark | data-flagpole + data-flagcloth | data-ring, oraz data-ripple.
 * - Label: data-eyebrow, data-title (w opakowaniu z overflow-hidden), data-bubble (+ data-tilt).
 * - Finish: rysowany względem końca ścieżki (0,0). Animowane: data-pole, data-cloth, data-stamp, data-lid, data-coin,
 *   data-sparkle, data-glow, data-trophy, data-confetti, data-burst.
 * Elementy animowane nie mogą mieć transformacji z CSS (GSAP je nadpisuje) – pozycjonujemy je left/top.
 */
export type Variant = {
  id: string;
  name: string;
  /** Jedno zdanie: czym ten wariant różni się od innych. */
  note: string;
  reveal: RevealStyle;
  sectionClass: string;
  headingClass: string;
  introClass: string;
  Track: (p: { d: string; w: number; h: number; kind: Kind; uid: string }) => ReactNode;
  headClass: string;
  /** Ile miejsca (px) nad punktem zajmuje znacznik – na desktopie opis stoi nad nim. */
  markAbove: number;
  Mark: (p: { kind: Kind; index: number }) => ReactNode;
  Label: (p: { step: ProcessStep; index: number; kind: Kind }) => ReactNode;
  Finish: (p: { kind: Kind }) => ReactNode;
  FinishLabel: (p: { kind: Kind }) => ReactNode;
  /** Odstęp opisu mety od końca ścieżki na desktopie (px w prawo). */
  finishGap: number;
  /** Miejsce pod tekstem mety na mobile, na grafikę mety (px). */
  mobileFinishSpace: number;
};
