import type { ComponentType } from "react";
import type { DemoVariant } from "@/components/demo/DemoBar";
import { TopoCloudBackdrop } from "../backdrops/TopoBackdrop";
import { CardShowcase } from "./cards";
import { StreamsBackdrop } from "./streams";

/**
 * Kategoria „K3Flow”: odmiany klasycznego hero (kolor tytułu, własne tło, układ do lewej, talia kart).
 * „0” = brak nadpisania – działa klasyczne hero z tłem z kategorii „Tło”.
 * Identyfikatory 1–4 są wolne (usunięte warianty) – pozostałe zachowują numery, żeby zapisany wybór się nie przesunął.
 */
export type K3Variant = DemoVariant & {
  /** Klasyczne hero z tłem z kategorii „Tło”, ale z czarnym tytułem. */
  inkTitle?: boolean;
  /** Klasyczne hero (tytuł, plakietki, opis), ale z tym tłem zamiast wybranego w kategorii „Tło”. */
  Backdrop?: ComponentType;
  /** Układ klasycznego hero przy wariantach z własnym tłem (domyślnie wyśrodkowany). */
  layout?: "center" | "left";
  /** Jasny podkład pod opisem (potrzebny na ruchliwym tle, np. liniach). Domyślnie włączony; na spokojnym tle wyłączamy. */
  textBackdrop?: boolean;
  /** Układ do lewej: element w polu po prawej (zamiast placeholdera). */
  Aside?: ComponentType;
};

/** Czy wariant ma własne tło – wtedy wybór w kategorii „Tło” przełącza z powrotem na 0. */
export const k3Overrides = (v: K3Variant) => Boolean(v.Backdrop);

export const K3_VARIANTS: K3Variant[] = [
  {
    id: "0",
    name: "Klasyczne hero",
    note: "Bez nadpisania – klasyczne hero (tytuł z plakietkami, opis z rotującym słowem, przyciski) na tle wybranym w kategorii „Tło”.",
  },
  {
    id: "5",
    name: "Klasyczne, czarny tytuł",
    note: "Identyczne jak 0 (tło z kategorii „Tło”), tylko tytuł w kolorze czarnym zamiast pomarańczowego.",
    inkTitle: true,
  },
  {
    id: "6",
    name: "Klasyczne + Strumień",
    note: "Klasyczne hero (nagłówek-pigułka, wielki tytuł z plakietkami, opis i przyciski), a za tytułem blade linie Strumienia – zbiegają się w trzy pasma, środkiem płynie pomarańczowy impuls.",
    Backdrop: StreamsBackdrop,
  },
  {
    id: "7",
    name: "Klasyczne + Strumień, do lewej",
    note: "Jak 6, ale tytuł bez plakietek i razem z opisem przy lewym marginesie strony (bez wyśrodkowanego kontenera), bez linku „Zobacz projekty”; przycisk konsultacji tuż po prawej od opisu. Reszta dolnego pasa zostaje wolna na kolejny element (na razie przerywany placeholder, widoczny od 1200 px szerokości).",
    Backdrop: StreamsBackdrop,
    layout: "left",
  },
  {
    id: "8",
    name: "Do lewej + warstwice chmurkowe",
    note: "Układ z 7 (tytuł w trzech liniach wyśrodkowany nad opisem z przyciskiem, wolne miejsce po prawej), ale zamiast linii Strumienia w tle warstwice chmurkowe z tła O – obłe, pomarańczowo-kremowe warstwy w lewym górnym i prawym dolnym rogu.",
    Backdrop: TopoCloudBackdrop,
    layout: "left",
    textBackdrop: false,
  },
  {
    id: "9",
    name: "Do lewej + chmurki + talia kart",
    note: "Jak 8, ale wolne pole po prawej wypełniają karty z realizacjami (zdjęcie + cienka teczka z nazwą usługi). Sposób pokazania kart wybierasz w kategorii „Karty (9)”: talia (6) albo kolaż (9), obie ze szklaną teczką. Zdjęcia są poglądowe. Karty widoczne od 1200 px szerokości.",
    Backdrop: TopoCloudBackdrop,
    layout: "left",
    textBackdrop: false,
    Aside: CardShowcase,
  },
  {
    id: "10",
    name: "Jak 9, czarny tytuł",
    note: "Identyczne jak 9 (pomarańczowe warstwice chmurkowe, karty, pomarańczowe logo i akcenty), tylko tytuł czarny.",
    Backdrop: TopoCloudBackdrop,
    layout: "left",
    textBackdrop: false,
    Aside: CardShowcase,
    inkTitle: true,
  },
];
