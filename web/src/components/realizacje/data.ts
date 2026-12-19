/**
 * Sekcja „Realizacje” (iteracja 4, 2026-12-19). Lista realizacji – nowa realizacja to nowy wpis tutaj, warianty
 * same dołożą jej kartę. Wszystkie treści i liczby są PRZYKŁADOWE (do podmiany na prawdziwe projekty i wyniki).
 * `color`/`ink` – kolor realizacji z palety strony (te same co usługi w uslugi/data.ts), `kind` – jaki ekran
 * rysuje makieta (Devices.tsx): strona, sklep albo aplikacja. `shot` – podpis zastępnika: jaki zrzut ma się
 * tu znaleźć.
 */
export type Kind = "site" | "shop" | "app";

export type Project = {
  id: string;
  client: string;
  /** Rodzaj usługi – nazwa jak w sekcji „Usługi”. */
  service: "Strona internetowa" | "Sklep internetowy" | "Aplikacja internetowa";
  kind: Kind;
  /** Jedno zdanie: co zrobiliśmy i po co. */
  lead: string;
  /** Wynik – liczba i podpis. */
  result: { value: string; label: string };
  year: string;
  color: string;
  ink: string;
  shot: string;
};

export const PROJECTS: Project[] = [
  {
    id: "fizjo",
    client: "Gabinet fizjoterapii",
    service: "Strona internetowa",
    kind: "site",
    lead: "Nowa strona z rezerwacją wizyty w trzech kliknięciach – pacjent nie musi już dzwonić w godzinach pracy.",
    result: { value: "+40%", label: "zapytań w pierwszym kwartale" },
    year: "2026",
    color: "#0a6aff",
    ink: "#ffffff",
    shot: "strona główna gabinetu na laptopie i telefonie",
  },
  {
    id: "kawa",
    client: "Palarnia kawy",
    service: "Sklep internetowy",
    kind: "shop",
    lead: "Sklep z subskrypcją kawy, płatnościami online i paczkomatami. Nowe ziarno dodają sami w kilka minut.",
    result: { value: "2×", label: "więcej zamówień online" },
    year: "2026",
    color: "#0b0f19",
    ink: "#ffffff",
    shot: "lista kaw w sklepie i koszyk na telefonie",
  },
  {
    id: "salon",
    client: "Salon fryzjerski",
    service: "Aplikacja internetowa",
    kind: "app",
    lead: "Kalendarz rezerwacji dla trzech stanowisk – klienci umawiają się sami, a przypomnienia wychodzą automatycznie.",
    result: { value: "−60%", label: "nieodwołanych wizyt" },
    year: "2025",
    color: "#dde2ea",
    ink: "#0b0f19",
    shot: "kalendarz rezerwacji na laptopie, widok dnia na telefonie",
  },
  {
    id: "biuro",
    client: "Biuro rachunkowe",
    service: "Strona internetowa",
    kind: "site",
    lead: "Prosta strona z cennikiem i formularzem, który od razu zbiera potrzebne dane – pierwsza rozmowa trwa krócej.",
    result: { value: "3 dni", label: "od projektu do publikacji" },
    year: "2025",
    color: "#001dd5",
    ink: "#ffffff",
    shot: "cennik i formularz kontaktowy na laptopie",
  },
];

/**
 * Dodatkowe przykładowe realizacje – tylko do wizualizacji w wariancie 6 („Scena – maksimum”), żeby było widać,
 * ile pozycji zmieści lista obok sceny. Na stronie ich nie ma.
 */
const EXTRA: [string, Project["service"], Kind, string, string][] = [
  ["Pracownia ceramiki", "Sklep internetowy", "shop", "#4b5363", "#ffffff"],
  ["Szkoła językowa", "Aplikacja internetowa", "app", "#cfe0ff", "#0b0f19"],
  ["Warsztat samochodowy", "Strona internetowa", "site", "#0a6aff", "#ffffff"],
  ["Kwiaciarnia", "Sklep internetowy", "shop", "#dde2ea", "#0b0f19"],
  ["Studio jogi", "Aplikacja internetowa", "app", "#001dd5", "#ffffff"],
  ["Kancelaria prawna", "Strona internetowa", "site", "#0b0f19", "#ffffff"],
  ["Piekarnia rzemieślnicza", "Sklep internetowy", "shop", "#0a6aff", "#ffffff"],
  ["Pensjonat w górach", "Strona internetowa", "site", "#cfe0ff", "#0b0f19"],
];
export const EXTRA_PROJECTS: Project[] = EXTRA.map(([client, service, kind, color, ink], i) => ({
  id: `extra-${i + 1}`,
  client,
  service,
  kind,
  lead: "Przykładowa realizacja – opis pojawi się, gdy projekt będzie gotowy.",
  result: { value: "—", label: "wynik do uzupełnienia" },
  year: "2026",
  color,
  ink,
  shot: "zrzut do uzupełnienia",
}));

export const SECTION = {
  title: "Realizacje",
  lead: "Strony, sklepy i aplikacje, z których nasi klienci korzystają na co dzień.",
  more: "Zobacz realizację",
  all: "Wszystkie realizacje",
};

/** Adres realizacji – podstrony jeszcze nie ma, na razie kotwica sekcji. */
export const projectHref = (p: Project) => `#realizacje-${p.id}`;
