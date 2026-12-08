/*
 * Minimalistyczne, statyczne tła w duchu nagłówka: ciepły papier, miękkie światło, zero ruchliwej tekstury.
 * Wszystkie leżą za nagłówkiem i hero (pierwszy ekran), na bazie koloru papieru #F4F2ED.
 */

const LAYER = "pointer-events-none absolute inset-0 -z-10 overflow-hidden";

/** Szum (ziarno) jako kafelek SVG – generowany przez przeglądarkę, bez pliku graficznego. Też w warstwicach (kolory-gradienty). */
export const NOISE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

/** Jedna duża, bardzo rozmyta brzoskwiniowa poświata nisko pod tytułem. */
function Glow() {
  return (
    <span
      className="absolute left-1/2 top-[58%] block h-[70vh] w-[95vw] -translate-x-1/2 rounded-full blur-[60px]"
      style={{
        background:
          "radial-gradient(closest-side, rgba(255,138,76,0.30), rgba(255,170,120,0.16) 45%, rgba(255,200,170,0.06) 70%, transparent)",
      }}
    />
  );
}

/** Ziarno papieru na granicy widoczności. */
function Grain({ opacity = 0.05 }: { opacity?: number }) {
  return <span className="absolute inset-0 block mix-blend-multiply" style={{ backgroundImage: NOISE, opacity }} />;
}

/** H · Poświata */
export function GlowBackdrop() {
  return (
    <div aria-hidden="true" className={`${LAYER} bg-paper`}>
      <Glow />
    </div>
  );
}

/** I · Ziarno */
export function GrainPaperBackdrop() {
  return (
    <div aria-hidden="true" className={`${LAYER} bg-paper`}>
      <Grain opacity={0.07} />
    </div>
  );
}

/** J · Chmura ton w ton – gładka sylwetka chmurki (dawny znak Cumo), minimalnie ciemniejsza od papieru. */
export function TonalCloudBackdrop() {
  return (
    <div aria-hidden="true" className={`${LAYER} bg-paper`}>
      <svg
        viewBox="0 0 200 180"
        className="absolute -bottom-[22%] -right-[10%] block w-[62vw] min-w-[560px]"
        fill="#ECE7DE"
      >
        {/* Ta sama geometria co dawny znak Cumo, bez twarzy. */}
        <ellipse cx="104" cy="96" rx="64" ry="50" />
        {[
          [84, 52, 30], [124, 50, 31], [54, 70, 28], [154, 70, 28], [44, 100, 28],
          [164, 100, 28], [58, 128, 28], [150, 128, 28], [88, 138, 28], [120, 138, 28],
        ].map(([cx, cy, r], i) => (
          <circle key={i} cx={cx} cy={cy} r={r} />
        ))}
      </svg>
    </div>
  );
}

/** K · Światło z góry – biel za nagłówkiem przechodząca w ciepły papier. */
export function TopLightBackdrop() {
  return (
    <div
      aria-hidden="true"
      className={LAYER}
      style={{ background: "linear-gradient(to bottom, #FFFFFF 0%, #FCFBF9 28%, #F4F2ED 78%)" }}
    />
  );
}

/** L · Kropki – rzadka, statyczna siatka kropek na granicy widoczności. */
export function DotsBackdrop() {
  return (
    <div
      aria-hidden="true"
      className={`${LAYER} bg-paper`}
      style={{
        backgroundImage: "radial-gradient(circle, rgba(17,17,17,0.13) 1px, transparent 1.4px)",
        backgroundSize: "28px 28px",
        backgroundPosition: "14px 14px",
      }}
    />
  );
}

/** M · Poświata + ziarno (polecane połączenie). */
export function GlowGrainBackdrop() {
  return (
    <div aria-hidden="true" className={`${LAYER} bg-paper`}>
      <Glow />
      <Grain opacity={0.045} />
    </div>
  );
}
