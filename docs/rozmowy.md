# Rezerwacje rozmów K3Flow

## Podgląd i testy

Uruchom aplikację [zgodnie z README](../README.md) w Node.js 22.17 lub nowszym. Używaj fikcyjnych danych.

[A · Kalendarz](http://localhost:3000/rozmowa?wariant=a) · [B · Panel](http://localhost:3000/rozmowa?wariant=b) · [C · Pełny ekran](http://localhost:3000/rozmowa?wariant=c)

Klawisz **H** ukrywa i przywraca pasek wariantów. Przeglądarka zapamiętuje wybór także na stronie głównej.
Wszystkie warianty korzystają z jednej bazy SQLite w `web/.data/rozmowy.sqlite`. Domyślnie wysyłka jest wyłączona.

W katalogu `web/` uruchom testy na tymczasowej bazie, bez wysyłania wiadomości.

```sh
node --experimental-strip-types --test tests/*.test.mjs src/lib/notifications/notifications.test.mjs
```

## Grafik i obsługa zgłoszeń

- Grafik obejmuje 14 dni od dziś, od poniedziałku do piątku z pominięciem polskich świąt. Strefa czasu to `Europe/Warsaw`.
- Rozmowy trwają 15 minut. Można je zacząć co pół godziny od 9:00 do 16:30, z co najmniej 30-minutowym wyprzedzeniem.
- Dodatkowe dni wolne wpisz w `K3FLOW_BLOCKED_DATES`, np. `2027-01-04,2027-01-05`. Istniejące rezerwacje pozostają ważne.
- Jeden numer może mieć jedną aktywną rezerwację lub prośbę o telefon. E-mail jest opcjonalny.
- Aby otworzyć [panel zespołu](http://localhost:3000/rozmowy-zespol), ustaw `K3FLOW_ADMIN_TOKEN` w `web/.env.local` i zrestartuj serwer. Po oddzwonieniu zamknij zgłoszenie w panelu.
- [API rezerwacji](../web/src/app/api/rozmowy/route.ts) używa `Idempotency-Key` przy ponowieniu zapisu i `If-Match` przy zmianach. Konflikt terminu zwraca 409, a nieaktualna wersja 412.

## SMS i e-mail

1. Skorzystaj z [wzoru konfiguracji](../web/.env.example). Ustaw osobne losowe klucze dla panelu i harmonogramu (min. 32 znaki każdy) oraz `K3FLOW_QUEUE_KEY` (64 znaki szesnastkowe).
2. Dla SMSAPI ustaw `SMSAPI_TOKEN` i zatwierdzonego nadawcę `SMSAPI_FROM`. Dla poczty OVH uzupełnij `K3FLOW_SMTP_*` i `K3FLOW_INBOX`. Kanały działają niezależnie.
3. Co minutę wywołuj `POST /api/rozmowy/cron` z nagłówkiem `Authorization: Bearer <K3FLOW_CRON_TOKEN>`.
4. Włącz `K3FLOW_NOTIFICATIONS=1` i zrestartuj serwer. Sprawdź zapis, zmianę i odwołanie na własnych danych. **To uruchamia rzeczywistą wysyłkę.**

Link w SMS-ie lub e-mailu pozwala zmienić termin, odwołać rozmowę lub wycofać prośbę o telefon. Bez wiadomości po zamknięciu formularza pozostaje kontakt pod numerem +48 518 094 521.

## Przed publikacją

- Ustaw `K3FLOW_ORIGIN=https://k3flow.pl` i skonfiguruj HTTPS. Wyklucz z logów ścieżki `/r/*`, nagłówki `Location`, `Authorization`, `Idempotency-Key` i dane formularza.
- Ustaw `K3FLOW_DB_PATH` poza katalogiem publicznym. Wszystkie procesy muszą używać jednej bazy na trwałym dysku tego samego hosta. Kopie zapasowe muszą uwzględniać WAL.
- Ogranicz dostęp do panelu i API zespołu. Ustaw limity żądań i kosztów wysyłki. Używaj `K3FLOW_CLIENT_IP_HEADER` tylko za zaufanym proxy, które nadpisuje ten nagłówek.
- Ustal czas przechowywania danych i kopii. Dodaj informację o prywatności. Formularz ujawnia, czy numer ma aktywne zgłoszenie, bez weryfikacji właściciela.
- Sekcja Kontakt to osobna makieta. Przed publikacją podłącz wysyłkę lub usuń pozorne potwierdzenie.
