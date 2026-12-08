"use client";

import { useContext, useEffect, useId, useMemo, useRef } from "react";
import { ACCENTS } from "../accents";
import { HeroDemoContext } from "../HeroDemoContext";
import { NOISE } from "./MinimalBackdrops";

/** Kolory warstw od zewnętrznej (najjaśniejszej) do rdzenia: [góra, dół] – u góry odrobinę różu, u dołu brzoskwinia. */
const COLORS: [string, string][] = [
  ["#FDF1EE", "#FEF5EC"],
  ["#FBE3E3", "#FDEADC"],
  ["#F9D1D1", "#FCDBC5"],
  ["#F7BCBA", "#FBC8A9"],
  ["#F4A6A0", "#F9B48C"],
  ["#F2907F", "#F79F6F"],
  ["#EF7A60", "#F58A53"],
  ["#EC6646", "#F2733B"],
  ["#E9552F", "#EF5F27"],
  ["#E64A20", "#EC5219"],
  ["#E24316", "#E94A12"],
];

const R = 90; // promień bazowy w układzie -100..100

/* Powiew: tempo (rad/s) zmian kształtu i opóźnienie fali między warstwami. Małe liczby = spokojniejszy ruch. */
const SPEED = [0.12, 0.09, 0.17]; // trzy harmoniczne kształtu (pełny cykl ~50–70 s)
const SWAY = 0.4; // kołysanie całej warstwy
const LAG = 0.32; // o ile każda kolejna warstwa „spóźnia się” za poprzednią – fala przechodząca przez plamę
const BILLOW = 0.15; // przesuwanie się kłębów wzdłuż brzegu (wersja chmurkowa)

/**
 * Promień obrysu warstwy `k` pod kątem `a` w chwili `t`: kilka łagodnych harmonicznych, lekko przesuniętych
 * między warstwami (efekt warstwic). Z czasem fazy harmonicznych powoli płyną – kształt „faluje”.
 */
function radius(k: number, a: number, cloudy: boolean, t: number) {
  const s = 1 - k * 0.078;
  const tk = t - k * LAG;
  let r =
    R *
    s *
    (1 +
      0.16 * Math.sin(2 * a + 0.6 + k * 0.12 + tk * SPEED[0]) +
      0.09 * Math.sin(3 * a + 2.1 - k * 0.18 - tk * SPEED[1]) +
      0.04 * Math.sin(5 * a + 1.3 + k * 0.3 + tk * SPEED[2]));
  if (cloudy) {
    // Kłęby: obłe „garby” na brzegu (|sin|^0.45 daje zaokrąglone wybrzuszenia z wcięciami między nimi).
    const bumps = 12 - Math.floor(k / 3);
    r *= 1 + 0.06 * Math.pow(Math.abs(Math.sin((bumps * a) / 2 + k * 0.45 + tk * BILLOW)), 0.45);
  }
  return r;
}

/** Obrys warstwy jako ścieżka SVG. Gładka – krzywe Catmulla-Roma; chmurkowa – gęsta łamana (zachowuje wcięcia). */
function outline(k: number, cloudy: boolean, t = 0) {
  const n = cloudy ? 240 : 72;
  // Kolejne warstwy przesuwają się ku rdzeniowi (lewa góra kształtu) i lekko się kołyszą – z opóźnieniem względem sąsiednich.
  const tk = t - k * LAG;
  const ox = -k * 2.4 + Math.sin(tk * SWAY) * 1.6;
  const oy = -k * 1.7 + Math.cos(tk * SWAY * 0.8) * 1.1;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const r = radius(k, a, cloudy, t);
    return [ox + Math.cos(a) * r, oy + Math.sin(a) * r] as const;
  });
  const f = (v: number) => v.toFixed(2);
  if (cloudy) return `M${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(" L")}Z`;
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    d += ` C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return `${d}Z`;
}


const FRAME_MS = 33; // ~30 klatek/s – przy tak wolnym ruchu w zupełności wystarczy

/**
 * Jedna plama warstwic. Każda warstwa ma delikatny cień, żeby było widać „stopnie”.
 * Animacja: obrysy przeliczamy co klatkę i podmieniamy atrybut `d` bez renderu Reacta.
 * `offset` (s) rozsynchronizowuje plamy. Pauza poza ekranem i w ukrytej karcie; „ogranicz ruch” = bez animacji.
 */
function TopoBlob({
  cloudy,
  className,
  offset = 0,
  colors,
  shadow,
}: {
  cloudy: boolean;
  className: string;
  offset?: number;
  colors: [string, string][];
  shadow: string;
}) {
  const uid = useId().replace(/:/g, "");
  // Kształt startowy liczony już z przesunięciem czasu – pierwsza klatka animacji nie przeskakuje.
  const paths = useMemo(() => colors.map((_, k) => outline(k, cloudy, offset)), [colors, cloudy, offset]);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current!;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const els = Array.from(svg.querySelectorAll("path"));
    let visible = true;
    const io = new IntersectionObserver(([en]) => (visible = en.isIntersecting));
    io.observe(svg);
    const start = performance.now();
    let last = 0;
    let raf = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible || document.hidden || now - last < FRAME_MS) return;
      last = now;
      const t = (now - start) / 1000 + offset;
      els.forEach((el, k) => el.setAttribute("d", outline(k, cloudy, t)));
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [cloudy, offset]);
  return (
    <svg
      ref={svgRef}
      viewBox="-110 -110 220 220"
      aria-hidden="true"
      className={`absolute block overflow-visible ${className}`}
    >
      <defs>
        {colors.map(([top, bottom], k) => (
          <linearGradient key={k} id={`${uid}-g${k}`} x1="0.2" y1="0" x2="0.6" y2="1">
            <stop offset="0" stopColor={top} />
            <stop offset="1" stopColor={bottom} />
          </linearGradient>
        ))}
        <filter id={`${uid}-step`} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0.6" dy="1.2" stdDeviation="1.6" floodColor={shadow} floodOpacity="0.14" />
        </filter>
      </defs>
      {paths.map((d, k) => (
        <path key={k} d={d} fill={`url(#${uid}-g${k})`} filter={k > 0 ? `url(#${uid}-step)` : undefined} />
      ))}
    </svg>
  );
}

/** Dwie plamy w przeciwległych rogach (lewa góra i prawy dół); intensywny rdzeń schowany za krawędzią ekranu. Delikatnie falują. */
function TopoBackdrop({ cloudy }: { cloudy: boolean }) {
  // Kategoria „Kolor” w podglądzie: warstwy w kolorze wybranego akcentu (bez wyboru – oryginalne pomarańczowe).
  const { accent = 0 } = useContext(HeroDemoContext);
  const t = ACCENTS[accent]?.topo;
  const colors = t?.layers ?? COLORS;
  const shadow = t?.shadow ?? "#B3431A";
  const grain = ACCENTS[accent]?.grain === true;
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-white">
      {/* Środek każdej plamy leży dokładnie w rogu ekranu – róg zawsze przykrywają najgłębsze warstwy,
          niezależnie od falowania (żadnego białego prześwitu w samym rogu). Widać ćwiartkę plamy. */}
      <TopoBlob cloudy={cloudy} colors={colors} shadow={shadow} className="left-0 top-0 w-[64vw] min-w-[600px] -translate-x-1/2 -translate-y-1/2" />
      <TopoBlob
        cloudy={cloudy}
        colors={colors}
        shadow={shadow}
        offset={7}
        className="bottom-0 right-0 w-[68vw] min-w-[640px] translate-x-1/2 translate-y-1/2 rotate-180"
      />
      {/* Kolory-gradienty: ziarno jak w druku. Tryb „overlay” zostawia biel białą – faktura jest tylko na kolorze. */}
      {grain && <span className="absolute inset-0 block opacity-50 mix-blend-overlay" style={{ backgroundImage: NOISE }} />}
    </div>
  );
}

/** N · Warstwice gładkie */
export const TopoSmoothBackdrop = () => <TopoBackdrop cloudy={false} />;
/** O · Warstwice chmurkowe */
export const TopoCloudBackdrop = () => <TopoBackdrop cloudy />;
