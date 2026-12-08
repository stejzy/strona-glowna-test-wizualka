// Ikony sekcji „Jak działamy”. Elementy z atrybutami data-* są animowane przez GSAP.

export function PinIcon() {
  return (
    <svg data-pin width="28" height="46" viewBox="0 0 28 46" aria-hidden="true" className="block overflow-visible">
      <line x1="14" y1="22" x2="14" y2="44" stroke="#111111" strokeWidth="3" strokeLinecap="round" />
      <circle cx="14" cy="13" r="11" fill="#FF4D00" stroke="#111111" strokeWidth="3" />
      <circle cx="10" cy="9.5" r="3" fill="#FFFFFF" opacity="0.55" />
    </svg>
  );
}

const COLS = 6;
const ROWS = 4;
const CELL = 12;

export function FinishFlagIcon({ scale = 1 }: { scale?: number }) {
  return (
    <svg
      width={84 * scale}
      height={108 * scale}
      viewBox="0 0 84 108"
      aria-hidden="true"
      className="block overflow-visible"
    >
      <g data-cloth>
        <g className="flag-wave">
          {Array.from({ length: COLS * ROWS }, (_, i) => {
            const c = i % COLS;
            const r = Math.floor(i / COLS);
            return (
              <rect
                key={i}
                x={5 + c * CELL}
                y={10 + r * CELL}
                width={CELL}
                height={CELL}
                fill={(c + r) % 2 === 0 ? "#111111" : "#FBFAF7"}
              />
            );
          })}
          <rect x="5" y="10" width={COLS * CELL} height={ROWS * CELL} fill="none" stroke="#111111" strokeWidth="2.5" />
        </g>
      </g>
      <g data-pole>
        <rect x="0" y="4" width="5" height="104" rx="2" fill="#111111" />
        <circle cx="2.5" cy="4" r="4.5" fill="#FF4D00" stroke="#111111" strokeWidth="2" />
      </g>
    </svg>
  );
}

export function BurstIcon({
  size = 240,
  colors = ["#FF4D00", "#111111"],
}: {
  size?: number;
  colors?: [string, string];
}) {
  const rays = 14;
  return (
    <svg width={size} height={size} viewBox="-120 -120 240 240" aria-hidden="true" className="block">
      {Array.from({ length: rays }, (_, i) => {
        const a = (i / rays) * Math.PI * 2;
        const long = i % 2 === 0;
        const r1 = long ? 46 : 52;
        const r2 = long ? 104 : 84;
        return (
          <line
            key={i}
            x1={Math.cos(a) * r1}
            y1={Math.sin(a) * r1}
            x2={Math.cos(a) * r2}
            y2={Math.sin(a) * r2}
            stroke={long ? colors[0] : colors[1]}
            strokeWidth={long ? 5 : 3}
            strokeLinecap="round"
          />
        );
      })}
    </svg>
  );
}
