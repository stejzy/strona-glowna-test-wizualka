export type FaqItem = {
  id: string;
  /** Numer w liczniku „01 / 08”. */
  num: string;
  question: string;
  answer: string;
};

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "wyglad",
    num: "01",
    question: "Nie wiem, jak moja strona powinna wyglądać.",
    answer:
      "I dobrze — to nie jest Twoja praca. Zaczynamy od krótkiej rozmowy o firmie, klientach i celu strony, a konkretny kierunek wizualny oraz makietę proponujemy przed napisaniem pierwszej linijki kodu.",
  },
  {
    id: "zakres",
    num: "02",
    question: "Nie wiem nawet, czego dokładnie potrzebuję.",
    answer:
      "Na bezpłatnej konsultacji razem sprawdzamy, co w Twoim biznesie najszybciej przełoży się na zapytania: prosta strona, sklep, system rezerwacji czy automatyzacja. Dostajesz konkretną rekomendację bez wciskania zbędnych funkcji.",
  },
  {
    id: "tresci",
    num: "03",
    question: "Nie mam jeszcze tekstów ani profesjonalnych zdjęć.",
    answer:
      "Pomagamy ułożyć strukturę i konkretne treści pod klientów oraz Google. Jeśli planujesz sesję, przygotujemy prostą listę ujęć — wolimy prawdziwe kadry Twojej firmy niż sztuczne zdjęcia stockowe.",
  },
  {
    id: "przebudowa",
    num: "04",
    question: "Mam już stronę. Czy można ją przebudować?",
    answer:
      "Tak. Zaczynamy od sprawdzenia, co dziś blokuje klientów (wolne ładowanie, telefon, brak rezerwacji albo niejasna oferta), a potem odświeżamy istniejący serwis lub budujemy go od nowa z zachowaniem adresów i pozycji w Google.",
  },
  {
    id: "rezerwacje-ai",
    num: "05",
    question: "Czy mogę połączyć stronę z rezerwacjami, AI albo automatyzacjami?",
    answer:
      "Tak — właśnie po to łączymy projektowanie z inżynierią w jednym zespole. Od razu albo w kolejnym etapie dokładamy nasz autorski system rezerwacji, asystenta AI odpowiadającego na powtarzalne pytania oraz automatyzacje w tle.",
  },
  {
    id: "czas",
    num: "06",
    question: "Ile trwa stworzenie strony lub sklepu?",
    answer:
      "Zależy od zakresu — strona usługowa powstaje szybciej niż sklep z integracjami czy system rezerwacji. Konkretny harmonogram z datami każdego etapu dostajesz przed startem i pilnujemy ustalonych terminów.",
  },
  {
    id: "wycena",
    num: "07",
    question: "Jak wygląda wycena i rozliczenie?",
    answer:
      "Po krótkiej rozmowie przygotowujemy jasną wycenę w stałej kwocie za ustalony zakres — bez ukrytych dopłat w trakcie. Płatność dzielimy na przejrzyste etapy powiązane z kolejnymi kamieniami milowymi.",
  },
  {
    id: "wsparcie",
    num: "08",
    question: "Co dzieje się po uruchomieniu strony?",
    answer:
      "Nie znikamy po publikacji. Pokazujemy, jak samodzielnie wprowadzać drobne zmiany, a jeśli wolisz mieć pełen spokój — zostajemy przy projekcie jako wsparcie techniczne, opieka i dalszy rozwój.",
  },
];
