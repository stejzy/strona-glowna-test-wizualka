import { Fragment, type CSSProperties } from "react";
import { getImageProps } from "next/image";
import { Inter_Tight } from "next/font/google";
import { BgVariantBar } from "./BgVariantBar";
import { DitherBackground } from "./DitherBackground";
import { DEFAULT_BG, DEFAULT_PHOTO, PRE_PAINT_SCRIPT } from "./config";
import { IntroLoader } from "./IntroLoader";
import { Logo } from "./Logo";
import { MobileMenu } from "./MobileMenu";
import { OrbitTiles } from "./OrbitTiles";
import { OrbitTiles3D } from "./OrbitTiles3D";
import { WavesBackground } from "./WavesBackground";
import "./hero.css";
import "./hover.css";
import "./intro.css";

const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin", "latin-ext"],
  weight: "variable", // wersja zmienna – grubość może płynnie przechodzić (hover linku „Zobacz ofertę”)
});

/** Znacznik „+” na przecięciu linii siatki. */
function Cross({ side }: { side: "left" | "right" }) {
  return (
    <svg
      aria-hidden="true"
      width="17"
      height="17"
      viewBox="0 0 17 17"
      className={`i3-cross ${side === "left" ? "i3-crossLeft" : "i3-crossRight"}`}
    >
      <path d="M8.5 0v17M0 8.5h17" stroke="currentColor" strokeWidth="1.5" />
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
      className={`i3-root ${interTight.variable}`}
      data-intro="wait"
      data-bg={DEFAULT_BG}
      data-photo-mode={DEFAULT_PHOTO}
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
            "<style>.i3-loader{display:none!important}.i3-photoTiles{display:none!important}" +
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
            <a href="#uslugi" className="i3-navLink">
              Usługi
            </a>
            <a href="#projekty" className="i3-navLink">
              Projekty
            </a>
            <a href="#o-nas" className="i3-navLink">
              O nas
            </a>
          </nav>
          <a href="#kontakt" className="i3-contact i3-hbtn" data-dither-sink>
            <HoverLayers text="Kontakt" />
            <ArrowBox />
          </a>
          <MobileMenu />
          <Cross side="left" />
          <Cross side="right" />
        </div>
      </header>

      <section id="tresc" tabIndex={-1} aria-labelledby="hero-title" className="i3-hero">
        {/* Warianty 2–4 tła: nieregularne linie od prawego górnego rogu na całej szerokości (hero.css);
            3 – niebieskie przy rogu i płynące ku lewemu dolnemu rogowi, 4 – stoją, a przechodzi przez nie fala koloru. */}
        <WavesBackground className="i3-waves" />
        <div className="i3-rowTitle">
          <div className="i3-wrap i3-titleWrap" data-dither-frame="column">
            <h1 id="hero-title" className="i3-title">
              {/* Propozycja tekstu (PRODUCT.md: ostateczne teksty to otwarta decyzja): oferta + odbiorcy. */}
              <Words text={"Strony, sklepy i\u00a0systemy"} line={0} /> <br className="i3-br" />
              <Words text="rezerwacji dla salonów," line={1} /> <br className="i3-br" />
              <span className="i3-titleMark">
                <span className="i3-titleMarkText">
                  <Words text={"gabinetów i\u00a0warsztatów."} line={2} />
                </span>
              </span>
            </h1>
            <Cross side="left" />
            <Cross side="right" />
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
          </div>
        </div>

        <div className="i3-row">
          <div className="i3-wrap i3-actions">
            <a href="#kontakt" className="i3-button i3-hbtn" data-dither-sink>
              <HoverLayers text="Bezpłatna konsultacja" />
              <ArrowBox />
            </a>
            {/* Napis w dwóch warstwach liter (rolka jak w wariancie 2 przycisków); warstwa B jest pogrubiona,
                a siatka .i3-label bierze szerokość szerszej z nich, więc pogrubienie nie przesuwa układu. */}
            <a href="#uslugi" className="i3-link" data-dither-sink>
              <span className="i3-label" aria-hidden="true">
                <span className="i3-labelRow i3-labelA">
                  <Letters text="Zobacz ofertę" />
                </span>
                <span className="i3-labelRow i3-labelB">
                  <Letters text="Zobacz ofertę" />
                </span>
              </span>
              <span className="i3-sr">Zobacz ofertę</span>
              <span className="i3-linkLine" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div aria-hidden="true" className="i3-rowEmpty" data-dither-frame="bottom">
          <div className="i3-wrap" />
        </div>

        <div className="i3-imageLayer">
          <div className="i3-imageWrap">
            {/* data-dither-fade: proporcja wys./szer. kadru zdjęcia mobilnego (670/781) – tło gaśnie od czubka postaci */}
            <div className="i3-imageBox" data-dither-fade="0.858">
              <HeroImage />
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
