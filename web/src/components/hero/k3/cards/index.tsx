"use client";

import { useContext, type ComponentType } from "react";
import type { DemoVariant } from "@/components/demo/DemoBar";
import { HeroDemoContext } from "../../HeroDemoContext";
import { CardCollage } from "./Collage";
import { CardDeck } from "./Deck";

const GLASS =
  " Teczka ze szkła: rozmyte i rozjaśnione zdjęcie (ma jego kolory), czarna nazwa usługi i czarna pigułka „Zobacz szczegóły” – po najechaniu zostaje sama strzałka.";

/** Sposoby pokazania kart realizacji w polu po prawej (K3Flow 9) – kategoria „Karty (9)” w podglądzie. */
export const CARD_VARIANTS: (DemoVariant & { Showcase: ComponentType })[] = [
  {
    id: "6",
    name: "Talia – szkło",
    note: "Karty wsuwają się z prawego górnego rogu i układają schodkami, lekko obrócone w 3D." + GLASS,
    Showcase: CardDeck,
  },
  {
    id: "9",
    name: "Kolaż – szkło",
    note: "Karty różnej wielkości rozrzucone jak na moodboardzie, lekko przekrzywione; każda powoli unosi się i opada, pod kursorem wychodzi na wierzch." + GLASS,
    Showcase: CardCollage,
  },
];

/** Pokaz kart wybrany w podglądzie (domyślnie talia). */
export function CardShowcase() {
  const { cards = 0 } = useContext(HeroDemoContext);
  const { Showcase } = CARD_VARIANTS[cards] ?? CARD_VARIANTS[0];
  return <Showcase key={cards} />;
}
