/**
 * Sekcja „Usługi” (iteracja 4, 2026-12-16). Lista kart (Uslugi.tsx): nowa usługa to nowy wpis tutaj,
 * a jej karta pojawi się sama (po trzy w rzędzie). `soon` – usługa zapowiadana (plakietka „Wkrótce”); po starcie wystarczy
 * usunąć to pole.
 * `color`/`ink` – kolor zastępnika zdjęcia (paleta strony, jak w „Jak działamy”), `photo` – podpis
 * zastępnika: co ma przedstawiać zdjęcie i w jakim kadrze (lista ujęć na sesję zdjęciową).
 * Teksty usług zapowiadanych są robocze – do potwierdzenia, gdy oferta będzie gotowa.
 * `slug` – adres podstrony usługi (/uslugi/<slug>); podstronę mają tylko usługi bez `soon`.
 */
export type Service = {
  id: string;
  slug: string;
  name: string;
  lead: string;
  /** Zakres usługi – pokazywany na podstronie usługi („Co obejmuje”). */
  includes: string[];
  photo: string;
  color: string;
  ink: string;
  /** Ciemny odcień pod białym tekstem na dole karty „Pełne zdjęcie”. */
  shade: string;
  soon?: boolean;
};

export const SERVICES: Service[] = [
  {
    id: "strony",
    slug: "strony-internetowe",
    name: "Strony internetowe",
    lead: "Strona, z której klient w kilka sekund dowie się, co robisz – i od razu zadzwoni albo napisze.",
    includes: ["Projekt graficzny", "Wersja na telefon", "Telefon i formularz pod ręką", "Podstawy SEO"],
    photo: "ZDJĘCIE: gotowa strona klienta na laptopie i telefonie, na biurku w jego firmie, kadr 4:3",
    color: "#0a6aff",
    ink: "#ffffff",
    shade: "#063f9e",
  },
  {
    id: "sklepy",
    slug: "sklepy-internetowe",
    name: "Sklepy internetowe",
    lead: "Sklep, w którym klient sam znajdzie produkt, zapłaci online i wybierze dostawę. A Ty bez trudu dodasz nowy towar.",
    includes: ["Płatności online", "Kurierzy i paczkomaty", "Prosty panel produktów", "Wersja na telefon"],
    photo: "ZDJĘCIE: klient kupuje w sklepie na telefonie, zbliżenie na dłoń i ekran, kadr 4:3",
    color: "#0b0f19",
    ink: "#ffffff",
    shade: "#0b0f19",
  },
  {
    id: "aplikacje",
    slug: "aplikacje-internetowe",
    name: "Aplikacje internetowe",
    lead: "Narzędzie zrobione pod Twoją firmę – rezerwacje, panel klienta, zamówienia. Tam, gdzie gotowe programy nie wystarczają.",
    includes: ["System rezerwacji", "Panel dla klientów", "Mniej ręcznej pracy", "Połączenie z Twoimi programami"],
    photo: "ZDJĘCIE: recepcja salonu, pracownik przyjmuje rezerwację w aplikacji na tablecie, kadr 4:3",
    color: "#dde2ea",
    ink: "#0b0f19",
    shade: "#333e52",
  },
  {
    id: "widocznosc",
    slug: "widocznosc-w-google-i-ai",
    name: "Widoczność w Google i AI",
    lead: "Żeby klienci z Twojej okolicy trafiali na Ciebie w Google i w odpowiedziach asystentów AI, takich jak ChatGPT.",
    includes: ["SEO", "GEO i AEO", "Wizytówka Google", "Treści na stronę"],
    photo: "ZDJĘCIE: klient wyszukuje usługę w Google na telefonie, wynik z firmą klienta, kadr 4:3",
    color: "#001dd5",
    ink: "#ffffff",
    shade: "#00116f",
    soon: true,
  },
  {
    id: "social",
    slug: "social-media",
    name: "Social media",
    lead: "Regularne posty i szybkie odpowiedzi na wiadomości – żeby profil firmy żył i przyciągał nowych klientów.",
    includes: ["Facebook", "Instagram", "Zdjęcia i grafiki", "Plan publikacji"],
    photo: "ZDJĘCIE: sesja zdjęciowa u klienta – telefon na statywie nagrywa pracę w salonie, kadr 4:3",
    color: "#4b5363",
    ink: "#ffffff",
    shade: "#2a303c",
    soon: true,
  },
  {
    id: "reklamy",
    slug: "kampanie-reklamowe",
    name: "Kampanie reklamowe",
    lead: "Reklamy w Google, na Facebooku i Instagramie, które widzą osoby szukające właśnie tego, co oferujesz.",
    includes: ["Google Ads", "Meta Ads", "Kampanie lokalne", "Jasne raporty wyników"],
    photo: "ZDJĘCIE: omawianie wyników kampanii z klientem przy laptopie, kadr 4:3",
    color: "#cfe0ff",
    ink: "#0b0f19",
    shade: "#2b4678",
    soon: true,
  },
];

export const SECTION = {
  title: "Usługi",
  lead: {
    now: "Robimy strony, sklepy i aplikacje dla firm – takie, z których klienci po prostu korzystają.",
    all: "Strona, sklep czy aplikacja – a wkrótce także to, żeby klienci je znajdowali. Wszystko u jednego zespołu.",
  },
  soon: "Wkrótce",
};

/** Adres podstrony usługi. */
export const serviceHref = (s: Service) => `/uslugi/${s.slug}`;

/** Usługi, które mają już podstronę (wszystkie poza zapowiadanymi). */
export const LIVE_SERVICES = SERVICES.filter((s) => !s.soon);
