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
  ma się pokazywać także na `/` (np. Usługi: `UslugiSection` czyta wariant zapisany na `/uslugi`). Wybór zapisujemy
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
| Hero | `HomeHero` w `components/iteracja4/Hero.tsx` (rama: `SiteFrame.tsx`; warianty przycisku i ruchu wstęgi wybierane na `/hero`) | `/hero` | tak |
| Usługi | `UslugiSection` w `components/uslugi/UslugiPageClient.tsx` | `/uslugi` | tak |
| Jak działamy | `JakDzialamy` (z `bare`) w `components/jak-dzialamy/JakDzialamy.tsx` | `/proces` | tak |
| Realizacje | `RealizacjeSection` w `components/realizacje/RealizacjePageClient.tsx` | `/realizacje` | tak |
