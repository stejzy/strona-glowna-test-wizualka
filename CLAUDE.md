# K3Flow – strona główna (projekt wizualny)

Aplikacja: Next.js w `web/` (przeczytaj `web/AGENTS.md` – ta wersja Next ma zmiany względem znanej).

## Sekcje: jedna sekcja = jeden komponent, widoczny w dwóch miejscach

Każda gotowa sekcja jest pokazywana w dwóch miejscach:

- na **całej stronie** – `web/src/app/page.tsx` (`/`), w kolejności z propsa `sections` w `SiteFrame`;
- na **osobnym podglądzie sekcji** – własny adres, np. `/hero`, `/uslugi`.

**Zasada: zmiana w sekcji ma zawsze działać w obu miejscach naraz.** Niezależnie od tego, czy prośba dotyczy
podglądu sekcji (np. „zmień coś w /uslugi”), czy sekcji na `/` – zmieniamy jeden wspólny komponent, a nie jedno
z miejsc.

Jak to utrzymać:

- Treść, wygląd i zachowanie sekcji żyją tylko w jej komponencie i stylach w `web/src/components/<sekcja>/`.
  Obie strony tylko go wstawiają – nie kopiujemy znaczników ani stylów sekcji do `page.tsx`.
- Style sekcji importuje i podgląd, i `web/src/app/page.tsx`.
- W samym podglądzie zostaje tylko to, co służy do porównywania wariantów (paski przełączników itp.). Wybrany wariant
  ma się pokazywać także na `/` (np. Opinie: `OpinieSection` czyta wariant zapisany na `/opinie`). Wybór zapisujemy
  w adresie (`?…=`) i w localStorage; paski wariantów są tylko w podglądzie, nie na `/` (hero: `SiteFrame heroBars`
  tylko na `/hero`).
- Jeśli zmiana ma dotyczyć tylko jednego miejsca, zrób ją w podglądzie albo w `page.tsx` świadomie, nazwij to
  w odpowiedzi i zapytaj, czy na pewno.
- Nagłówek sekcji (tytuł, a pod nim opis) oznacz atrybutem `data-head` – dostaje wspólne wejście nagłówków
  „Odsłonięcie” (`web/src/components/section-head/`, działa na `/` i w podglądach).
- Dołączając nową sekcję do `/`: wydziel ją jako komponent (jeśli jeszcze nie jest), użyj go w podglądzie i w
  `page.tsx`, dopisz ją do tabeli niżej.

| Sekcja | Komponent | Podgląd | Na `/` |
| --- | --- | --- | --- |
| Hero | `HomeHero` w `components/iteracja4/Hero.tsx` (rama: `SiteFrame.tsx`; warianty przycisku, ruchu wstęgi, hovera linków, logo i menu mobilnego wybierane na `/hero`; logo: `LogoVariant.tsx`, domyślnie „Digital Agency”; menu do 900 px: `MenuPanel.tsx` + `MobileMenu.tsx`, 5 wariantów, adres `?panel=`, domyślnie 2 · Pełny ekran; nagłówek chowa się przy przewijaniu w dół i wraca przy ruchu w górę: `useHeaderScroll.ts`) | `/hero` | tak |
| Usługi | `UslugiSection` w `components/uslugi/UslugiPageClient.tsx` (trzy karty stałego rozmiaru, do 700 px jedna pod drugą; wygląd karty 1–2 wybierany na `/uslugi`, adres `?k=`, domyślnie 1 · Zdjęcie nad tekstem) | `/uslugi` | tak |
| Jak działamy | `JakDzialamy` w `components/jak-dzialamy/JakDzialamy.tsx` (lista z cyframi 01–06 albo bez, wybierana na `/proces`, adres `?j=`, domyślnie 1 · Z cyframi; zdjęcia bez napisów; do 900 px szerokości lub 560 px wysokości zamiast listy i zdjęć etapy ze scenkami połączone kropkowanym śladem – w każdym odstępie innym, raz w lewo, raz w prawo; od 600 px obrazek na zmianę z prawej i z lewej: `Road.tsx`) | `/proces` | tak |
| Realizacje | `RealizacjeSection` w `components/realizacje/RealizacjePageClient.tsx` (układ – domyślnie „Scena – maksimum”, urządzenia, przejście macOS/Windows, wygląd wybranej pozycji listy i napis przycisku wybierane na `/realizacje`; do 900 px zamiast sceny karty przesuwane palcem z licznikiem, najwyżej 5 – `StageSwipe` w `variants.tsx`) | `/realizacje` | tak |
| Opinie | `OpinieSection` w `components/opinie/OpiniePageClient.tsx` (7 wariantów do wyboru na `/opinie`, domyślnie 7 · Same opinie – karuzela: `AutoCarousel.tsx`, 5 pełnych kart jedzie samo w pętli, staje po najechaniu, można przeciągać i przesuwać strzałkami; do 640 px cytat skrócony do 4 linii z „Czytaj więcej”; bez oceny Google i linków do realizacji) | `/opinie` | tak |
| O nas | `OnasSection` w `components/onas/OnasPageClient.tsx` (9 wariantów i ich wersje wybierane na `/o-nas`; domyślnie 9 · Siatka z gradientem 9F – ziarno + mała, obniżona biała poświata; do 900 px osoby w siatce 2×2 z równymi kafelkami, a karta „Więcej o zespole” na całą szerokość pod nimi, do 560 px LinkedIn w rogu zdjęcia; na `/` między Opinie a FAQ) | `/o-nas` | tak |
| FAQ | `FaqSection` w `components/faq/FaqPageClient.tsx` (układ 1–5, wersja układu 3 i tło A–E wybierane na `/faq`; domyślnie 3 · Indeks, 3A · Otwarty split, A · Czyste) | `/faq` | tak |
| Kontakt | `KontaktSection` w `components/kontakt/KontaktPageClient.tsx` (wariant 1–4 i podwersje 1A–1C / 2A–2C wybierane na `/kontakt`; domyślnie 4 · Najlepsze) | `/kontakt` | tak |
| Stopka | `FooterSection` w `components/footer/FooterPageClient.tsx` (7 wariantów wybieranych na `/footer`, adres `?f=`; domyślnie 2 · Wstęga – cała mieści się na ekranie, na telefonie od krawędzi do krawędzi) | `/footer` | tak |
