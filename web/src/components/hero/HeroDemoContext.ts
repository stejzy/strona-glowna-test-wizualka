"use client";

import { createContext } from "react";

/**
 * Ustawienia podglądu hero wspólne dla wszystkich wariantów tła (czarny tytuł zamiast pomarańczowego – wariant 5 kategorii K3Flow).
 */
export const HeroDemoContext = createContext<{
  inkTitle?: boolean;
  /** Indeks w CARD_VARIANTS – sposób pokazania kart realizacji w K3Flow 9. */
  cards?: number;
  /** Indeks w ACCENTS (kategoria „Kolor”) – czym zastąpić pomarańcz. Tu czytają go warstwice chmurkowe (kolory SVG). */
  accent?: number;
}>({
  inkTitle: false,
  cards: 0,
  accent: 0,
});
