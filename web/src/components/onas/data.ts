export type TeamMember = {
  id: string;
  num: string;
  name: string;
  role: string;
  focus: string;
  deliverables: readonly [string, string, string];
  outcome: string;
  bio: string;
  photo: string;
  alt: string;
};

export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: "kacper-ui",
    num: "01",
    name: "Kacper",
    role: "Strony i UI",
    focus: "Architektura informacji, typografia, Next.js",
    deliverables: ["Architektura i makiety UX", "Typografia i system wizualny", "Frontend w Next.js"],
    outcome: "Strona czytelna od pierwszej sekundy, prowadząca prosto do kontaktu.",
    bio: "Pilnuje, żeby strona od pierwszej sekundy była czytelna, szybka i prowadziła klienta prosto do rozmowy. Projektuje układy, w których forma wynika z celu biznesowego, a nie z gotowego szablonu.",
    photo: "/o-nas/ceo-1.jpg",
    alt: "Kacper — specjalista od stron internetowych i interfejsów w K3Flow",
  },
  {
    id: "kacper-sklepy",
    num: "02",
    name: "Kacper",
    role: "Sklepy i Backend",
    focus: "E-commerce, płatności, integracje magazynowe",
    deliverables: ["Sklepy i ścieżka koszyka", "Płatności i integracje", "Stabilne zaplecze serwerowe"],
    outcome: "Bezobsługowy przepływ zamówień i sklep gotowy na ruch z kampanii.",
    bio: "Odpowiada za architekturę sklepów, koszyk i stabilne zaplecze techniczne, które wytrzymuje ruch z kampanii. Łączy szybki interfejs zakupowy z bezobsługową synchronizacją zamówień.",
    photo: "/o-nas/ceo-2.jpg",
    alt: "Kacper — inżynier odpowiedzialny za sklepy internetowe i backend w K3Flow",
  },
  {
    id: "kacper-ai",
    num: "03",
    name: "Kacper",
    role: "Systemy rezerwacji i AI",
    focus: "Kalendarze online, asystenci AI, logika domenowa",
    deliverables: ["Autorskie kalendarze online", "Asystenci AI dla klientów", "Logika procesów domenowych"],
    outcome: "Mniej ręcznych zapytań i rezerwacje działające 24/7 od pierwszego tygodnia.",
    bio: "Projektuje nasz autorski system rezerwacji oraz asystentów AI odpowiadających na najczęstsze pytania klientów. Stawia na rozwiązania, które odciążają zespół już od pierwszego tygodnia działania.",
    photo: "/o-nas/ceo-3.jpg",
    alt: "Kacper — twórca systemów rezerwacji i asystentów AI w K3Flow",
  },
  {
    id: "kuba-auto",
    num: "04",
    name: "Kuba",
    role: "Automatyzacje i Wdrożenia",
    focus: "Procesy w tle, CRM, monitoring i wydajność",
    deliverables: ["Spójne przepływy CRM i poczty", "Testy i monitoring produkcji", "Szybkie wdrożenie i opieka"],
    outcome: "Zero ręcznego przepisywania danych między formularzem, kalendarzem i CRM.",
    bio: "Spina formularze, powiadomienia, kalendarze i raporty w jeden działający przepływ bez ręcznego przepisywania danych. Dba o szybkie wdrożenie, testy oraz spokojną opiekę po starcie.",
    photo: "/o-nas/ceo-4.jpg",
    alt: "Kuba — specjalista od automatyzacji i wdrożeń w K3Flow",
  },
];

export const STUDIO_PRINCIPLES = [
  {
    num: "01",
    title: "Rozmawiasz z zespołem, który koduje",
    desc: "Bez działu handlowego i pośredników po drodze. Od pierwszej rozmowy ustalasz szczegóły bezpośrednio z ludźmi, którzy później projektują i piszą kod.",
  },
  {
    num: "02",
    title: "Konkretny plan przed pierwszą linijką kodu",
    desc: "Zanim uruchomimy programowanie, widzisz układ, zakres i harmonogram etapów. Wiesz dokładnie, co powstaje i kiedy będzie gotowe.",
  },
  {
    num: "03",
    title: "Narzędzia, które na siebie zarabiają",
    desc: "Nie budujemy stron tylko po to, żeby ładnie wyglądały. Każdy element ma skracać drogę klienta do rezerwacji, zakupu lub kontaktu.",
  },
] as const;

export type OnasVariantId = "1" | "2" | "3" | "4" | "5";
export type OnasNadolSubId = "a" | "b" | "c" | "d";
export type OnasFlowSubId = "a" | "b" | "c" | "d";

export const ONAS_VARIANTS: {
  id: OnasVariantId;
  short: string;
  name: string;
  note: string;
}[] = [
  {
    id: "1",
    short: "1 · Good Fella",
    name: "1 · Studio Founderów (Good Fella × K3Flow)",
    note: "Manifest studia bez pośredników, 3 zasady współpracy i kompaktowa siatka 2×2 dopasowana do casualowych portretów.",
  },
  {
    id: "2",
    short: "2 · Nadol",
    name: "2 · Naprzemienne profile (Nadol × K3Flow)",
    note: "Naprzemienny rytm zdjęcie ↔ opis w 4 podwersjach (2A–2D): bazowa oraz 3 propozycje mocniejszego wypełnienia przestrzeni.",
  },
  {
    id: "3",
    short: "3 · Obys / Indeks",
    name: "3 · Redakcyjny indeks 01–04 (Obys × Locomotive)",
    note: "Architektoniczna rama 1 px jak w /kontakt: klikalna lista 01–04 z płynną szyną i kierunkowym podglądem portretu.",
  },
  {
    id: "4",
    short: "4 · Bakken / Siatka",
    name: "4 · Szwajcarska siatka 1 px (Bakken & Bæck × Basement)",
    note: "Asymetryczny manifest z subtelnym znakiem K3Flow w tle, pasem zasad i równą 4-kolumnową galerią zespołu.",
  },
  {
    id: "5",
    short: "5 · Animacje Flow",
    name: "5 · Animacje Flow na zdjęciach (5A–5D)",
    note: "Naprzemienny układ + 4 podwarianty animacji K3Flow (5A–5D) reagujące na scroll góra/dół i kursor.",
  },
];

export const ONAS_NADOL_SUBS: {
  id: OnasNadolSubId;
  short: string;
  eyebrow: string;
  name: string;
  note: string;
}[] = [
  {
    id: "a",
    short: "2A · Bazowa",
    eyebrow: "02A / NADOL BAZOWY",
    name: "2A · Bazowy układ Nadol",
    note: "Pierwotna wersja naprzemienna 2:3 do bezpośredniego porównania z gęstszymi układami.",
  },
  {
    id: "b",
    short: "2B · Szerszy kadr",
    eyebrow: "02B / SZERSZY KADR",
    name: "2B · Węższa kolumna + szersze zdjęcia i większy tekst",
    note: "Większy padding boczny (1120 px), szersze zdjęcia 11:10 przycięte od dołu oraz większa typografia wypełniająca wiersz.",
  },
  {
    id: "c",
    short: "2C · Rama 50/50",
    eyebrow: "02C / RAMA 50/50",
    name: "2C · Architektoniczne bloki 50/50 z zakresem prac",
    note: "Pełny podział 50/50 w siatce 1 px (jak /kontakt): szerokie kadry 5:4 w ramie studyjnej i lista 3 obszarów wdrożenia.",
  },
  {
    id: "d",
    short: "2D · Editorial",
    eyebrow: "02D / EDITORIAL",
    name: "2D · Naprzemienne pasy tonalne i monumentalne indeksy",
    note: "Wyśrodkowany rytm 1220 px, naprzemienne pasy #f6f9fd, duże numery 01–04 w tle, nawigacja w hero oraz kolumny Obszar / Efekt.",
  },
];

export const ONAS_FLOW_SUBS: {
  id: OnasFlowSubId;
  short: string;
  eyebrow: string;
  name: string;
  note: string;
}[] = [
  {
    id: "a",
    short: "5A · Kafelki 3D",
    eyebrow: "05A / KAFELKI 3D",
    name: "5A · Drobne kafelki 26×39",
    note: "Drobne kafelki 26×39 bez siatki na zdjęciu: pełny obrót binarny od narożnika przy scrollu + precyzyjny hover.",
  },
  {
    id: "b",
    short: "5B · Fala Flow",
    eyebrow: "05B / FALA FLOW",
    name: "5B · Płynna błękitna fala (echo wstęgi)",
    note: "3-warstwowa błękitna fala odsłaniająca zdjęcie przy scrollu w dół (i wracająca w górę) + płynna trójwarstwowa fala u dołu podążająca za kursorem.",
  },
  {
    id: "c",
    short: "5C · Pasma Flow",
    eyebrow: "05C / PASMA FLOW",
    name: "5C · 18 pionowych wstęg kurtyny",
    note: "18 pionowych pasów zsuwających się sekwencyjnie od rogu przy scrollu + kinetyczna fala pasm reagująca na ruch myszki.",
  },
  {
    id: "d",
    short: "5D · Strumienie",
    eyebrow: "05D / STRUMIENIE",
    name: "5D · Tafla z liniami prądu",
    note: "Błękitna tafla z płynącymi liniami prądu odsłaniana falą przy scrollu + dolny grzbiet strumieni z gładkim opływem wokół kursora.",
  },
];
