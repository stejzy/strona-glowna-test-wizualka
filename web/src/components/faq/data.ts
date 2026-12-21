export type FaqCategory = "wszystkie" | "start" | "realizacja" | "wspolpraca";

export type FaqItem = {
  id: string;
  num: string;
  category: Exclude<FaqCategory, "wszystkie">;
  categoryLabel: string;
  question: string;
  answer: string;
};

export const FAQ_CATEGORIES: { id: FaqCategory; label: string }[] = [
  { id: "wszystkie", label: "Wszystkie" },
  { id: "start", label: "Start projektu" },
  { id: "realizacja", label: "Realizacja i zakres" },
  { id: "wspolpraca", label: "Wycena i wsparcie" },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "wyglad",
    num: "01",
    category: "start",
    categoryLabel: "Start projektu",
    question: "Nie wiem, jak moja strona powinna wyglądać.",
    answer:
      "I dobrze — to nie jest Twoja praca. Zaczynamy od krótkiej rozmowy o firmie, klientach i celu strony, a konkretny kierunek wizualny oraz makietę proponujemy przed napisaniem pierwszej linijki kodu.",
  },
  {
    id: "zakres",
    num: "02",
    category: "start",
    categoryLabel: "Start projektu",
    question: "Nie wiem nawet, czego dokładnie potrzebuję.",
    answer:
      "Na bezpłatnej konsultacji razem sprawdzamy, co w Twoim biznesie najszybciej przełoży się na zapytania: prosta strona, sklep, system rezerwacji czy automatyzacja. Dostajesz konkretną rekomendację bez wciskania zbędnych funkcji.",
  },
  {
    id: "tresci",
    num: "03",
    category: "start",
    categoryLabel: "Start projektu",
    question: "Nie mam jeszcze tekstów ani profesjonalnych zdjęć.",
    answer:
      "Pomagamy ułożyć strukturę i konkretne treści pod klientów oraz Google. Jeśli planujesz sesję, przygotujemy prostą listę ujęć — wolimy prawdziwe kadry Twojej firmy niż sztuczne zdjęcia stockowe.",
  },
  {
    id: "przebudowa",
    num: "04",
    category: "realizacja",
    categoryLabel: "Realizacja i zakres",
    question: "Mam już stronę. Czy można ją przebudować?",
    answer:
      "Tak. Zaczynamy od sprawdzenia, co dziś blokuje klientów (wolne ładowanie, telefon, brak rezerwacji albo niejasna oferta), a potem odświeżamy istniejący serwis lub budujemy go od nowa z zachowaniem adresów i pozycji w Google.",
  },
  {
    id: "rezerwacje-ai",
    num: "05",
    category: "realizacja",
    categoryLabel: "Realizacja i zakres",
    question: "Czy mogę połączyć stronę z rezerwacjami, AI albo automatyzacjami?",
    answer:
      "Tak — właśnie po to łączymy projektowanie z inżynierią w jednym zespole. Od razu albo w kolejnym etapie dokładamy nasz autorski system rezerwacji, asystenta AI odpowiadającego na powtarzalne pytania oraz automatyzacje w tle.",
  },
  {
    id: "czas",
    num: "06",
    category: "realizacja",
    categoryLabel: "Realizacja i zakres",
    question: "Ile trwa stworzenie strony lub sklepu?",
    answer:
      "Zależy od zakresu — strona usługowa powstaje szybciej niż sklep z integracjami czy system rezerwacji. Konkretny harmonogram z datami każdego etapu dostajesz przed startem i trzymamy się go co do dnia.",
  },
  {
    id: "wycena",
    num: "07",
    category: "wspolpraca",
    categoryLabel: "Wycena i wsparcie",
    question: "Jak wygląda wycena i rozliczenie?",
    answer:
      "Po krótkiej rozmowie przygotowujemy jasną wycenę w stałej kwocie za ustalony zakres — bez ukrytych dopłat w trakcie. Płatność dzielimy na przejrzyste etapy powiązane z kolejnymi kamieniami milowymi.",
  },
  {
    id: "wsparcie",
    num: "08",
    category: "wspolpraca",
    categoryLabel: "Wycena i wsparcie",
    question: "Co dzieje się po uruchomieniu strony?",
    answer:
      "Nie znikamy po publikacji. Pokazujemy, jak samodzielnie wprowadzać drobne zmiany, a jeśli wolisz mieć pełen spokój — zostajemy przy projekcie jako wsparcie techniczne, opieka i dalszy rozwój.",
  },
];

export type FaqLayoutId = "1" | "2" | "3" | "4" | "5";
export type FaqBgId = "a" | "b" | "c" | "d" | "e";
export type FaqIndexSubId = "a" | "b" | "c" | "d" | "e";

export const FAQ_INDEX_SUBS: {
  id: FaqIndexSubId;
  short: string;
  name: string;
  note: string;
}[] = [
  {
    id: "a",
    short: "3A · Otwarty split",
    name: "3A · Otwarty split z płynną szyną",
    note: "Bez kwadratowej ramki: jedna pionowa linia 1 px, płynnie przesuwany niebieski wskaźnik i kierunkowe wejście tekstu.",
  },
  {
    id: "b",
    short: "3B · Typografia",
    name: "3B · Czysta typografia + kurtyna",
    note: "Bez linii tabelki i bez ramki: aktywne pytanie wysuwa się w prawo, odpowiedź z niebieską kreską odsłania się kurtyną.",
  },
  {
    id: "c",
    short: "3C · Pozioma scena",
    name: "3C · Indeks u góry + szeroka scena",
    note: "Kompaktowy wybór pytań nad treścią i szeroka otwarta odpowiedź z poziomym przejściem oraz paskiem 8 odcinków.",
  },
  {
    id: "d",
    short: "3D · Ciemny panel",
    name: "3D · Kontrastowy panel #0b0f19",
    note: "Jasna lista po lewej + bezramkowy głęboki panel K3Flow po prawej z paskiem postępu i płynnym przejściem.",
  },
  {
    id: "e",
    short: "3E · Split + akordeon",
    name: "3E · Otwarty split, na wąskim ekranie akordeon",
    note: "Na szerokim ekranie jak 3A. Gdy pytania i odpowiedź stoją jedno pod drugim (do 960 px), odpowiedź rozwija się pod klikniętym pytaniem – ponowne kliknięcie ją zwija.",
  },
];

export const FAQ_LAYOUTS: {
  id: FaqLayoutId;
  short: string;
  name: string;
  note: string;
}[] = [
  {
    id: "1",
    short: "1 · Kreskod",
    name: "1 · Klasyczny split (Kreskod × K3Flow)",
    note: "Lewa przyklejona kolumna z nagłówkiem i kontaktem + prawa numerowana lista 01–08 z czystym akordeonem.",
  },
  {
    id: "2",
    short: "2 · Siatka",
    name: "2 · Architektoniczna siatka + filtr",
    note: "Spójna 1:1 z wygranym /kontakt (wersja 4): rama 1 px, duży nagłówek i filtr kategorii po lewej.",
  },
  {
    id: "3",
    short: "3 · Indeks",
    name: "3 · Indeks + panel podglądu (bez skakania)",
    note: "Redakcyjny master-detail: po lewej klikalna lista 01–08, po prawej spokojny panel czytelniczy bez skakania layoutu.",
  },
  {
    id: "4",
    short: "4 · 2 kolumny",
    name: "4 · Dwukolumnowa gazeta (Editorial)",
    note: "Wszystkie pytania widoczne w jednym rzucie oka w dwukolumnowej siatce 1 px (otwieranie wielu naraz).",
  },
  {
    id: "5",
    short: "5 · Ciemny",
    name: "5 · Ciemny blok (atrament #0b0f19)",
    note: "Kontrastowa ciemna sekcja pod jasne sekcje strony głównej z czystym numerowanym akordeonem.",
  },
];

export const FAQ_BACKGROUNDS: {
  id: FaqBgId;
  short: string;
  name: string;
  note: string;
}[] = [
  {
    id: "a",
    short: "A · Czyste",
    name: "Czyste tło",
    note: "Sama typografia i linie siatki — zero dodatkowego tła.",
  },
  {
    id: "b",
    short: "B · Znak K3Flow",
    name: "Znak K3Flow w tle + strojenie",
    note: "Geometryczny znak z paralaksą pod kursorem + zwijany panel X / Y / wielkość / obrót / widoczność.",
  },
  {
    id: "c",
    short: "C · Impulsy",
    name: "Impulsy na liniach siatki",
    note: "Subtelne niebieskie impulsy płynące po architektonicznych liniach 1 px i krzyżykach +.",
  },
  {
    id: "d",
    short: "D · Linie Flow",
    name: "Kinetyczne linie Flow (canvas)",
    note: "Delikatne błękitne fale nawiązujące do wstęgi z hero, miękko uginające się pod kursorem.",
  },
  {
    id: "e",
    short: "E · Siatka kropek",
    name: "Interaktywna siatka kropek (canvas)",
    note: "Precyzyjny papier techniczny ze znaków +/·, który wokół kursora zapala się błękitem K3Flow.",
  },
];
