export const CONTACT = {
  email: "kontakt@k3flow.pl",
  phoneDisplay: "518 094 521",
  phoneHref: "tel:+48518094521",
  emailHref: "mailto:kontakt@k3flow.pl",
} as const;

/** Usługi zgodne z BRIEF.md + szybka opcja dla niezdecydowanych. */
export const SERVICES = [
  "Strona internetowa",
  "Sklep internetowy",
  "System rezerwacji",
  "Asystent AI",
  "Automatyzacje",
  "Jeszcze nie wiem",
] as const;

export const CALLBACK_SLOTS = [
  "Rano (9:00–12:00)",
  "Południe (12:00–16:00)",
  "Po 16:00",
] as const;

/** Parametry logo w tle zapisane dla wersji 4 · Najlepsze – od 2026-12-21 nieużywane (wersja 4 jest bez logo). */
export const BEST_LIGHT_LOGO = {
  x: 82,
  y: 30,
  size: 620,
  rotate: 80,
  opacity: 8.5,
} as const;

export type KontaktVariantId = "1" | "2" | "3" | "4";
export type SubVariantId = "a" | "b" | "c";

export const KONTAKT_VARIANTS: {
  id: KontaktVariantId;
  short: string;
  name: string;
  note: string;
}[] = [
  {
    id: "1",
    short: "1 · Ciemny blok",
    name: "Ciemny split (Kreskod × K3Flow)",
    note: "Kontrastowa ciemna sekcja pod białą stronę główną — wybierz podwersję 1A, 1B lub 1C.",
  },
  {
    id: "2",
    short: "2 · Jasna siatka",
    name: "Jasna siatka redakcyjna (Rozen × K3Flow)",
    note: "Ten sam czysty układ i napisy — 3 warianty tła i animacji (2A, 2B, 2C).",
  },
  {
    id: "3",
    short: "3 · Szybki start",
    name: "Szybki start (max konwersja)",
    note: "Najkrótsza droga do kliknięcia Wyślij: przełącznik „Napisz krótko” (1 pole wymagane) lub „Oddzwońcie” (sam numer).",
  },
  {
    id: "4",
    short: "4 · Najlepsze",
    name: "4 · Najlepsze (układ 2A bez logo)",
    note: "Wybrana wersja docelowa: układ 2A na czystym tle (bez logo od 2026-12-21), przycisk główny z systemu (Skos).",
  },
];

export const DARK_SUB_VARIANTS: {
  id: SubVariantId;
  short: string;
  name: string;
  note: string;
}[] = [
  {
    id: "a",
    short: "1A · Bazowy",
    name: "1A · Otwarty split",
    note: "Otwarte ciemne tło, strojenie logo w tle, okrągłe chipy, 2 pola wymagane i biała pigułka CTA.",
  },
  {
    id: "b",
    short: "1B · Siatka",
    name: "1B · Architektoniczna siatka",
    note: "Cienkie podziały 1 px, numerowane kanciaste tagi (4 px) w monospace, tabela kontaktu i ostry przycisk CTA.",
  },
  {
    id: "c",
    short: "1C · Szybki",
    name: "1C · Ciemny szybki start",
    note: "Ciemny klimat + minimum tarcia: zakładki „Napisz krótko” (1 pole wymagane) i „Oddzwońcie” (sam numer).",
  },
];

export const LIGHT_SUB_VARIANTS: {
  id: SubVariantId;
  short: string;
  name: string;
  note: string;
}[] = [
  {
    id: "a",
    short: "2A · Logo w tle",
    name: "2A · Geometryczny znak K3Flow w tle",
    note: "Ten sam układ — w tle subtelny znak K3Flow reagujący lekko na kursor (+ zwijany przycisk do strojenia X/Y/obrotu).",
  },
  {
    id: "b",
    short: "2B · Impulsy siatki",
    name: "2B · Architektoniczne impulsy na liniach",
    note: "Ten sam układ — po liniach siatki płyną subtelne niebieskie impulsy, a przy wpisywaniu wypełnia się linia gotowości.",
  },
  {
    id: "c",
    short: "2C · Linie Flow",
    name: "2C · Kinetyczne linie przepływu (canvas)",
    note: "Ten sam układ — lekkie błękitne fale nawiązujące do wstęgi z hero, delikatnie uginające się pod kursorem.",
  },
];
