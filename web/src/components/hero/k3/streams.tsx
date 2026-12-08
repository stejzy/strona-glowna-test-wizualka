/*
 * Strumień – motyw marki: wiele cienkich linii (kanały, z których przychodzą klienci)
 * zbiega się w trzy pasma (K3 = trzy obszary usług) i płynie dalej w prawo.
 * Po liniach przesuwają się krótkie „impulsy”; jeden – pomarańczowy – idzie środkowym pasmem.
 * Tło pierwszego ekranu w wariantach 6 i 7 kategorii K3Flow.
 */

const W = 1440;
const H = 320;
const N = 21; // linie wejściowe – po 7 na pasmo
const MERGE_X = 860;
// Środki pasm w punkcie zbiegu i na wyjściu (wyjścia rozchodzą się, żeby podpisy miały miejsce).
const BUNDLE_MID = [128, 160, 192];
const BUNDLE_OUT = [64, 160, 256];

const LINES = Array.from({ length: N }, (_, i) => {
  const k = Math.floor(i / 7); // pasmo 0–2
  const j = (i % 7) - 3; // pozycja w paśmie −3…3
  const y0 = 14 + (i * (H - 28)) / (N - 1);
  const ym = BUNDLE_MID[k] + j * 2.6;
  const ye = BUNDLE_OUT[k] + j * 3.2;
  const d = `M0 ${y0.toFixed(1)} C ${MERGE_X * 0.5} ${y0.toFixed(1)}, ${MERGE_X * 0.62} ${ym.toFixed(1)}, ${MERGE_X} ${ym.toFixed(1)} C ${MERGE_X + 200} ${ym.toFixed(1)}, ${MERGE_X + 260} ${ye.toFixed(1)}, ${W} ${ye.toFixed(1)}`;
  return { d, k, j };
});

// Które linie niosą impulsy (indeks linii, czas przejścia, opóźnienie) – nieregularnie, żeby nie było „marszu”.
const PULSES = [
  { i: 2, dur: 9, delay: 0 },
  { i: 5, dur: 11, delay: 3.2 },
  { i: 9, dur: 8.5, delay: 1.4 },
  { i: 13, dur: 10, delay: 5.1 },
  { i: 16, dur: 9.5, delay: 2.3 },
  { i: 19, dur: 12, delay: 6.4 },
];
const ACCENT = 10; // środkowa linia środkowego pasma

/**
 * Same linie z impulsami, rozciągnięte na rodzica (`absolute inset-0`).
 * `faint` – bledsze linie i impulsy, gdy leżą pod dużym tytułem.
 */
export function StreamLines({ faint = false }: { faint?: boolean }) {
  const base = faint ? 0.1 : 0.16;
  const core = faint ? 0.2 : 0.34;
  return (
    <svg aria-hidden="true" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 block size-full">
      <g fill="none" strokeWidth="1">
        {LINES.map((l, i) =>
          i === ACCENT ? null : (
            <path key={i} d={l.d} stroke="#111111" strokeOpacity={l.j === 0 ? core : base} vectorEffect="non-scaling-stroke" />
          ),
        )}
        <path d={LINES[ACCENT].d} stroke="#FF4D00" strokeOpacity={faint ? 0.7 : 1} strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
      </g>
      <g fill="none" strokeLinecap="round">
        {PULSES.map((p) => (
          <path
            key={p.i}
            d={LINES[p.i].d}
            pathLength={1000}
            stroke="#111111"
            strokeOpacity={faint ? 0.45 : 1}
            strokeWidth="2"
            strokeDasharray="34 966"
            className="k3-pulse"
            style={{ animationDuration: `${p.dur}s`, animationDelay: `-${p.delay}s` }}
            vectorEffect="non-scaling-stroke"
          />
        ))}
        <path
          d={LINES[ACCENT].d}
          pathLength={1000}
          stroke="#FF4D00"
          strokeWidth="3"
          strokeDasharray="60 940"
          className="k3-pulse"
          style={{ animationDuration: "7s" }}
          vectorEffect="non-scaling-stroke"
        />
      </g>
    </svg>
  );
}

/** Tło całego pierwszego ekranu z liniami Strumienia (warianty 6 i 7). Pas linii leży w środkowej części ekranu. */
export function StreamsBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-paper">
      <div className="absolute inset-x-0 top-[22%] h-[56%]">
        <StreamLines faint />
      </div>
    </div>
  );
}
