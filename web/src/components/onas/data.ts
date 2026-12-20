export type TeamMember = {
  id: string;
  num: string;
  name: string;
  fullName: string;
  role: string;
  scope: string;
  shortScope: string;
  focus: string;
  deliverables: readonly [string, string, string];
  capabilities: readonly { title: string; desc: string }[];
  outcome: string;
  bio: string;
  formalBio: string;
  linkedin: string;
  github: string;
  photo: string;
  // Przezroczysty PNG bez tła (używany w wariancie 7 z ziarnistym gradientem; reszta wariantów korzysta z `photo`).
  cutoutPhoto?: string;
  alt: string;
};

// TODO: przed publikacją podmień placeholdery [Nazwisko] oraz docelowe adresy profili LinkedIn i GitHub.
export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: "kacper-ui",
    num: "01",
    name: "Kacper",
    fullName: "Kacper [Nazwisko]",
    role: "Strony i UI",
    scope: "Projektowanie i wdrażanie stron internetowych",
    shortScope: "Projektowanie i wdrażanie stron WWW",
    focus: "Architektura informacji, typografia, Next.js",
    deliverables: ["Architektura i makiety UX", "Typografia i system wizualny", "Frontend w Next.js"],
    capabilities: [
      { title: "Architektura i UX", desc: "Układ sekcji zaprojektowany pod szybkie zrozumienie oferty i kontakt." },
      { title: "System wizualny", desc: "Spójna typografia, siatka i detale bez gotowych szablonów." },
      { title: "Frontend Next.js", desc: "Błyskawiczne ładowanie, płynne animacje i czysty kod produkcyjny." },
    ],
    outcome: "Strona czytelna od pierwszej sekundy, prowadząca prosto do kontaktu.",
    bio: "Pilnuje, żeby strona od pierwszej sekundy była czytelna, szybka i prowadziła klienta prosto do rozmowy. Projektuje układy, w których forma wynika z celu biznesowego, a nie z gotowego szablonu.",
    formalBio: "Odpowiada za strukturę treści, projekt graficzny interfejsu oraz implementację warstwy wizualnej w\u00a0React i\u00a0Next.js. Zajmuje się konfiguracją SEO technicznego, dostosowaniem widoków do urządzeń mobilnych oraz optymalizacją czasu ładowania.",
    linkedin: "https://www.linkedin.com",
    github: "https://github.com",
    photo: "/o-nas/ceo-1.jpg",
    cutoutPhoto: "/o-nas/ceo-1.png",
    alt: "Kacper — specjalista od stron internetowych i interfejsów w K3Flow",
  },
  {
    id: "kacper-sklepy",
    num: "02",
    name: "Kacper",
    fullName: "Kacper [Nazwisko]",
    role: "Sklepy i Backend",
    scope: "Budowa sklepów internetowych i logiki serwerowej",
    shortScope: "Sklepy WWW i logika serwerowa",
    focus: "E-commerce, płatności, integracje magazynowe",
    deliverables: ["Sklepy i ścieżka koszyka", "Płatności i integracje", "Stabilne zaplecze serwerowe"],
    capabilities: [
      { title: "E-commerce i koszyk", desc: "Krótka ścieżka zakupu bez zbędnych kroków i barier na telefonie." },
      { title: "Płatności i integracje", desc: "Bramki płatnicze, kurierzy i synchronizacja stanów magazynowych." },
      { title: "Stabilne zaplecze", desc: "Bezpieczne API i baza danych gotowe na skoki ruchu z kampanii." },
    ],
    outcome: "Bezobsługowy przepływ zamówień i sklep gotowy na ruch z kampanii.",
    bio: "Odpowiada za architekturę sklepów, koszyk i stabilne zaplecze techniczne, które wytrzymuje ruch z kampanii. Łączy szybki interfejs zakupowy z bezobsługową synchronizacją zamówień.",
    formalBio: "Tworzy sklepy internetowe, logikę koszyka, bazę danych oraz API obsługujące zamówienia. Wdraża bramki płatnicze, integracje z\u00a0systemami kurierskimi i\u00a0synchronizację stanów magazynowych.",
    linkedin: "https://www.linkedin.com",
    github: "https://github.com",
    photo: "/o-nas/ceo-2.jpg",
    // TODO: dodaj cutoutPhoto również dla ceo-3.png / ceo-4.png po wycięciu tła.
    cutoutPhoto: "/o-nas/ceo-2.png",
    alt: "Kacper — inżynier odpowiedzialny za sklepy internetowe i backend w K3Flow",
  },
  {
    id: "kacper-ai",
    num: "03",
    name: "Kacper",
    fullName: "Kacper [Nazwisko]",
    role: "Systemy rezerwacji i AI",
    scope: "Programowanie systemów rezerwacji i asystentów AI",
    shortScope: "Rezerwacje i asystenci AI",
    focus: "Kalendarze online, asystenci AI, logika domenowa",
    deliverables: ["Autorskie kalendarze online", "Asystenci AI dla klientów", "Logika procesów domenowych"],
    capabilities: [
      { title: "Kalendarze online", desc: "Autorski system rezerwacji dopasowany do godzin i usług firmy." },
      { title: "Asystenci AI", desc: "Natychmiastowe odpowiedzi na powtarzalne pytania klientów 24/7." },
      { title: "Logika domenowa", desc: "Reguły dostępności, przypomnienia i obsługa wyjątków bez ręcznej pracy." },
    ],
    outcome: "Mniej ręcznych zapytań i\u00a0rezerwacje działające 24/7 od pierwszego\u00a0tygodnia.",
    bio: "Projektuje nasz autorski system rezerwacji oraz asystentów AI odpowiadających na najczęstsze pytania klientów. Stawia na rozwiązania, które odciążają zespół już od pierwszego\u00a0tygodnia\u00a0działania.",
    formalBio: "Projektuje i\u00a0programuje autorskie kalendarze rezerwacji online, reguły dostępności oraz powiadomienia. Wdraża asystentów AI obsługujących bazę wiedzy firmy i\u00a0powtarzalne zapytania.",
    linkedin: "https://www.linkedin.com",
    github: "https://github.com",
    photo: "/o-nas/ceo-3.jpg",
    alt: "Kacper — twórca systemów rezerwacji i asystentów AI w K3Flow",
  },
  {
    id: "kuba-auto",
    num: "04",
    name: "Kuba",
    fullName: "Kuba [Nazwisko]",
    role: "Automatyzacje i Wdrożenia",
    scope: "Integracje procesów, wdrożenia i utrzymanie serwerów",
    shortScope: "Integracje CRM, testy i wdrożenia",
    focus: "Procesy w tle, CRM, monitoring i wydajność",
    deliverables: ["Spójne przepływy CRM i poczty", "Testy i monitoring produkcji", "Szybkie wdrożenie i opieka"],
    capabilities: [
      { title: "Przepływy i CRM", desc: "Automatyczne łączenie formularzy, poczty, kalendarza i raportów." },
      { title: "Testy i wydajność", desc: "Kontrola jakości, szybkości i poprawności przed każdą publikacją." },
      { title: "Wdrożenie i opieka", desc: "Spokojny start na produkcji, monitoring i szybkie wsparcie po premierze." },
    ],
    outcome: "Zero ręcznego przepisywania danych między formularzem, kalendarzem i\u00a0CRM.",
    bio: "Spina formularze, powiadomienia, kalendarze i raporty w jeden działający przepływ bez ręcznego przepisywania danych. Dba o szybkie wdrożenie, testy oraz spokojną opiekę po starcie.",
    formalBio: "Konfiguruje automatyczny przepływ danych między formularzami na stronie, pocztą, kalendarzem i\u00a0systemem CRM. Odpowiada za testy przed publikacją, konfigurację serwerów, kopie zapasowe oraz monitoring działania aplikacji.",
    linkedin: "https://www.linkedin.com",
    github: "https://github.com",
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

export type OnasVariantId = "1" | "2" | "3" | "4" | "5" | "6" | "7";
export type OnasNadolSubId = "a" | "b" | "c" | "d";
export type OnasFlowSubId = "a" | "b" | "c" | "d";
export type OnasRoadmapBorderSubId = "a" | "b";
export type OnasTeamAnimSubId = "a" | "b" | "c";
export type OnasRadius = "rounded" | "sharp";
export type OnasGlow = "base" | "bright";
export type OnasTone = "dark" | "light";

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
  {
    id: "6",
    short: "6 · Roadmapa",
    name: "6 · O nas + Animowana roadmapa procesu (August × K3Flow)",
    note: "4 uporządkowane portrety nad monumentalnym „o nas”, manifest studia i płynna linia procesu 01–06 rysująca się przy scrollu.",
  },
  {
    id: "7",
    short: "7 · Zespół + Rola",
    name: "7 · Małe szare portrety + rozszerzenie i opis obok",
    note: "Szare portrety na wspólnej linii dolnej: po najechaniu zdjęcie rośnie w górę w kolorze, a obok pojawia się opis i linki do profili.",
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

export const ONAS_V6_SUBS: {
  id: OnasRoadmapBorderSubId;
  short: string;
  name: string;
  note: string;
}[] = [
  {
    id: "a",
    short: "6A · Obrys CCW",
    name: "6A · Obrys wokół zdjęcia (przeciwnie do wskazówek zegara)",
    note: "Czysta linia K3Flow rysuje się od narożnika przeciwnie do ruchu wskazówek zegara wokół całego zdjęcia.",
  },
  {
    id: "b",
    short: "6B · Obrys Flow",
    name: "6B · Obrys CCW + płynący prąd K3Flow",
    note: "Pełny obrys CCW z jasnym, krążącym wzdłuż ramki impulsem prądu K3Flow podczas najechania.",
  },
];

export const ONAS_V7_SUBS: {
  id: OnasTeamAnimSubId;
  short: string;
  name: string;
  note: string;
}[] = [
  {
    id: "a",
    short: "7A · Cross-Slide",
    name: "7A · Kierunkowe przesunięcie z wyjściem i wejściem",
    note: "Kierunkowe wejście opisu po złożeniu zdjęcia.",
  },
  {
    id: "b",
    short: "7B · Odsłonięcie",
    name: "7B · Kurtyna Odsłonięcie + kaskada opisu",
    note: "Kurtyna na nazwisku i kaskadowe wejście opisu.",
  },
  {
    id: "c",
    short: "7C · Rolka",
    name: "7C · Pionowa rolka nazwiska + miękkie wejście opisu",
    note: "Pionowa rolka nazwiska i miękkie wejście opisu.",
  },
];
