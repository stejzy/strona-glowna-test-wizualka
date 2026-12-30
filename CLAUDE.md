# K3Flow – strona główna (projekt wizualny)

Aplikacja: Next.js w `web/` (przeczytaj `web/AGENTS.md` – ta wersja Next ma zmiany względem znanej).

## Sekcje: jedna sekcja = jeden komponent, widoczny w dwóch miejscach

Każda gotowa sekcja jest pokazywana w dwóch miejscach:

- na **całej stronie** – `web/src/app/page.tsx` (`/`), w kolejności z propsa `sections` w `SiteFrame`: Hero, Usługi,
  Realizacje, Opinie, Jak działamy, O nas, FAQ, Kontakt, Stopka;
- na **osobnym podglądzie sekcji** – własny adres, np. `/hero`, `/uslugi`.

**Zasada: zmiana w sekcji ma zawsze działać w obu miejscach naraz.** Niezależnie od tego, czy prośba dotyczy
podglądu sekcji (np. „zmień coś w /uslugi”), czy sekcji na `/` – zmieniamy jeden wspólny komponent, a nie jedno
z miejsc.

Jak to utrzymać:

- Treść, wygląd i zachowanie sekcji żyją tylko w jej komponencie i stylach w `web/src/components/<sekcja>/`.
  Obie strony tylko go wstawiają – nie kopiujemy znaczników ani stylów sekcji do `page.tsx`.
- Obie strony wstawiają sekcję przez jej rozdział z `web/src/components/strona/Rozdzialy.tsx` (sekcja z kolorowym tłem,
  falą w Opiniach i O nas, zaproszeniem pod Opiniami), zawsze w środku `<Rozdzialy>`. Tam są też importy stylów sekcji.
- Wspólny wygląd strony (od 2026-12-29: tła rozdziałów, tytuły z kropką, wejścia, poprawki na telefon) jest
  w `web/src/components/strona/strona.css`. To nakładka na style sekcji i ma przed nimi pierwszeństwo, więc przy zmianie
  wyglądu sekcji sprawdź najpierw, czy nie ustawia tego ten plik.
- Granatowe karty ze wstęgą (od 2026-12-30): odpowiedź w FAQ i formularz w Kontakcie mają jeden wspólny wygląd
  w `web/src/components/strona/granat.css` – zmiana tam zmienia obie. Tło rozdziału „rozmowa” (`--home-talk`) jest też
  w `iteracja4/naglowek.css`; zmieniaj je razem.
- Przejścia między sekcjami (od 2026-12-30, tylko na `/`): mocne kolory – Usługi, Opinie, O nas – nasuwają się na
  poprzednią sekcję, która staje i ciemnieje; jasne sekcje przyjeżdżają zwyczajnie i mają większy odstęp na dole
  (`--home-end`), żeby następna nie wjeżdżała od razu. Bez zatrzymywania przewijania (odrzucone 2026-12-30). Wszystko
  w `web/src/components/strona/nasuwanie.css`. Nowy rozdział dostaje `home-dark` / `home-blue` albo `home-light`, na zmianę.
  Poprzednią sekcję trzyma `position: sticky`, nie animacja od przewijania – z animacją treść skakała pod palcem
  i kółkiem myszy; wysokości podaje `PinHeights.tsx`.
- Od 2026-12-23 każda sekcja ma jedną, wybraną wersję – pozostałe warianty i ich przełączniki są usunięte (kopia sprzed
  usunięcia: ref git `refs/kopie/przed-usunieciem-wariantow`).
- Nowe warianty do porównania: wybór zapisujemy w adresie (`?…=`) i w localStorage, wybrany pokazuje się także na `/`,
  a pasek przełączników jest tylko w podglądzie i ma atrybut `data-variant-bar` (chowa go skrót H). Po wyborze
  zostawiamy zwycięzcę, a resztę razem z paskiem usuwamy.
- Jeśli zmiana ma dotyczyć tylko jednego miejsca, zrób ją w podglądzie albo w `page.tsx` świadomie, nazwij to
  w odpowiedzi i zapytaj, czy na pewno.
- Nagłówek sekcji (tytuł, a pod nim opis) oznacz atrybutem `data-head` – dostaje wspólne wejście nagłówków
  „Odsłonięcie” (`web/src/components/section-head/`, działa na `/` i w podglądach).
- Efekty najechania (`:hover`) piszemy tylko w `@media (hover: hover) and (pointer: fine)`, a na dotyk dajemy krótkie
  `:active` w `@media (hover: none), (pointer: coarse)` – inaczej na telefonie podświetlenie zostaje po dotknięciu.
- Dołączając nową sekcję do `/`: wydziel ją jako komponent (jeśli jeszcze nie jest), dodaj jej rozdział w
  `Rozdzialy.tsx`, użyj go w podglądzie i w `page.tsx`, dopisz ją do tabeli niżej.

| Sekcja | Komponent | Podgląd | Na `/` |
| --- | --- | --- | --- |
| Hero | `HomeHero` w `components/iteracja4/Hero.tsx` (rama: `SiteFrame.tsx`; przycisk „Skos” bez poświaty: `CtaButton.tsx`; spokojna wstęga: `RibbonWide.tsx`, na telefonie w pionie, do 600 px, ukośna i węższa – `LAYOUT.phone`; kształt, kolory i `LAYOUT` w `ribbonConfig.ts`; silnik `ribbonEngine.ts` (samo WebGL, bez three.js) jest wpisany w HTML, żeby wstęga ruszała razem z tekstem także na wolnym telefonie – nie może używać niczego spoza swojej funkcji; obraz pierwszej klatki – `RibbonPoster.tsx` – tylko bez WebGL lub JS, po zmianie kształtu wstęgi trzeba zapisać go od nowa; logo „Digital Agency”: `Logo.tsx`; menu do 900 px na pełny ekran, linki z prawej, w pionie na środku nad kontaktem: `MobileMenu.tsx`; nagłówek chowa się przy przewijaniu w dół i wraca przy ruchu w górę: `useHeaderScroll.ts`; nad treścią to półprzezroczyste „Szkło” w kolorze sekcji: `naglowek.css`, `useHeaderTone.ts`) | `/hero` | tak |
| Usługi | `UslugiSection` w `components/uslugi/Uslugi.tsx` (trzy karty stałego rozmiaru „Pełne zdjęcie”: zdjęcie na całą kartę, na rozmytym dole nazwa, opis i przycisk „Skos” z prawej – `PhotoCard.tsx`, rysunki zastępcze `Scene.tsx`; do 700 px jedna pod drugą) | `/uslugi` | tak |
| Jak działamy | `JakDzialamy` w `components/jak-dzialamy/JakDzialamy.tsx` (lista z cyframi 01–06; zdjęcia bez napisów; do 900 px szerokości lub 560 px wysokości zamiast listy i zdjęć stos kart, które nasuwają się na siebie przy przewijaniu – zdjęcie z prawej, a na telefonie, do 600 px, pod tekstem: `Stack.tsx`) | `/proces` | tak |
| Realizacje | `RealizacjeSection` w `components/realizacje/Realizacje.tsx` (duża scena z MacBookiem i iPhone’em, obok lista na całą wysokość, ekrany przełączają się jak Cmd+Tab w macOS: `SwitchDevices` w `Devices.tsx`; do 900 px zamiast sceny karty przesuwane palcem z licznikiem, najwyżej 5 – `StageSwipe`, a do 600 px jeden telefon, w którym przełączają się ekrany – `PhoneSwitch`) | `/realizacje` | tak |
| Opinie | `OpinieSection` w `components/opinie/Opinie.tsx` (karuzela: 5 pełnych kart jedzie samo w pętli, staje po najechaniu, można przeciągać myszą i palcem, bez przycisków strzałek; do 640 px cytat skrócony do 4 linii z „Czytaj więcej”; bez oceny Google i linków do realizacji) | `/opinie` | tak |
| O nas | `OnasSection` w `components/onas/Onas.tsx` (siatka: wstęp, 4 osoby, „Więcej o zespole”; po najechaniu niebieski gradient z ziarnem i małą, obniżoną białą poświatą; do 900 px osoby w siatce 2×2 z równymi kafelkami, a karta „Więcej o zespole” na całą szerokość pod nimi, do 560 px LinkedIn w rogu zdjęcia; na `/` między Jak działamy a FAQ) | `/o-nas` | tak |
| FAQ | `FaqSection` w `components/faq/Faq.tsx` (lista pytań i obok scena z odpowiedzią na granatowej karcie ze wstęgą; bez numerów przy pytaniach, same strzałki bez kółek (`ArrowNav.tsx`, wspólne z Realizacjami) stoją w miejscu, bo scena rezerwuje wysokość najdłuższej odpowiedzi; do 960 px zamiast sceny odpowiedź rozwija się pod pytaniem, a kliknięte pytanie nie zmienia miejsca na ekranie – `scrollQuietly` w `useHeaderScroll.ts`) | `/faq` | tak |
| Kontakt | `KontaktSection` w `components/kontakt/Kontakt.tsx` (z prawej formularz na granatowej karcie ze wstęgą, jak w FAQ; wystarczy e-mail albo telefon; pola z ciemniejszą linią pod spodem; do 600 px e-mail i telefon to przyciski „Zadzwoń” i „Napisz”) | `/kontakt` | tak |
| Stopka | `FooterSection` w `components/footer/Footer.tsx` (wstęga: jasna karta z wstęgą z hero; od 900 px logo i kolumny linków w jednym rzędzie; na telefonie, do 700 px, od krawędzi do krawędzi, linki po 44 px; mieści się na ekranie poza najmniejszymi telefonami, np. 320×568, i telefonem w poziomie; link do sekcji przenosi do niej też fokus – `focusSection` w `parts.tsx`; rok zmienia się sam; profile i podstrony prawne mają na razie adres `#` – TODO w `data.ts`) | `/footer` | tak |
