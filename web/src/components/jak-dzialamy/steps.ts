/**
 * Etapy sekcji „Jak działamy” (iteracja 4, 2026-12-15) – na podstawie rozpiski od klienta, przepisane prostym językiem
 * („czy klient od razu rozumie, co dostanie”).
 * `image` – zdjęcie etapu (public/jak-dzialamy); bez niego w ramce stoi zastępnik: tło `color` i napisy `ink`
 * (paleta czarno-niebiesko-szara strony). `color` zostaje też tłem pod zdjęciem, zanim się wczyta.
 */
export type Step = {
  title: string;
  text: string;
  /** Jedno zdanie na karty na telefonie i tablecie (Stack.tsx). */
  short: string;
  color: string;
  ink: string;
  image?: string;
};

export const STEPS: Step[] = [
  {
    title: "Kontakt",
    text: "Napisz, zadzwoń albo od razu umów bezpłatną konsultację – wybierz to, co dla Ciebie najwygodniejsze.",
    short: "Napisz, zadzwoń albo od razu umów bezpłatną konsultację.",
    color: "#0a6aff",
    ink: "#ffffff",
    image: "/jak-dzialamy/kontakt.webp",
  },
  {
    title: "Bezpłatna konsultacja",
    text: "Poznajemy Twoją firmę: czym się zajmujesz, kim są Twoi klienci, czego potrzebujesz i do czego dążysz.",
    short: "Poznajemy Twoją firmę, Twoich klientów i\u00a0to, do czego dążysz.",
    color: "#0b0f19",
    ink: "#ffffff",
    image: "/jak-dzialamy/konsultacja.webp",
  },
  {
    title: "Projekt, termin i wycena",
    text: "Na jednym spotkaniu pokazujemy wizję projektu. Widzisz wygląd strony, zanim powstanie kod – i poprawiamy go, aż będzie dobrze. Od razu wiesz też, ile potrwa praca i ile będzie kosztować.",
    short: "Widzisz wygląd strony, termin i\u00a0cenę, zanim powstanie kod.",
    color: "#dde2ea",
    ink: "#0b0f19",
    image: "/jak-dzialamy/spotkanie.webp",
  },
  {
    title: "Projektowanie i budowa",
    text: "Projektujemy i tworzymy Twoją stronę, sklep lub aplikację – dokładnie według zaakceptowanej wizji.",
    short: "Tworzymy stronę, sklep lub aplikację według zaakceptowanej wizji.",
    color: "#001dd5",
    ink: "#ffffff",
  },
  {
    title: "Wdrożenie",
    text: "Uruchamiamy gotowy projekt. Zanim go odbierzesz, masz dwie rundy poprawek – żeby wszystko było tak, jak chcesz.",
    short: "Uruchamiamy projekt. Zanim go odbierzesz, masz dwie rundy poprawek.",
    color: "#4b5363",
    ink: "#ffffff",
  },
  {
    title: "Wsparcie",
    text: "Po wdrożeniu nie znikamy. Gdy pojawi się problem, pomagamy go rozwiązać.",
    short: "Nie znikamy. Gdy pojawi się problem, pomagamy go rozwiązać.",
    color: "#cfe0ff",
    ink: "#0b0f19",
  },
];
