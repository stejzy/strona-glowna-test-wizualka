/**
 * Sekcja „Opinie” (iteracja 4, 2026-12-20). Lista opinii – nowa opinia to nowy wpis tutaj (karuzela pokazuje
 * pięć pierwszych). Wszystkie osoby, firmy, cytaty i liczby są PRZYKŁADOWE (do podmiany na prawdziwe opinie, najlepiej
 * przepisane z Google za zgodą klienta). Firmy to te same przykładowe realizacje co w realizacje/data.ts.
 *
 * `title` – najważniejsze zdanie opinii (pokazywane dużo), `text` – reszta cytatu (mniejsza, nie powtarza tytułu).
 * `color`/`ink` – kolor kółka z inicjałami (zastępnik zdjęcia osoby), z palety strony.
 */
export type Opinion = {
  id: string;
  title: string;
  text: string;
  name: string;
  role: string;
  company: string;
  color: string;
  ink: string;
};

export const OPINIONS: Opinion[] = [
  {
    id: "fizjo",
    title: "Telefon w gabinecie dzwoni o połowę rzadziej.",
    text: "Pacjenci sami rezerwują wizyty wieczorem, a ja rano mam gotowy grafik. Wszystko ustawione tak, że nie muszę o tym myśleć.",
    name: "Marta Wójcik",
    role: "Właścicielka",
    company: "Gabinet fizjoterapii",
    color: "#0a6aff",
    ink: "#ffffff",
  },
  {
    id: "kawa",
    title: "Zamówień online mamy dwa razy więcej niż rok temu.",
    text: "Nowe ziarno dodaję sam w pięć minut, bez dzwonienia do kogokolwiek. Klienci chwalą, że zakupy z telefonu idą szybko.",
    name: "Tomasz Zieliński",
    role: "Współwłaściciel",
    company: "Palarnia kawy",
    color: "#0b0f19",
    ink: "#ffffff",
  },
  {
    id: "salon",
    title: "Klientki prawie przestały zapominać o wizytach.",
    text: "Przypomnienia wychodzą same, a kalendarz dla trzech stanowisk wreszcie jest w jednym miejscu. Dziewczyny w salonie nauczyły się go w jeden dzień.",
    name: "Karolina Nowak",
    role: "Właścicielka",
    company: "Salon fryzjerski",
    color: "#dde2ea",
    ink: "#0b0f19",
  },
  {
    id: "biuro",
    title: "Wszystko wytłumaczone po ludzku, bez żargonu.",
    text: "Od pierwszej rozmowy do gotowej strony minęły trzy dni. Zawsze wiedziałem, co się dzieje i na co czekamy.",
    name: "Piotr Lewandowski",
    role: "Księgowy, właściciel",
    company: "Biuro rachunkowe",
    color: "#001dd5",
    ink: "#ffffff",
  },
  {
    id: "ceramika",
    title: "Żadnych niespodzianek – ani w terminie, ani na fakturze.",
    text: "Cenę znałam przed startem i taka została. Po każdym etapie dostawałam podgląd i mogłam spokojnie coś poprawić.",
    name: "Ewa Mazur",
    role: "Założycielka",
    company: "Pracownia ceramiki",
    color: "#cfe0ff",
    ink: "#0b0f19",
  },
  {
    id: "warsztat",
    title: "Klienci wreszcie znajdują u nas wszystko z telefonu.",
    text: "Cennik, godziny, zapis na przegląd – jedno kliknięcie. Pytań przez telefon jest mniej, a nowych klientów więcej.",
    name: "Michał Kamiński",
    role: "Właściciel",
    company: "Warsztat samochodowy",
    color: "#4b5363",
    ink: "#ffffff",
  },
];

export const SECTION = {
  title: "Opinie klientów",
  lead: "Właściciele firm o tym, jak nam się razem pracowało i co zmieniło się po starcie.",
};

/** Inicjały do kółka-zastępnika zdjęcia. */
export const initials = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2);
