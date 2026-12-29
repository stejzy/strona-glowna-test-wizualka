/**
 * Zastępstwo wstęgi: jej pierwsza klatka i znak jako obrazy (2026-12-29). Widać je tylko bez WebGL (`data-static` na wstędze,
 * ribbonEngine.ts) albo bez JavaScriptu; w pozostałych przypadkach są ukryte i przeglądarka ich nie pobiera (loading="lazy").
 *
 * Ułożenie wstęgi zależy od ekranu (LAYOUT), dlatego klatek jest kilka – przeglądarka pobiera tylko pasującą. Po zmianie
 * kształtu, kolorów albo STILL_TIME w ribbonConfig.ts trzeba je zapisać od nowa: pierwsze narysowanie płótna, osobno wstęga
 * i sam znak (kwadrat 1,6 × szerokość .i4-spin wokół jego środka), w rozmiarach okna podanych niżej.
 */
const DIR = "/iteracja4/klatka";
const PORTRAIT = "(orientation: portrait)";

// Kolejność ma znaczenie: wygrywa pierwszy pasujący warunek.
const RIBBONS = [
  { media: `${PORTRAIT} and (max-width: 600px) and (max-height: 739px)`, file: "telefon-niski" }, // 360 × 640
  { media: `${PORTRAIT} and (max-width: 600px)`, file: "telefon" }, // 390 × 844
  { media: PORTRAIT, file: "tablet" }, // 820 × 1180
  { media: "(max-height: 500px) and (max-width: 1024px)", file: "telefon-poziom" }, // 844 × 390
  { media: "(min-aspect-ratio: 7/4) and (max-width: 1330px)", file: "komputer-maly" }, // 1280 × 650
  { media: "(max-width: 1250px)", file: "tablet-poziom" }, // 1100 × 780
  { media: "(min-aspect-ratio: 7/4)", file: "komputer-szeroki" }, // 1600 × 780
];

export function RibbonPoster() {
  return (
    <>
      <noscript>
        <style>{".i4-ribbon.i4-fallback { display: block; }"}</style>
      </noscript>
      <div className="i4-ribbon i4-fallback" aria-hidden="true">
        <picture className="i4-poster">
          {RIBBONS.map(({ media, file }) => (
            <source key={file} media={media} srcSet={`${DIR}/${file}.webp`} />
          ))}
          <img src={`${DIR}/komputer.webp`} alt="" loading="lazy" />
        </picture>
        <picture className="i4-poster i4-posterMark">
          <source media={PORTRAIT} srcSet={`${DIR}/znak-pion.webp`} />
          <img src={`${DIR}/znak-poziom.webp`} alt="" loading="lazy" />
        </picture>
      </div>
    </>
  );
}
