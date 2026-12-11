import { Fragment, type CSSProperties } from "react";
import { getImageProps } from "next/image";
import { Geist, Inter_Tight } from "next/font/google";
import { BgVariantBar } from "./BgVariantBar";
import { DitherBackground } from "./DitherBackground";
import { Globe } from "./Globe";
import {
  DEFAULT_ACCENT,
  DEFAULT_BG,
  DEFAULT_CROSSES,
  DEFAULT_FONT,
  DEFAULT_LOGO_FONT,
  DEFAULT_NAV,
  DEFAULT_NAV_TEXT,
  DEFAULT_PHOTO,
  DEFAULT_RULE,
  PRE_PAINT_SCRIPT,
  DEFAULT_MARK,
  DEFAULT_ROWS,
  DEFAULT_HEADLINE,
  DEFAULT_INTRO,
  DEFAULT_GLASS,
  DEFAULT_CONTACT,
} from "./config";
import { IntroLoader } from "./IntroLoader";
import { Logo } from "./Logo";
import { MobileMenu } from "./MobileMenu";
import { NavScramble } from "./NavScramble";
import { OrbitTiles } from "./OrbitTiles";
import { OrbitTiles3D } from "./OrbitTiles3D";
import { Ribbon } from "./Ribbon";
import { StripesBackground } from "./StripesBackground";
import { TitleRotator } from "./TitleRotator";
import { WavesBackground } from "./WavesBackground";
import "./hero.css";
import "./hover.css";
import "./intro.css";

/** Wariant tytułu „Tworzymy” – frazy w drugim wierszu, po kolei (TitleRotator). */
// Podobnej długości (7,4–8,3 em), żeby na telefonie zawsze mieściły się w jednym wierszu (hero.css: .i3-rot).
const HEADLINE_PHRASES = ["strony internetowe", "aplikacje webowe", "automatyzacje AI", "systemy na miarę"];

const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin", "latin-ext"],
  weight: "variable", // wersja zmienna – grubość może płynnie przechodzić (hover linku „Zobacz ofertę”)
});

// Drugi krój do porównania (pasek: Czcionka, data-font="geist"); ładowany zawsze, żeby przełączenie było od razu.
const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin", "latin-ext"],
  weight: "variable",
});

const CROSS_ARM = 10; // zwykłe ramię (px)
const CROSS_INNER = 18; // ramię do wnętrza kolumny w kształcie „dłuższe do wnętrza”
const CROSS_CENTER = 14; // ramiona ku środkowi hero w kształcie „do środka” – delikatnie dłuższe
const CROSS_HALF = CROSS_INNER; // kwadrat SVG 36 × 36, przecięcie w jego środku (hero.css: .i3-cross)

/**
 * Znacznik „+” na przecięciu linii siatki. Trzy kształty, widoczny wybiera CSS po data-crosses (pasek: Krzyżyki):
 * - dłuższe do wnętrza – ramię ku środkowi kolumny 18 px, reszta 10 px; kolor czarny („ink”) albo akcentu („acc”)
 *   na przemian, w szachownicę (warianty „Czarne i niebieskie”, „Ciemne”);
 * - równe – wszystkie ramiona 10 px („Równe”, „Równe lżejsze”);
 * - do środka – ramiona skierowane ku środkowi hero 14 px, reszta 10 px („Do środka”): w poziomie zawsze do wnętrza
 *   kolumny, w pionie tylko na skrajnych liniach ramy – w dół pod nagłówkiem, w górę na najniższej (toward);
 *   na liniach środkowych pion równy.
 */
function Cross({
  side,
  tone,
  toward,
}: {
  side: "left" | "right";
  tone: "ink" | "acc";
  toward?: "down" | "up";
}) {
  const c = CROSS_HALF;
  const inward = side === "left" ? 1 : -1;
  const across = (inner: number) => {
    const from = c - inward * CROSS_ARM;
    const to = c + inward * inner;
    return `M${Math.min(from, to)} ${c}H${Math.max(from, to)}`;
  };
  const upDown = (up: number, down: number) => `M${c} ${c - up}V${c + down}`;
  const shapes = {
    "i3-crossLong": across(CROSS_INNER) + upDown(CROSS_ARM, CROSS_ARM),
    "i3-crossEven": across(CROSS_ARM) + upDown(CROSS_ARM, CROSS_ARM),
    "i3-crossCenter":
      across(CROSS_CENTER) +
      upDown(toward === "up" ? CROSS_CENTER : CROSS_ARM, toward === "down" ? CROSS_CENTER : CROSS_ARM),
  };
  return (
    <svg
      aria-hidden="true"
      width={2 * c}
      height={2 * c}
      viewBox={`0 0 ${2 * c} ${2 * c}`}
      className={`i3-cross ${side === "left" ? "i3-crossLeft" : "i3-crossRight"} ${tone === "ink" ? "i3-crossInk" : "i3-crossAcc"}`}
    >
      {Object.entries(shapes).map(([shape, d]) => (
        <path key={shape} className={shape} d={d} stroke="currentColor" strokeWidth="2" />
      ))}
    </svg>
  );
}

/** Czarny kwadrat ze strzałką na końcu przycisków (Kontakt w nagłówku, Bezpłatna konsultacja). */
function ArrowBox() {
  return (
    <span className="i3-arrowBox">
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square">
        {/* Strzałka wyśrodkowana w polu 18 × 18 (3,5…14,5), żeby obracała się wokół własnego środka. */}
        <g className="i3-arrowIcon">
          <path d="M3.5 9h11M10.5 5l4 4-4 4" />
        </g>
      </svg>
    </span>
  );
}

/**
 * Tekst przycisku pocięty na litery, w dwóch warstwach: A – spoczynek, B – hover.
 * --i: kolejność od lewej, --n: ostatni indeks (opóźnienia kolejnych liter rozkładają się na stały czas,
 * niezależnie od długości napisu).
 */
function Letters({ text }: { text: string }) {
  const chars = Array.from(text);
  const n = Math.max(1, chars.length - 1);
  return chars.map((ch, i) => (
    <span key={i} className="i3-ch" style={{ "--i": i, "--n": n } as CSSProperties}>
      {ch === " " ? "\u00a0" : ch}
    </span>
  ));
}

/**
 * Słowa tytułu do wejścia „od dołu”: każde słowo w masce (.i3-w), w środku wysuwany napis (.i3-wi).
 * --l: wiersz tytułu (na desktopie), --k: słowo w wierszu – wiersze wchodzą falą, słowa w wierszu tuż po sobie.
 * Spacje zostają zwykłym tekstem, więc tytuł łamie się jak wcześniej.
 */
function Words({ text, line }: { text: string; line: number }) {
  return text.split(" ").map((word, k) => (
    <Fragment key={k}>
      {k > 0 && " "}
      <span className="i3-w">
        <span className="i3-wi" style={{ "--l": line, "--k": k } as CSSProperties}>
          {word}
        </span>
      </span>
    </Fragment>
  ));
}

/** Kafelki zasłaniające zdjęcie na starcie; znikają w stałej „losowej” kolejności (wejście hero, intro.css). */
const PHOTO_TILES = Array.from({ length: 8 * 14 }, (_, i) => Math.round((((i * 61 + 17) % 112) / 112) * 650));

function PhotoTiles() {
  return (
    <span className="i3-photoTiles" aria-hidden="true">
      {PHOTO_TILES.map((d, i) => (
        <span key={i} style={{ "--d": `${d}ms` } as CSSProperties} />
      ))}
    </span>
  );
}

/** Warstwy animacji hover: czarne wypełnienie i podwójny napis; dostępna nazwa w i3-sr. */
/**
 * Napis w dwóch warstwach liter do „rolki” po najechaniu (hover.css): A – spoczynek, B – wjeżdża od dołu. Siatka
 * .i3-label bierze szerokość szerszej warstwy, więc pogrubienie warstwy B nie przesuwa układu. Link „Zobacz ofertę”
 * i menu w nagłówku.
 */
function RollLabel({ text }: { text: string }) {
  return (
    <>
      <span className="i3-label" aria-hidden="true">
        <span className="i3-labelRow i3-labelA">
          <Letters text={text} />
        </span>
        <span className="i3-labelRow i3-labelB">
          <Letters text={text} />
        </span>
      </span>
      <span className="i3-sr">{text}</span>
    </>
  );
}

function HoverLayers({ text }: { text: string }) {
  return (
    <>
      <span className="i3-fill" aria-hidden="true" />
      <span className="i3-label" aria-hidden="true">
        <span className="i3-labelRow i3-labelA">
          <Letters text={text} />
        </span>
        <span className="i3-labelRow i3-labelB">
          <Letters text={text} />
        </span>
      </span>
      <span className="i3-sr">{text}</span>
    </>
  );
}

/**
 * Zdjęcia postaci (przezroczyste tło) – na desktopie cały plik, na telefonie (≤ 860 px) kadr przycięty do postaci.
 * Osoba – nowe zdjęcie, to samo przy każdym wariancie tła (domyślne). Poprzednie: raster – postać wśród kafelków,
 * warianty z liniami – sama postać (plakietki dokłada OrbitTiles3D).
 * Wszystkie są w HTML (bez mignięcia po hydracji), niewidoczne chowa CSS po data-photo-mode i data-bg (hero.css).
 * orbit – oś orbity plakietek 3D (OrbitTiles3D) w ułamkach widocznego obrazu: [x osi przez postać, y środka toru
 * (szyja / barki), promień toru względem szerokości obrazu]; osobno dla pliku na desktop i kadru na telefon.
 */
const PHOTOS = [
  {
    id: "osoba",
    alt: "Kobieta w ciemnym swetrze ze skrzyżowanymi rękami",
    desktop: { src: "/iteracja3/hero-osoba-portret.webp", width: 1086, height: 1448 },
    mobile: { src: "/iteracja3/hero-osoba-portret-mobile-kadr.webp", width: 1026, height: 1275 },
    // Oś przez środek sylwetki, tor na wysokości końców włosów: oba przejścia za płaszczyznę zdjęcia wypadają tuż
    // poza włosami (±0,25 szerokości), a przedni łuk przechodzi przez sweter, pod brodą.
    orbit: { desktop: [0.495, 0.46, 0.33], mobile: [0.49, 0.5, 0.48] },
    eager: true, // domyślnie widoczne – element LCP
    quality: 90, // drobna faktura swetra i włosy – przy 75 widać artefakty
  },
  {
    id: "raster",
    alt: "Mężczyzna wśród unoszących się w powietrzu kafelków z hasłami",
    desktop: { src: "/iteracja3/hero-postac.webp", width: 1084, height: 1451 },
    mobile: { src: "/iteracja3/hero-postac-mobile-kadr.png", width: 781, height: 670 }, // bez pustego tła nad palcem
    orbit: { desktop: [0.78, 0.49, 0.3], mobile: [0.67, 0.66, 0.34] },
  },
  {
    id: "lines",
    alt: "Młody mężczyzna w czarnej koszuli ze skrzyżowanymi rękami",
    desktop: { src: "/iteracja3/hero-postac-2.webp", width: 864, height: 1152 },
    mobile: { src: "/iteracja3/hero-postac-2-mobile-kadr.webp", width: 684, height: 850 },
    orbit: { desktop: [0.5, 0.4, 0.32], mobile: [0.497, 0.457, 0.48] }, // 0.32: plakietki nie wchodzą na tytuł
  },
  {
    // Kadr z pliku 1152 × 864 przycięty do postaci (x 160–1003, y 55–864): ucięcie dolnych 25% wypada tuż pod
    // skrzyżowanymi rękami. Na telefonie kadr kończy się trochę niżej rąk.
    id: "duet",
    alt: "Dwóch młodych mężczyzn: jeden w granatowej koszulce polo ze skrzyżowanymi rękami, drugi w białej koszulce",
    desktop: { src: "/iteracja3/hero-duet.webp", width: 843, height: 809 },
    mobile: { src: "/iteracja3/hero-duet-mobile-kadr.webp", width: 833, height: 662 },
    orbit: { desktop: [0.5, 0.36, 0.46], mobile: [0.5, 0.4, 0.5] },
  },
  {
    // To samo ujęcie co „lines”, ale w kolorze – te same wymiary i ten sam kadr na telefon.
    id: "solo",
    alt: "Młody mężczyzna w czarnej koszuli ze skrzyżowanymi rękami",
    desktop: { src: "/iteracja3/hero-solo.webp", width: 864, height: 1152 },
    mobile: { src: "/iteracja3/hero-solo-mobile-kadr.webp", width: 684, height: 850 },
    orbit: { desktop: [0.5, 0.4, 0.32], mobile: [0.497, 0.457, 0.48] },
  },
] as const;

const IMAGE_COMMON = {
  sizes: "(max-width: 860px) 100vw, 640px",
} as const;

/**
 * Domyślne zdjęcie: eager + fetchPriority high (element LCP). Poprzednie: lazy – schowane przez CSS w ogóle się
 * nie pobierają, a po przełączeniu ładują się od razu, bo leżą w pierwszym ekranie. quality – dozwolone wartości:
 * images.qualities w next.config.ts.
 */
function HeroImage() {
  return PHOTOS.map((photo) => {
    const loading = "eager" in photo ? ({ loading: "eager", fetchPriority: "high" } as const) : ({ loading: "lazy" } as const);
    const quality = "quality" in photo ? photo.quality : undefined;
    const { props: desktop } = getImageProps({ ...IMAGE_COMMON, ...loading, quality, alt: photo.alt, ...photo.desktop });
    const {
      props: { srcSet: mobileSrcSet },
    } = getImageProps({ ...IMAGE_COMMON, ...loading, quality, alt: photo.alt, ...photo.mobile });
    return (
      <picture
        key={photo.id}
        className="i3-photo"
        data-photo={photo.id}
        data-orbit={photo.orbit.desktop.join(" ")}
        data-orbit-mobile={photo.orbit.mobile.join(" ")}
      >
        <source media="(max-width: 860px)" srcSet={mobileSrcSet} sizes={IMAGE_COMMON.sizes} />
        {/* eslint-disable-next-line jsx-a11y/alt-text -- art direction wg dokumentacji next/image (getImageProps); alt jest w props */}
        <img {...desktop} className="i3-image" />
      </picture>
    );
  });
}

/**
 * Iteracja 3 – hero w wersji błękitnej (Sky Blue).
 * Układ: nagłówek w komórkach siatki, pod nim trzy wiersze (tytuł, opis, przyciski) i pusty pas na dole.
 * Na desktopie całość zajmuje dokładnie wysokość okna; zdjęcie stoi w prawym dolnym narożniku siatki.
 */
export function Hero() {
  return (
    // Atrybuty data-* podmienia skrypt przed pierwszym malowaniem (PRE_PAINT_SCRIPT) – stąd suppressHydrationWarning.
    <div
      className={`i3-root ${interTight.variable} ${geist.variable}`}
      data-intro="wait"
      data-intro-mode={DEFAULT_INTRO}
      data-bg={DEFAULT_BG}
      data-photo-mode={DEFAULT_PHOTO}
      data-accent={DEFAULT_ACCENT}
      data-rule={DEFAULT_RULE}
      data-crosses={DEFAULT_CROSSES}
      data-nav={DEFAULT_NAV}
      data-nav-text={DEFAULT_NAV_TEXT}
      data-font={DEFAULT_FONT}
      data-logo-font={DEFAULT_LOGO_FONT}
      data-mark={DEFAULT_MARK}
      data-rows={DEFAULT_ROWS}
      data-headline={DEFAULT_HEADLINE}
      data-glass={DEFAULT_GLASS}
      data-contact={DEFAULT_CONTACT}
      suppressHydrationWarning
    >
      <script dangerouslySetInnerHTML={{ __html: PRE_PAINT_SCRIPT }} />
      <a href="#tresc" className="i3-skip">
        Przejdź do treści
      </a>
      {/* Bez JavaScriptu nie ma ekranu ładowania ani wejścia – wszystko od razu w stanie końcowym. */}
      <noscript
        dangerouslySetInnerHTML={{
          __html:
            "<style>.i3-loader,.i3-introLayer{display:none!important}.i3-photoTiles{display:none!important}" +
            ".i3-root[data-intro] :is(.i3-header,.i3-wi,.i3-lead,.i3-actions,.i3-dither,.i3-waves,.i3-image)" +
            "{transform:none!important;opacity:1!important;scale:none!important;visibility:visible!important}" +
            ".i3-root[data-intro] .i3-titleMark{background-size:100% 100%!important}</style>",
        }}
      />
      <DitherBackground className="i3-dither" framed />
      <header className="i3-header" data-dither-frame="top">
        <div className="i3-wrap i3-headerInner">
          {/* Docelowo „/” – w prototypie strona główna to inne demo. */}
          <a href="/iteracja3" aria-label="K3Flow – strona główna" className="i3-logo">
            <Logo className="i3-logoMark" />
          </a>
          <div className="i3-spacer" />
          <nav aria-label="Główna" className="i3-nav">
            {/* Hover: celownik + napis według paska „Napis w menu” (data-nav-text, hover.css; szyfr – NavScramble). */}
            <a href="#uslugi" className="i3-navLink">
              <RollLabel text="Usługi" />
            </a>
            <a href="#projekty" className="i3-navLink">
              <RollLabel text="Projekty" />
            </a>
            <a href="#o-nas" className="i3-navLink">
              <RollLabel text="O nas" />
            </a>
            <a href="#wycena" className="i3-navLink">
              <RollLabel text="Wycena" />
            </a>
          </nav>
          <NavScramble />
          <a href="#kontakt" className="i3-contact i3-hbtn" data-dither-sink>
            <HoverLayers text="Kontakt" />
            <ArrowBox />
          </a>
          <MobileMenu />
          <Cross side="left" tone="acc" toward="down" />
          <Cross side="right" tone="ink" toward="down" />
        </div>
      </header>

      <section id="tresc" tabIndex={-1} aria-labelledby="hero-title" className="i3-hero">
        {/* Warianty 2–4 tła: nieregularne linie od prawego górnego rogu na całej szerokości (hero.css);
            3 – niebieskie przy rogu i płynące ku lewemu dolnemu rogowi, 4 – stoją, a przechodzi przez nie fala koloru. */}
        <WavesBackground className="i3-waves" />
        {/* Wariant 5 tła: pionowe pasy w odcieniach akcentu (StripesBackground.tsx). */}
        <StripesBackground className="i3-stripes" />
        <div className="i3-rowTitle">
          <div className="i3-wrap i3-titleWrap" data-dither-frame="column">
            <h1 id="hero-title" className="i3-title">
              {/* Propozycja tekstu (PRODUCT.md: ostateczne teksty to otwarta decyzja): oferta + odbiorcy. */}
              <span className="i3-headClassic">
                <Words text={"Strony, sklepy i\u00a0systemy"} line={0} /> <br className="i3-br" />
                <Words text="rezerwacji dla salonów," line={1} /> <br className="i3-br" />
                <span className="i3-titleMark">
                  <span className="i3-titleMarkText">
                    <Words text={"gabinetów i\u00a0warsztatów."} line={2} />
                  </span>
                </span>
              </span>
              {/* Wariant „Tworzymy” (pasek: Nagłówek): drugi wiersz zmienia się co kilka sekund; czytnik ekranu dostaje
                  całe zdanie zamiast migającego tekstu. */}
              <span className="i3-headRotate">
                <span className="i3-sr">{`Tworzymy ${HEADLINE_PHRASES.slice(0, -1).join(", ")} i ${HEADLINE_PHRASES.at(-1)}.`}</span>
                <span aria-hidden="true">
                  <span className="i3-rotLine">
                    <Words text="Tworzymy" line={0} />
                  </span>
                  <span className="i3-rotLine">
                    <TitleRotator phrases={HEADLINE_PHRASES} first={<Words text={HEADLINE_PHRASES[0]} line={1} />} />
                  </span>
                </span>
              </span>
            </h1>
            <Cross side="left" tone="ink" />
            <Cross side="right" tone="acc" />
          </div>
        </div>

        <div className="i3-row">
          <div className="i3-wrap i3-lead">
            {/* Na telefonie krótszy opis, żeby zdjęcie zmieściło się w całości na pierwszym ekranie. */}
            <p className="i3-leadText i3-leadDesktop">
              Rozmawiasz bezpośrednio z&nbsp;inżynierami, którzy piszą kod. Rezerwacje działają na naszym własnym
              systemie, a&nbsp;do tego wdrażamy asystentów AI i&nbsp;automatyzacje.
            </p>
            <p className="i3-leadText i3-leadMobile">
              Rozmawiasz bezpośrednio z&nbsp;inżynierami, którzy piszą kod. Rezerwacje na naszym własnym systemie.
            </p>
            <Cross side="left" tone="acc" />
            <Cross side="right" tone="ink" />
          </div>
        </div>

        <div className="i3-row">
          <div className="i3-wrap i3-actions">
            <a href="#kontakt" className="i3-button i3-hbtn" data-dither-sink>
              <HoverLayers text="Bezpłatna konsultacja" />
              <ArrowBox />
            </a>
            {/* Rolka liter jak w przyciskach; warstwa B pogrubiona (RollLabel). */}
            <a href="#uslugi" className="i3-link" data-dither-sink>
              <RollLabel text="Zobacz ofertę" />
              <span className="i3-linkLine" aria-hidden="true" />
            </a>
            <Cross side="left" tone="ink" toward="up" />
            <Cross side="right" tone="acc" toward="up" />
          </div>
        </div>

        <div aria-hidden="true" className="i3-rowEmpty" data-dither-frame="bottom">
          <div className="i3-wrap" />
        </div>

        <div className="i3-imageLayer">
          <div className="i3-imageWrap">
            {/* Albo skręcona wstęga WebGL (Zdjęcie: „Wstęga”) – na całą kolumnę, nie tylko w polu zdjęcia. */}
            <Ribbon />
            {/* Szkło z rozmyciem nad wstęgą w pasach po bokach kolumny (pasek: Szkło „Rozmyte”, hero.css). */}
            <div className="i3-sideGlass" data-side="left" aria-hidden="true" />
            <div className="i3-sideGlass" data-side="right" aria-hidden="true" />
            {/* data-dither-fade: proporcja wys./szer. kadru zdjęcia mobilnego (670/781) – tło gaśnie od czubka postaci */}
            <div className="i3-imageBox" data-dither-fade="0.858">
              <HeroImage />
              {/* Zamiast osoby: obracająca się kula ziemska (Zdjęcie: „Glob”, domyślnie). */}
              <Globe />
              <PhotoTiles />
            </div>
            {/* Krążące plakietki (prototyp, przełącznik „Plakietki” w pasku) – obok pudełka zdjęcia, bez przycinania. */}
            <OrbitTiles />
            {/* To samo w three.js (tryb „3D” w pasku): canvas nad zdjęciem na całym polu zdjęcia. */}
            <OrbitTiles3D />
          </div>
        </div>
      </section>
      <BgVariantBar />
      <IntroLoader />
    </div>
  );
}
