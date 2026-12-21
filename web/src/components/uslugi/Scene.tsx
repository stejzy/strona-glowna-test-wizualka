import type { ReactNode } from "react";

/**
 * Poglądowy „kadr” do karty ze zdjęciem na całą kartę (wariant 2, 2026-12-21): prosty rysunek zamiast płaskiego
 * koloru, żeby było widać rozmycie pod tekstem. Do podmiany na prawdziwe zdjęcia z data.ts (`photo`); główny motyw
 * trzyma się górnej połowy, bo dół przykrywa tekst.
 */
const Bar = ({ x, y, w, h = 8, o = 0.16, fill = "#0b0f19" }: { x: number; y: number; w: number; h?: number; o?: number; fill?: string }) => (
  <rect x={x} y={y} width={w} height={h} rx={Math.min(h / 2, 8)} fill={fill} opacity={o} />
);

const SCENES: Record<string, { from: string; to: string; art: ReactNode }> = {
  strony: {
    from: "#5c9dff",
    to: "#0a5be0",
    art: (
      <>
        <circle cx="330" cy="70" r="150" fill="#fff" opacity="0.12" />
        <rect x="40" y="82" width="400" height="330" rx="16" fill="#fff" />
        <rect x="40" y="82" width="400" height="34" rx="16" fill="#eaf1fc" />
        {[60, 76, 92].map((x) => (
          <circle key={x} cx={x} cy="99" r="4.5" fill="#b3c6e4" />
        ))}
        <Bar x={62} y={138} w={150} h={16} o={0.9} />
        <Bar x={62} y={162} w={110} h={16} o={0.9} />
        <Bar x={62} y={192} w={130} />
        <Bar x={62} y={207} w={96} />
        <rect x="62" y="230" width="86" height="28" rx="14" fill="#0a6aff" />
        <rect x="232" y="138" width="190" height="122" rx="12" fill="#cfe0ff" />
        <path d="m232 236 56-48 42 34 34-24 58 46v4a12 12 0 0 1-12 12H244a12 12 0 0 1-12-12Z" fill="#7fb0ff" />
        {[62, 188, 314].map((x) => (
          <rect key={x} x={x} y="284" width="108" height="120" rx="12" fill="#eef3fb" />
        ))}
        <rect x="262" y="176" width="112" height="226" rx="20" fill="#0b0f19" />
        <rect x="268" y="182" width="100" height="214" rx="15" fill="#fff" />
        <rect x="278" y="196" width="80" height="58" rx="9" fill="#0a6aff" />
        <Bar x={278} y={266} w={70} h={10} o={0.85} />
        <Bar x={278} y={284} w={54} />
        <rect x="278" y="304" width="80" height="24" rx="12" fill="#0b0f19" />
      </>
    ),
  },
  sklepy: {
    from: "#39445c",
    to: "#0b0f19",
    art: (
      <>
        <circle cx="90" cy="60" r="170" fill="#0a6aff" opacity="0.28" />
        <g transform="rotate(-7 200 260)">
          <rect x="98" y="58" width="204" height="410" rx="34" fill="#05070c" />
          <rect x="106" y="66" width="188" height="394" rx="27" fill="#f6f8fb" />
          <Bar x={122} y={90} w={74} h={13} o={0.9} />
          <circle cx="270" cy="96" r="13" fill="#0a6aff" />
          <text x="270" y="100.5" textAnchor="middle" fontSize="12" fontWeight="700" fill="#fff">
            2
          </text>
          {[
            [122, 122, "#ffd9c2"],
            [204, 122, "#cfe0ff"],
            [122, 238, "#dfe5c9"],
            [204, 238, "#e6d9f2"],
          ].map(([x, y, c]) => (
            <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
              <rect width="74" height="74" rx="12" fill={String(c)} />
              <path d="M24 30h26l4 28H20ZM30 30a7 7 0 0 1 14 0" fill="#fff" stroke="#0b0f19" strokeWidth="2" strokeLinejoin="round" />
              <Bar x={0} y={82} w={56} o={0.7} />
              <Bar x={0} y={95} w={34} o={1} fill="#0a6aff" />
            </g>
          ))}
          <rect x="122" y="360" width="156" height="36" rx="18" fill="#0a6aff" />
        </g>
      </>
    ),
  },
  aplikacje: {
    from: "#eef1f6",
    to: "#aab6c9",
    art: (
      <>
        <circle cx="320" cy="90" r="160" fill="#fff" opacity="0.7" />
        <g transform="rotate(4 200 240)">
          <rect x="36" y="72" width="350" height="400" rx="26" fill="#0b0f19" />
          <rect x="46" y="82" width="330" height="380" rx="18" fill="#fff" />
          <Bar x={66} y={102} w={104} h={14} o={0.9} />
          <rect x="294" y="97" width="64" height="24" rx="12" fill="#0a6aff" />
          {[66, 126, 186, 246, 306].map((x, i) => (
            <g key={x}>
              <Bar x={x + 10} y={138} w={30} o={0.35} />
              <rect x={x} y="156" width="52" height="290" rx="9" fill={i === 2 ? "#eaf2ff" : "#f4f6fa"} />
            </g>
          ))}
          {[
            [66, 168, 46, "#0a6aff"],
            [126, 196, 62, "#9cc3ff"],
            [186, 164, 40, "#0b0f19"],
            [186, 214, 66, "#0a6aff"],
            [246, 180, 52, "#cfe0ff"],
            [306, 210, 48, "#0b0f19"],
            [66, 236, 58, "#cfe0ff"],
            [246, 250, 44, "#0a6aff"],
          ].map(([x, y, h, c]) => (
            <rect key={`${x}-${y}`} x={x} y={y} width="52" height={h} rx="8" fill={String(c)} />
          ))}
        </g>
      </>
    ),
  },
};

export function Scene({ id, color }: { id: string; color: string }) {
  const scene = SCENES[id];
  const g = `sv-scene-${id}`;
  return (
    <svg className="sv-scene" viewBox="0 0 400 500" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="0.4" y2="1">
          <stop stopColor={scene?.from ?? color} />
          <stop offset="1" stopColor={scene?.to ?? color} />
        </linearGradient>
      </defs>
      <rect width="400" height="500" fill={`url(#${g})`} />
      {scene?.art}
    </svg>
  );
}
