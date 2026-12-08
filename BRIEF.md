# BRIEF – landing page [Nazwa]

> Wersja robocza do pracy w Claude Code (Hallmark → implementacja).
> Wszystko w nawiasach kwadratowych to placeholder do uzupełnienia. **Niczego nie wymyślaj:** brakujące dane zostaw jako `[placeholder]`.

---

## 1. Kim jesteśmy i po co jest ta strona

- **Firma:** studio software'owe założone przez zespół inżynierów oprogramowania.
- **Usługi na start (w tej kolejności):**
  1. Strony internetowe
  2. Sklepy internetowe
  3. Systemy rezerwacji (nasz autorski system)
  4. Asystenci AI (np. czatbot odpowiadający na najczęstsze pytania)
  5. Automatyzacje
- **Później dojdą:** oprogramowanie na zlecenie oraz marketing cyfrowy (social media, SEO, Google Ads, Meta Ads). Strona ma być gotowa na rozbudowę o kolejne usługi.
- **Dla kogo:** lokalne firmy usługowe (salony, gabinety, warsztaty itp.) oraz firmy średniej wielkości.
- **Cel landing page'a:** zrobić wrażenie w pierwszych sekundach (hook) i doprowadzić do **umówienia bezpłatnej konsultacji**. To jest jedyne główne CTA na stronie.
- **Język:** tylko polski. Wersja angielska to plan na ok. 2028 rok (nie projektujemy jej teraz, ale nie blokujmy jej architekturą).

## 2. Charakter strony

- Biznesowa i czytelna. W kilka sekund ma być jasne, co robimy i dla kogo.
- Płynne, dopracowane animacje, które **nie przytłaczają**. Mniej efektów, za to lepszych.
- Bez „miliona rzeczy”: każda sekcja musi mieć powód, żeby istnieć.
- **Nie może wyglądać jak generyczna strona zrobiona przez AI.** Szczegóły w liście „Czego unikać” niżej.
- Treści (teksty, ceny, nazwy, realizacje, opinie) uzupełniamy po zaprojektowaniu, więc w projekcie mają być wyraźne placeholdery.

### Jak pilnujemy, żeby nie było AI slopu

- **Przy projektowaniu użyj skilla `frontend-design` od Anthropic.** Zawiera wytyczne, jak projektować interfejsy, które nie wyglądają szablonowo. W czacie Claude jest dostępny jako skill. Jeśli pracujesz w innym środowisku (np. Claude Code), najpierw sprawdź, czy jest zainstalowany.
- Skill to wskazówki, a nie automatyczna blokada, więc **obowiązuje też lista „Czego unikać” poniżej.**
- Przed oddaniem każdej koncepcji projektujący sprawdza ją punkt po punkcie z tą listą.
- Na etapie oceny tę samą listę dostaje **niezależny agent**, który nie widział procesu projektowania i ocenia tylko screenshoty gotowych koncepcji. Każdy punkt listy, którego koncepcja nie spełnia, to błąd do poprawki.

### Czego unikać

**Wygląd**
- [ ] Gradienty (zwłaszcza fioletowo-niebieskie) jako tło całych sekcji albo całej strony.
- [ ] Karty z kolorowym paskiem z lewej strony.
- [ ] Emoji jako ikony albo ozdobniki.
- [ ] Ikonka w kółku nad każdym nagłówkiem, tylko dlatego, że „tak się robi”.
- [ ] Świecące obwódki, neonowe poświaty, „glassmorphism” użyty wszędzie.
- [ ] Ten sam zaokrąglony róg i ten sam miękki cień na każdym elemencie.
- [ ] Domyślna typografia bez decyzji (jeden generyczny font na wszystko, brak hierarchii).
- [ ] Abstrakcyjne „AI” grafiki: blob 3D, sieci neuronowe, świecące kule, roboty.
- [ ] Ciemny motyw z neonami tylko dlatego, że to „firma technologiczna”.
- [ ] Szary tekst na szarym tle, kontrast poniżej 4,5:1.

**Układ**
- [ ] Szablon „hero → 3 kafelki z ikoną, tytułem i opisem → CTA → stopka”.
- [ ] Wszystko wyśrodkowane i każda sekcja w tym samym rytmie.
- [ ] Siatka trzech identycznych kart jako odpowiedź na każdą sekcję.
- [ ] Pas z logotypami klientów, których nie mamy.
- [ ] Kilka konkurujących ze sobą przycisków CTA w jednym widoku.

**Treść**
- [ ] Puste hasła: „innowacyjne rozwiązania cyfrowe”, „kompleksowe usługi”, „przenosimy Twój biznes na wyższy poziom”, „odblokuj potencjał”.
- [ ] Wymyślone liczby i statystyki („500+ projektów”, „99% zadowolonych klientów”).
- [ ] Wymyślone opinie, nazwiska, logotypy i realizacje.
- [ ] Lorem ipsum zamiast oznaczonych placeholderów `[…]`.
- [ ] Tekst, który pasowałby do dowolnej agencji. Ma być konkretnie o nas i naszych klientach.

**Ruch**
- [ ] Każdy element wjeżdża tym samym „fade-up” przy przewijaniu.
- [ ] Animacje bez celu i parallax w każdej sekcji.
- [ ] Brak wersji dla `prefers-reduced-motion`.
- [ ] Efekty, które spowalniają ładowanie strony.

**Jakość i użyteczność**
- [ ] Hover, który tylko zmienia kolor, w miejscach, gdzie interakcja powinna coś znaczyć.
- [ ] Brak widocznego stanu focus przy nawigacji klawiaturą.
- [ ] Strona, która na telefonie jest tylko ściśniętą wersją desktopu.
- [ ] Elementy klikalne mniejsze niż 44 px na telefonie.

*Listę uzupełniamy o własne obserwacje.*

### Zdjęcia

Dotyczy wszystkich kierunków.

- Strona ma mieć **dużo prawdziwych zdjęć**: naszych projektów, zespołu przy pracy, spotkań z klientami. To jeden z najmocniejszych sposobów, żeby strona nie wyglądała na wygenerowaną przez AI.
- Wszędzie, gdzie uważasz, że powinno być zdjęcie, wstaw **placeholder**: prostokąt w docelowych proporcjach z podpisem, co ma przedstawiać zdjęcie i w jakim kadrze, np. `ZDJĘCIE: zespół przy tablicy z rozpisanym projektem, kadr poziomy 3:2`.
- **Żadnych zdjęć stockowych ani wygenerowanych przez AI.**
- Podpisy placeholderów mają być na tyle konkretne, żeby po iteracji 1 dało się z nich zrobić listę ujęć na sesję zdjęciową.

## 3. Kierunki wizualne

Powstają trzy koncepcje, po jednej na każdy kierunek. Projektowanie odbywa się w dwóch iteracjach.

### Iteracja 1 (obecna): szerokie poszukiwanie

Strona ma zawierać następujące sekcje:

1. **Header**
2. **Hero**
3. **Jak działamy:** wytłumaczenie w krokach, jak po kolei wygląda współpraca z nami
4. **Projekty:** nasze realizacje jako dowód umiejętności
5. **Usługi:** co oferujemy (lista usług w sekcji 1)
6. **Opinie klientów (testimonials)**
7. **O nas**
8. **Kontakt**
9. **Footer**

**W iteracji 1 we wszystkich trzech kierunkach dowolne są:** kolejność sekcji, dodanie sekcji spoza listy (jeśli ma uzasadnienie) oraz sposób pokazania każdej sekcji. Header na górze i footer na dole zostają. Każdą dodatkową sekcję trzeba uzasadnić jednym zdaniem.

**Iteracja 1 jest w pełni dopracowana wizualnie:** każda koncepcja to kompletna strona ze wszystkimi sekcjami zaprojektowanymi szczegółowo (typografia, kolory, odstępy, karty, stany hover, animacje tam, gdzie da się je pokazać). Wizualizacje mają być na tyle dokładne, żeby można było się z nich inspirować przy tworzeniu sekcji 4.

### Iteracja 2: dopracowanie

Po iteracji 1 zapisujemy wnioski (co bierzemy, co odrzucamy) i na ich podstawie powstaje sekcja 4 „Struktura strony”. Wtedy:

- **Kierunek 1** trzyma się sekcji 4 **dokładnie**: sekcje, kolejność, układ elementów i animacje. Zmienia tylko warstwę wizualną.
- **Kierunki 2 i 3** zachowują sekcje z sekcji 4, ich kolejność i cel, ale **sposób pokazania każdej sekcji jest dowolny**.

---

### Kierunek 1: „Creative Engineering Studio”

**Zasada:** w iteracji 1 forma i kolejność sekcji są dowolne, jak w pozostałych kierunkach. W iteracji 2 kierunek trzyma się sztywno sekcji 4.

**Idea:** charakter TWO 26 połączony z surowym stylem software'owym (neo-brutalism / engineering-led design). Strona ma wyglądać jak surowy dokument techniczny połączony z plakatową typografią. Ma dawać wrażenie studia, które nie tylko dobrze wygląda, ale dowozi twardy kod i mierzalne wyniki. Zamiast miękkich ilustracji i pasteli: surowość, precyzja i dane.

**Referencja: TWO 26**
- Link: `[link do TWO 26]`
- Screenshot: `inspiracje/kierunek1-two26.png`
- **Bierzemy (to, co widać na screenie):**
  - ogromny, ciasno złożony nagłówek wersalikami w kolorze akcentu, na dwie linie, zajmujący prawie całą szerokość ekranu,
  - czarne pigułki z białym tekstem „naklejone” na nagłówek, lekko obrócone (ok. −5° do +5°), częściowo zachodzące na litery, rozrzucone w różnych miejscach nagłówka,
  - header: pojedyncze linki w osobnych jasnych pigułkach po lewej, logo na środku, godziny pracy po prawej, czarny przycisk CTA w pigułce z okrągłą ikoną strzałki w kolorze akcentu,
  - godziny pracy w headerze, czyli ludzki, konkretny sygnał dostępności (pasuje do firm lokalnych),
  - dużo pustego tła wokół nagłówka i odważna skala.
- **Nie bierzemy:** różowego tła, pasteli, rysunkowych postaci z tabliczkami, odręcznych pomarańczowych pętli po bokach ekranu, ich tekstów i logo.

#### Paleta: ciepły papier + surowy terminal

| Rola | Kolor | Użycie |
|---|---|---|
| Tło bazowe | `#F4F2ED` (ciepły off-white, surowy papier) | główne tło |
| Tło alternatywne | `#ECEAE4` (jasny beton) | opcjonalnie, np. do odróżnienia sekcji |
| Akcent | `#FF4D00` (ostry pomarańcz, cynober) | **oszczędnie:** najważniejsze akcenty, statusy LIVE, linie w animacjach ASCII |
| Tekst i obramowania | `#111111` (głęboka, techniczna czerń) | tekst, pigułki, mocne linie |
| Linie siatki | `#D6D3CB` | cienkie linie 1 px (hairlines) dzielące sekcje jak w arkuszu danych |

**Ograniczenia kontrastu (obowiązkowe):**
- `#FF4D00` na tle `#F4F2ED` ma kontrast **2,97:1**, czyli nie przechodzi nawet dla dużego tekstu (minimum 3:1). **Nie używać go jako koloru tekstu.** Służy do linii, kropek statusu, podświetleń i wypełnień.
- Gdy pomarańczowy musi być tekstem, użyj ciemniejszego odcienia: `#C93C00` na `#F4F2ED` (4,55:1) albo `#B83600` na `#ECEAE4` (4,9:1).
- Ogromny nagłówek w kolorze akcentu (jak w TWO 26) ma być w odcieniu `#EE4700`: 3,39:1 na `#F4F2ED`, co wystarcza dla tekstu od 24 px wzwyż, a wizualnie jest prawie nieodróżnialne od `#FF4D00`.
- Przycisk z pomarańczowym tłem ma **czarny tekst** (5,68:1), a nie biały (3,33:1, nie przechodzi).
- Linie `#D6D3CB` są tylko dekoracyjne. Obramowania pól formularza muszą być ciemniejsze (min. 3:1 względem tła).

#### Typografia i pigułki z danymi

- **Nagłówki (display):** bardzo masywny, zwarty bezszeryfowy font, wielkie litery. Kandydaci: Space Grotesk, Syne, Archivo Black (wybrać jeden).
  - Sprawdzić polskie znaki w wersalikach: przy bardzo ciasnej interlinii ogonki i kreski w Ą, Ę, Ś, Ż, Ć, Ń mogą nachodzić na linię wyżej.
- **Dane i etykiety (monospace):** JetBrains Mono albo IBM Plex Mono.
- **Pigułki:** czarne, `border-radius: 4px` (a nie pełne zaokrąglenie), font monospace, treść w nawiasach kwadratowych. Zawierają konkretne metryki.
  - Styl, o który chodzi: `[ 99.98% UPTIME ]`, `[ LATENCY: <40ms ]`, `[ SHIPPED IN 3 WEEKS ]`.
  - **Ważne:** to przykłady stylu, a nie treść. Na stronie mogą być tylko prawdziwe, zmierzone dane z naszych projektów. Do czasu ich zebrania w projekcie są placeholdery, np. `[ WDROŻONE W [X] TYG. ]`, `[ UPTIME: [X]% ]`.
  - Do decyzji: etykiety po polsku (spójnie z resztą strony) czy po angielsku (jako techniczny styl).
  - Maksymalnie 2–3 pigułki w hero. Więcej to już szum danych.

#### Ilustracje zastępujemy: animacje ASCII + Proof of Skill

| Element w TWO 26 | Odpowiednik u nas |
|---|---|
| Odręczne pętle po bokach ekranu | **Interaktywne pole ASCII** w tle albo po bokach: subtelna, płynąca fala ze znaków `.,-~:;=!*#$@`, reagująca na ruch kursora lub przewijanie. W spoczynku jasnoszara, pod kursorem zapala się na pomarańczowo (`#FF4D00`). |
| Ilustracje postaci z tabliczkami | **Surowe karty wdrożeń (Proof of Skill):** ostre, bez ramki albo z cienką linią 1 px. Zawierają zrzuty ekranu działającego produktu, wideo z interfejsu w pętli albo zdjęcie urządzenia lub zespołu przy pracy, opatrzone twardymi danymi. |

**Gdzie to się pojawia na stronie:**
- Pole ASCII jest tłem hero.
- Karty Proof of Skill to forma kart w sekcji Projekty.
- Pole ASCII na telefonie reaguje na dotyk albo przewijanie, przy `prefers-reduced-motion` jest statyczną klatką. Renderowane na canvasie, z ograniczoną liczbą klatek i zatrzymywane poza ekranem.

#### Czego unikać w tym kierunku

- [ ] Brutalizm jako wymówka dla nieczytelności. Oferta nadal ma być jasna w 5 sekund.
- [ ] Pomarańczowy wszędzie. Ma być rzadkim, mocnym akcentem.
- [ ] Udawane okna terminala i fragmenty kodu wstawione tylko jako dekoracja.
- [ ] Wymyślone metryki w pigułkach.

---

### Kierunek 2: „Light Editorial Engineering” (wolna interpretacja sekcji)

**Zasada:** w iteracji 1 pokazuje sekcje z listy, a kolejność i forma są dowolne. W iteracji 2 zachowuje sekcje z sekcji 4, ich kolejność i cel, a sposób pokazania każdej sekcji jest dowolny.

**Idea:** stylistyka i układ AW Media połączone z duchem software house'u (animacje ASCII, twarde metryki, proof of skill, zdjęcia realnych projektów i pracy), a całość na jasnym, czystym tle. Efekt ma być bardzo czytelny, nowoczesny i lekki w odbiorze, ale wciąż techniczny i dowodzący kompetencji.

**Referencja: AW Media**
- Link: https://awmedia.marketing/
- Screenshot: `[kierunek2-awmedia.png]`
- **Bierzemy:** pływający pasek nawigacji w pigułce na górze, mały badge nad nagłówkiem, mocne wycentrowane hasło, konkretny podtytuł, CTA pod spodem, pływający wskaźnik statusu w rogu.
- **Nie bierzemy:** ciemnego tła i zdesaturowanego zdjęcia pod hero, ich tekstów i haseł (nagłówek nie może przypominać „Designed properly. Built faster.”).
- **Referencja kolorystyczna:** paleta Pantone, `inspiracje/kierunek2-paleta-pantone.png` (Coconut Milk 11-0608 TCX, Riverside 17-4028 TCX, Orange Tiger 16-1358 TCX).

#### Kolorystyka i siatka: jasno zamiast mroku

| Rola | Kolor | Użycie |
|---|---|---|
| Tło główne | `#FAFAFA` lub `#F5F5F3` | jasny, lekko złamany off-white, przyjemniejszy niż czysta biel, dobry pod czarną typografię i ASCII |
| Pływające pigułki i karty | `#FFFFFF` + ramka `1px solid rgba(17, 17, 17, 0.12)` | nawigacja, badge nad nagłówkiem, przyciski, karty: lekko i precyzyjnie |
| Tekst główny | `#0A0A0A` | nagłówki i treść |
| Tekst opisów | `#52525B` (neutralny grafit) | opisy, podpisy (7,4:1 na `#FAFAFA`) |
| Akcent | `#4867E2` (Riverside, kobaltowy błękit) | **jedyny akcent:** kluczowe słowa, metryki, aktywne znaki ASCII, przycisk główny |
| Powierzchnia dodatkowa | `#EAE8DB` (Coconut Milk) | tło ramek ze zdjęciami, diagramów ASCII albo pojedynczych sekcji dla zmiany rytmu |

**Wybór akcentu:** z palety Pantone bierzemy błękit Riverside jako jedyny akcent. Odróżnia ten kierunek od kierunku 1 (pomarańcz) i kierunku 3 (zieleń), więc koncepcje da się porównać. Pomarańcz Orange Tiger pomijamy, bo to świat kierunku 1. Wartości HEX są odczytane ze screena palety, więc są przybliżone.

**Ograniczenia kontrastu (obowiązkowe):**
- `#4867E2` na `#FAFAFA` ma 4,66:1, a biały tekst na `#4867E2` 4,87:1. Akcent działa więc jako tekst i jako tło przycisku z białym napisem.
- Na powierzchni `#EAE8DB` błękit ma tylko 3,96:1, więc tam tylko tekst od 24 px wzwyż albo elementy graficzne. Drobny tekst na tej powierzchni ma być czarny lub grafitowy.

#### Hero w stylu AW Media + software house

Wycentrowany, czytelny szkielet z AW Media, wypełniony treścią inżynierską:

- **Pływająca nawigacja:** biała lub półprzezroczysta kapsułka u góry ekranu. Po lewej prosty znak/logo, w środku linki, po prawej czarny przycisk CTA.
- **Badge nad nagłówkiem:** mała jasna pigułka z cienką ramką i tekstem monospace, np. `STRONY • SKLEPY • REZERWACJE • AI`.
- **Nagłówek:** wyśrodkowany, wyrazisty bezszeryfowy font w głębokiej czerni (np. Inter Display, Geist albo Space Grotesk).
- **Podtytuł:** jedno krótkie, rzeczowe zdanie o tym, co budujemy i dla kogo. Bez ogólników.
- **Przyciski:** jeden mocny przycisk główny („Umów bezpłatną konsultację”) i jeden drugorzędny w formie obramowanej pigułki (np. „Zobacz projekty”).
- **Widget statusu w lewym dolnym rogu:** w stylu AW Media, z konkretnym sygnałem dostępności albo podglądem metryk, np. `● Wolne terminy: [miesiąc]`. Musi pokazywać prawdziwy stan.

**Dopasowanie do reszty briefu:**
- Strona jest tylko po polsku, więc wszystkie teksty (nawigacja, badge, nagłówek, przyciski, widget) są po polsku. Angielskie przykłady z opisu kierunku traktujemy tylko jako ton.
- Linki w nawigacji prowadzą do sekcji, które są na stronie (np. Projekty, Usługi, O nas). Nie dodajemy pozycji do sekcji, których nie ma (np. „Benchmarks”).
- Badge mówi o usługach, które oferujemy teraz. Oprogramowanie na zlecenie dojdzie później.

#### Animacje ASCII na jasnym tle

Na jasnym tle ASCII nie wygląda jak „hakerski terminal z filmu”, tylko jak precyzyjna grafika generatywna albo mapa techniczna.

- **Subtelne pole w tle hero:** jasnoszare znaki (`·`, `+`, `:`, `×`) ułożone w równą siatkę. Ruch kursora delikatnie je zagęszcza albo zmienia na ciemniejsze lub akcentowe wokół wskaźnika.
- **Diagramy przepływu w ASCII:** w sekcji „Jak działamy” schemat ze znaków ASCII z animowanym wskaźnikiem ruchu.
  - Schemat pokazuje **proces współpracy z klientem**, a nie architekturę systemu, bo nasi odbiorcy to głównie firmy lokalne i średnie. Np. `[ Rozmowa ] ──▶ [ Projekt ] ──▶ [ Wdrożenie ] ──▶ [ Wsparcie ]`.
  - Schemat architektury (np. `[Klient] ──▶ [API] ──▶ [Kolejka]`) może się pojawić w opisie konkretnej realizacji.
- Na telefonie i przy `prefers-reduced-motion`: statyczna siatka bez reakcji na kursor.

#### Zdjęcia i Proof of Skill

Zamiast ilustracji i pustych obietnic: konkretne dowody działania.

- **Prawdziwe zdjęcia zamiast ilustracji:** ostre kadry ze stanowisk pracy, spotkań projektowych, tablic z rozpisaną architekturą albo sprzętu. Bez ciężkiego przyciemniania, w czystych ramkach z krótkim podpisem technicznym, np. `RYS. 01 · PRZEGLĄD ARCHITEKTURY`. Do czasu sesji zdjęciowej: oznaczone placeholdery.
- **Karty projektów z twardymi danymi:** każda realizacja łączy czysty zrzut ekranu albo kadr z działania systemu z krótkim blokiem metryk w monospace (czas wdrożenia, spadek opóźnień, oszczędność kosztów, wzrost konwersji). Widać efekt, a nie tylko wygląd.
- Metryki tylko prawdziwe i zmierzone. Do tego czasu placeholdery `[wynik]`.

#### Czego unikać w tym kierunku

- [ ] Kopiowania AW Media 1:1. Bierzemy wzorce układu, a nie ich wygląd ani teksty.
- [ ] Wszystkiego wyśrodkowanego. Wycentrowane jest hero, a dalsze sekcje potrzebują własnego rytmu (patrz „Czego unikać” w sekcji 2).
- [ ] Za dużo pigułek. Pigułka to nawigacja, badge i przycisk drugorzędny, a nie każdy element.
- [ ] Zdjęć stockowych udających nasz zespół.

### Kierunek 3: „Modular Systems & Precision Engineering” (wolna interpretacja sekcji)

**Zasada:** w iteracji 1 pokazuje sekcje z listy, a kolejność i forma są dowolne. W iteracji 2 zachowuje sekcje z sekcji 4, ich kolejność i cel, a sposób pokazania każdej sekcji jest dowolny.

**Idea:** ciemny minimalizm w innym wydaniu niż AW Media. Zamiast mrocznej fotografii z biura: architektoniczny chłód, powtarzalna forma przestrzenna i rytmiczna, trójczłonowa typografia. Połączone ze stylem software house'u (animacje ASCII, zdjęcia realnych wdrożeń, twarde dane) daje wizerunek zespołu, który buduje powtarzalne, skalowalne systemy od początku do końca.

**Referencja: Fragment**
- Link: `[link do Fragment]`
- Screenshot: `[kierunek3-fragment.png]`
- **Bierzemy:**
  - głęboką czerń z metalicznym połyskiem,
  - motyw sekwencji zaokrąglonych, lekko wygiętych tafli (srebro, grafit, czerń) układających się w płynny łuk po prawej stronie kadru,
  - rytm trójczłonowego nagłówka,
  - uporządkowaną nawigację: sygnet i nazwa po lewej, proste linki wielkimi literami po prawej,
  - wyważony dół hero: krótki opis po lewej, obok jasny, prostokątny przycisk z lekko zaokrąglonymi narożnikami.
- **Nie bierzemy:** ich haseł i tekstów (nagłówek nie może być tłumaczeniem „One designer. Clear direction. Complete execution.”), przełącznika języka EN / PL (strona jest na razie tylko po polsku).

#### Paleta i faktura: chłodny metal + kod

| Rola | Kolor | Użycie |
|---|---|---|
| Tło bazowe | `#070708` (głęboka czerń) | główne tło |
| Grafit | `#1C1D21` | powierzchnie, karty, subtelne przejścia |
| Srebro | `#8E9299` | tekst drugorzędny (6,4:1 na `#070708`), linie, metaliczne refleksy |
| Jasne srebro / biel | `#E5E7EB` | tekst główny, jasny przycisk (czarny tekst na nim: 16,3:1) |
| Jeden ostry akcent | `#22C55E` (zieleń statusu) | **tylko** statusy (np. `● NA PRODUKCJI`), aktywne węzły w animacjach ASCII i pojedyncze metryki |

- Gradienty grafitu i srebra naśladują szczotkowany metal albo szkło, ale **tylko na obiektach** (tafle, karty, łuk), a nie jako tło całych sekcji (patrz „Czego unikać” w sekcji 2).
- **Wybór akcentu:** zieleń, bo w świecie statusów oznacza „działa”, a każdy kierunek ma wtedy inny kolor (pomarańcz, kobalt, zieleń). Główną pracę wyróżniania robią tu srebro i biel, a zieleń pojawia się rzadko, żeby nie zrobił się z tego hakerski terminal.
- Kontrast jest dobry: zieleń ma 8,8:1 na `#070708` i 7,4:1 na `#1C1D21`, srebrny tekst drugorzędny 6,4:1.
- **Świadomy wyjątek od listy „Czego unikać”:** lista zakazuje „ciemnego motywu z neonami tylko dlatego, że to firma technologiczna”. Tutaj ciemne tło jest uzasadnione kierunkiem (architektoniczny chłód, metal). Warunek: akcent jest naprawdę rzadki, bez poświat i świecących obwódek.

#### Animacje ASCII zamiast statycznych tafli (albo jako ich warstwa)

- **Sekwencja ASCII w kształcie łuku lub fali:** powtarzalny wzór w układzie zbliżonym do łuku z Fragmentu, zbudowany ze znaków `█ ▓ ▒ ░ │ /`, zmieniający gęstość w zależności od pozycji kursora albo przewijania.
  - Font monospace musi mieć te znaki blokowe (np. JetBrains Mono), inaczej przeglądarka podmieni je na inny krój i wzór się rozjedzie.
  - **Propozycja:** łuk może się składać z **5 modułów, czyli naszych usług** (strony, sklepy, rezerwacje, AI, automatyzacje). Wtedy hero od razu pokazuje ofertę, a motyw „modułów” ma znaczenie, a nie tylko dekoracyjną funkcję.
- **Schemat działania w kolejnych sekcjach:** animacje ASCII pokazują kolejne etapy, podobnie jak trójczłonowe hasło akcentuje ciągłość od kierunku do pełnego wykonania.
  - W „Jak działamy” schemat pokazuje **proces współpracy z klientem** (Rozmowa → Projekt → Wdrożenie → Wsparcie), a nie pipeline CI/CD.
  - Schematy techniczne (architektura, przepływ danych, CI/CD) pasują do opisów konkretnych realizacji.
- Na telefonie i przy `prefers-reduced-motion`: statyczna klatka łuku.

#### Zdjęcia Proof of Skill i konkretne dane

Każdy moduł strony opiera się na twardych dowodach zamiast ilustracji i pustych obietnic.

- **Surowe zdjęcia i kadry z produkcji:** zdjęcia realnych wdrożeń, widoki interfejsów produkcyjnych, wykresy obciążenia, praca zespołu. Oprawione w chłodne, cienkie ramki 1 px, przypominające moduły z głównego kadru.
- **Twarde dane przy każdym projekcie:** obok albo pod zdjęciem zwięzły blok w monospace z konkretnymi liczbami.
  - Liczby dobieramy pod klienta. Dla firm lokalnych: np. liczba rezerwacji online, czas ładowania strony, mniej telefonów. Dla średnich firm: także czas odpowiedzi API, wolumen danych, koszty infrastruktury.
  - Tylko prawdziwe, zmierzone dane. Do tego czasu placeholdery `[wynik]`.
- **Trójczłonowy rytm w hasłach:** nagłówek i ważne hasła budowane z trzech krótkich członów. Teksty po polsku, np. w stylu „Jeden zespół. Od projektu do wdrożenia. Wyniki, które widać.” (to szkic do dopracowania).

#### Czego unikać w tym kierunku

- [ ] Ciemności jako „bo tak wygląda tech”. Chłód ma być elegancki, a nie hakerski.
- [ ] Neonowych poświat, świecących obwódek, akcentu w wielu miejscach naraz.
- [ ] Metalicznych gradientów na tłach całych sekcji.
- [ ] Języka zrozumiałego tylko dla programistów w miejscach, które czyta właściciel lokalnej firmy (hero, usługi, proces, kontakt).
- [ ] Odwzorowania łuku z Fragmentu 1:1. Bierzemy ideę powtarzalnej formy, a nie ich kompozycję.

## 4. Struktura strony

*Ta sekcja zostanie opracowana po pierwszej iteracji kierunków wizualnych, na podstawie wniosków z niej.*

## 5. Ruch i efekty

- **Mało efektów, za to dopracowanych:** każdy kierunek ma maksymalnie 2–3 momenty „wow” (np. animacja w tle hero, jedna interakcja w sekcji Projekty). Reszta to tylko subtelne wejścia elementów i stany hover/focus. Konkretne efekty dla finalnej wersji zostaną opisane w sekcji 4 po iteracji 1.
- Każda animacja ma wersję dla `prefers-reduced-motion`.
- Szybkość ma pierwszeństwo przed efektami. Sprzedajemy strony i SEO, więc nasza strona musi mieć dobre wyniki w Lighthouse i Core Web Vitals. Ciężkie efekty (np. animacje ASCII na canvasie, WebGL) ładują się leniwie i nie mogą blokować ładowania strony.
- Tokeny ruchu (czasy trwania, easingi) mają być częścią design systemu.

## 6. Technologia (implementacja)

- Planowany stos: React + Tailwind + shadcn/ui (framework, np. Next.js, do potwierdzenia).
- Animacje: Motion i/lub GSAP (ScrollTrigger przy poziomym scrollu). Atrament: WebGL/canvas (shader płynu), ładowany leniwie, z rezerwową wersją statyczną.
- Dostępność: semantyczne elementy, widoczny focus, kontrast min. 4,5:1 dla tekstu.

## 7. Otwarte kwestie

- [ ] Nazwa firmy i logo
- [ ] Teksty (nagłówki, opisy usług, O nas)
- [ ] Ceny (czy pokazujemy „od…”)
- [ ] Realizacje do pokazania (2–3 projekty, mogą być własne)
- [ ] Zdjęcie zespołu
- [ ] Ostateczny wybór fontów
- [ ] Źródło opinii (Google / Clutch)
- [ ] Framework (Next.js?)
