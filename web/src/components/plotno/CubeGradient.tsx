"use client";

import { useId, type CSSProperties } from "react";

/**
 * Wzór „cubic gradient”: płynny gradient tła, a na nim siatka zaokrąglonych, półprzezroczystych kafelków
 * (jak matowe szkło). Każdy kafelek ma jaśniejszą górę i jasną krawędź od lewego górnego rogu, a cień
 * od prawego dolnego – dzięki temu wygląda jak lekko wypukła kostka. Szczeliny między kafelkami to czyste tło,
 * więc wychodzą odrobinę ciemniejsze od kafelków.
 *
 * Kafelki to wzór SVG (<pattern>), a nie setki elementów DOM – jeden węzeł niezależnie od rozmiaru ekranu.
 * Siatka jest wyśrodkowana: środek ekranu wypada na środku kafelka, więc boki są symetryczne.
 */
export type CubeGradientProps = {
  /** Bok kafelka w px. */
  size: number;
  /** Odstęp między kafelkami w px. */
  gap: number;
  /** Zaokrąglenie rogów kafelka w px. */
  radius: number;
  /** Krycie bieli na kafelku (0–1): im więcej, tym bardziej „mleczne” szkło. */
  face: number;
  /** Siła krawędzi – jasny brzeg u góry i z lewej, cień u dołu i z prawej (0–1). */
  rim: number;
  /** Tło pod kafelkami – dowolna wartość CSS background (gradienty). */
  background: string;
  className?: string;
  style?: CSSProperties;
};

export function CubeGradient({ size, gap, radius, face, rim, background, className, style }: CubeGradientProps) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const cell = size + gap;
  const r = Math.min(radius, size / 2);
  const inset = gap / 2;

  return (
    <div className={className} style={{ position: "relative", overflow: "hidden", background, ...style }}>
      <svg aria-hidden="true" width="100%" height="100%" style={{ position: "absolute", inset: 0, display: "block" }}>
        <defs>
          {/* Lico kafelka: u góry trochę więcej bieli niż u dołu. */}
          <linearGradient id={`${id}-face`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity={Math.min(1, face * 1.3)} />
            <stop offset="1" stopColor="#fff" stopOpacity={face * 0.6} />
          </linearGradient>
          {/* Krawędź: światło z lewego górnego rogu, cień w prawym dolnym. */}
          <linearGradient id={`${id}-rim`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity={rim} />
            <stop offset="0.42" stopColor="#fff" stopOpacity={rim * 0.12} />
            <stop offset="0.58" stopColor="#fff" stopOpacity="0" />
            <stop offset="1" stopColor="#1b1760" stopOpacity={rim * 0.28} />
          </linearGradient>
          {/* x/y = 50% i przesunięcie o pół komórki: środek kafelka w środku ekranu. */}
          <pattern
            id={`${id}-grid`}
            patternUnits="userSpaceOnUse"
            x="50%"
            y="50%"
            width={cell}
            height={cell}
            patternTransform={`translate(${-cell / 2} ${-cell / 2})`}
          >
            <rect x={inset} y={inset} width={size} height={size} rx={r} fill={`url(#${id}-face)`} />
            <rect
              x={inset + 0.5}
              y={inset + 0.5}
              width={size - 1}
              height={size - 1}
              rx={Math.max(0, r - 0.5)}
              fill="none"
              stroke={`url(#${id}-rim)`}
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${id}-grid)`} />
      </svg>
    </div>
  );
}
