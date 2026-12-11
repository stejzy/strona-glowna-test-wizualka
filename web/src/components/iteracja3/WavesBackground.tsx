"use client";

import { useEffect, useRef } from "react";
import { afterIntro } from "./afterIntro";
import { useBgVariant, useColorKey } from "./bgVariant";

/**
 * Linie tła hero – cienkie, nieregularne łuki rozchodzące się od prawego górnego rogu. Między liniami zwykłe tło,
 * bez cieni i odblasków. Zanikanie ku dołowi: maska w hero.css; z odległością od rogu linie też bledną.
 *
 * - wariant 2: grafitowe linie, rysowane raz (i ponownie po zmianie rozmiaru) – bez animacji;
 * - wariant 3: te same linie w kolorze – przy rogu niebieskie, z odległością coraz mniej niebieskie (przechodzą
 *   w grafit wariantu 2) – i powoli płyną od rogu ku lewemu dolnemu rogowi. Każda linia zachowuje swój kształt,
 *   tylko się oddala (przy rogu, poza ekranem, dochodzą nowe), a fale lekko przesuwają się wzdłuż łuków;
 * - wariant 4: linie stoją w miejscu (jak w wariancie 2), a przez nie przechodzi fala koloru: od rogu ku lewemu
 *   dolnemu rogowi biegną płynne pasma akcentu (dwie fale o różnej długości i tempie – nie powtarza się
 *   mechanicznie), poza nimi linie są grafitowe; im dalej od rogu, tym fala słabsza. Linie rysujemy raz do
 *   osobnego canvasu, a co klatkę nakładamy na nie kolor (source-in z gradientem radialnym) – tanio.
 *   Fala trwa WAVE_LIFE_S, potem gaśnie i pętla staje – ruch w tle nie konkuruje z czytaniem.
 *
 * Animacje ~30 kl./s, pauza poza ekranem i w ukrytej karcie; przy „ogranicz ruch” stoją.
 */
const GAP = 34; // odstęp między liniami (px)
const AMP = 30; // wychylenie fal (px) z dala od rogu
const FREQS = [1.3, 2.9, 5.1]; // liczba fal wzdłuż łuku (trzy składowe)
const DRIFT = 0.06; // jak szybko kształt zmienia się z linii na linię
const LINE_ALPHA = 0.13; // krycie linii przy rogu

// Stałe fazy i udziały składowych – zawsze ten sam kształt.
const PHASES = [0.7, 2.3, 4.1];
const WEIGHTS = [0.6, 0.3, 0.1];
const DRIFT_MUL = [1, 1.7, 2.6];

const INK_DEFAULT = [12, 21, 24];
let INK = INK_DEFAULT; // kolor linii z kolorystyki: --wave-rgb na .i3-root (hero.css), czytany przy starcie
const BLUE = [22, 160, 174]; // ciemniejszy stopień akcentu (#72e1ea, ten sam odcień) – linie wariantów 3 i 4
const BLUE_ALPHA = 0.8; // krycie niebieskich linii (jaśniejsze niż grafit, więc mocniej kryją)

/* Wariant 3. */
const BLUE_REACH = 0.75; // na jakiej części zasięgu linie tracą niebieski (dalej – grafit jak w wariancie 2)
const SPEED = 7; // px/s – tempo oddalania się linii od rogu
const FLOW = 0.05; // rad/s – przesuwanie się fal wzdłuż łuków

/* Wariant 4: fale koloru – [długość (px), tempo (px/s), udział]. */
const COLOR_WAVES = [
  [360, 23, 0.65],
  [230, 15.5, 0.35],
] as const;
const WAVE_SHARPNESS = 2.4; // >1 – węższe grzbiety, szersze przerwy grafitu między nimi
const WAVE_REACH = 0.6; // na jakiej części zasięgu fala gaśnie – trzyma się przy rogu, z dala od tytułu
const WAVE_LIFE_S = 12; // po tylu sekundach fala gaśnie (ostatnie WAVE_FADE_S) i pętla się zatrzymuje
const WAVE_FADE_S = 3;
const WAVE_GAIN = 1.6; // siła koloru w grzbiecie fali
const WAVE_STOPS = 180; // gęstość gradientu (punktów na cały promień)

const FRAME_MS = 33;

type Mode = "ink" | "flat" | "blue" | "mask";

/** Środek łuków względem prawego górnego rogu tła (px) – wspólny z wstęgą „Po liniach” (Ribbon.tsx). */
export const WAVES_CENTER = { dx: 60, dy: -90 } as const;
/** Promień pierwszej linii i odstęp między liniami (px). */
export const WAVES_FIRST_R = 60;
export const WAVES_GAP = GAP;
/** Zakres kąta łuków (rad): od „w dół” do „w lewo”; u = 0..1 w waveRadius odpowiada temu zakresowi. */
export const WAVES_T0 = (80 * Math.PI) / 180;
export const WAVES_T1 = (192 * Math.PI) / 180;

/**
 * Promień linii n (bazowy promień r) w miejscu u wzdłuż łuku – nieregularne fale z trzech składowych; flow przesuwa
 * fale wzdłuż łuków (wariant 3). Ten sam kształt powtarza wstęga „Po liniach” (Ribbon.tsx).
 */
export function waveRadius(r: number, n: number, u: number, flow = 0) {
  const amp = AMP * Math.min(1, r / 520); // przy samym rogu łuki prawie gładkie
  let off = 0;
  for (let k = 0; k < 3; k++) {
    off += WEIGHTS[k] * Math.sin(FREQS[k] * u * 2 * Math.PI + PHASES[k] + (n * DRIFT + flow) * DRIFT_MUL[k]);
  }
  return r + amp * off;
}

/** Geometria wspólna dla wszystkich wariantów: środek fal tuż za prawym górnym rogiem i zasięg. */
function geometry(w: number, h: number) {
  const cx = w + WAVES_CENTER.dx;
  const cy = WAVES_CENTER.dy;
  return { cx, cy, rMax: Math.hypot(cx, h - cy) };
}

function sizeCanvas(canvas: HTMLCanvasElement, w: number, h: number, dpr: number) {
  const W = Math.round(w * dpr);
  const H = Math.round(h * dpr);
  if (canvas.width !== W || canvas.height !== H) {
    canvas.width = W;
    canvas.height = H;
  }
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
}

/**
 * Rysuje linie. mode: „ink” – grafit (wariant 2), „flat” – grafit o stałym kryciu, bez zanikania (wariant 2b), „blue” – niebieskie przy rogu (wariant 3),
 * „mask” – czarne z samym zanikaniem z odległością (wariant 4: kolor nakłada się później).
 */
function drawLines(canvas: HTMLCanvasElement, w: number, h: number, dpr: number, mode: Mode, time: number) {
  sizeCanvas(canvas, w, h, dpr);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.lineWidth = 1;
  ctx.lineJoin = "round";

  const { cx, cy, rMax } = geometry(w, h);
  // Łuki od „w dół” do „w lewo” z zapasem, żeby sięgały krawędzi.
  const t0 = WAVES_T0;
  const t1 = WAVES_T1;

  // Przesunięcie od rogu (tylko wariant 3; inaczej time = 0): linia n leży na promieniu 60 + (n − first)·GAP + offset.
  // Gdy przesunięcie przekroczy GAP, numeracja przeskakuje o jeden – każda linia zachowuje kształt (zależy od n),
  // a przy rogu dochodzi nowa.
  const shift = time * SPEED;
  const first = -Math.floor(shift / GAP);
  const offset = shift - Math.floor(shift / GAP) * GAP;
  const flow = time * FLOW;

  for (let i = 0; ; i++) {
    const n = first + i;
    const r = WAVES_FIRST_R + i * GAP + offset;
    if (r >= rMax) break;
    const fade = mode === "flat" ? 1 : Math.pow(1 - r / rMax, 0.85);
    const steps = Math.max(24, Math.ceil((r * (t1 - t0)) / 8));

    let rgb = INK;
    let alpha = LINE_ALPHA;
    if (mode === "blue") {
      // Im dalej od rogu, tym mniej niebieskiego: kolor i krycie przechodzą w grafit wariantu 2.
      const e = Math.pow(Math.min(1, r / (rMax * BLUE_REACH)), 1.4); // niebieski trzyma się dłużej przy rogu
      rgb = BLUE.map((c, k) => Math.round(c + (INK[k] - c) * e));
      alpha = BLUE_ALPHA + (LINE_ALPHA - BLUE_ALPHA) * e;
    } else if (mode === "mask") {
      rgb = [0, 0, 0];
      alpha = 1;
    }
    ctx.strokeStyle = `rgba(${rgb.join(", ")}, ${(alpha * fade).toFixed(3)})`;
    ctx.beginPath();
    for (let j = 0; j <= steps; j++) {
      const u = j / steps;
      const t = t0 + (t1 - t0) * u;
      const rr = waveRadius(r, n, u, flow);
      const x = cx + rr * Math.cos(t);
      const y = cy + rr * Math.sin(t);
      if (j === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

/**
 * Wariant 4: nieruchome linie (maska) zabarwione falą koloru. Gradient radialny od rogu: w grzbiecie fali
 * niebieski i mocniejsze krycie, między grzbietami grafit wariantu 2. Linie są nieregularne, a pasma koloru
 * okrągłe – każda linia przechodzi przez pasmo pod kątem, więc kolor płynie wzdłuż niej gradientem.
 */
function paintColorWave(canvas: HTMLCanvasElement, mask: HTMLCanvasElement, w: number, h: number, dpr: number, time: number) {
  // Obwiednia: pełna siła do WAVE_LIFE_S − WAVE_FADE_S, potem łagodnie do zera.
  const life = Math.max(0, Math.min(1, (WAVE_LIFE_S - time) / WAVE_FADE_S));
  sizeCanvas(canvas, w, h, dpr);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = "source-over";
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(mask, 0, 0);

  const { cx, cy, rMax } = geometry(w, h);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rMax);
  for (let i = 0; i <= WAVE_STOPS; i++) {
    const p = i / WAVE_STOPS;
    const rho = p * rMax;
    let crest = 0;
    for (const [length, speed, weight] of COLOR_WAVES) {
      const c = 0.5 + 0.5 * Math.cos(((rho - time * speed) / length) * 2 * Math.PI); // grzbiet biegnie od rogu
      crest += weight * Math.pow(c, WAVE_SHARPNESS);
    }
    const reach = Math.max(0, 1 - Math.pow(Math.min(1, rho / (rMax * WAVE_REACH)), 1.3)); // dalej od rogu – słabiej
    const b = Math.min(1, crest * reach * WAVE_GAIN) * life;
    const rgb = BLUE.map((c, k) => Math.round(INK[k] + (c - INK[k]) * b));
    const alpha = LINE_ALPHA + (BLUE_ALPHA - LINE_ALPHA) * b;
    g.addColorStop(p, `rgba(${rgb.join(", ")}, ${alpha.toFixed(3)})`);
  }
  // Kolor tylko tam, gdzie są linie: wynik = kolor gradientu × krycie linii z maski.
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = "source-over";
}

/** Rysowanie i pętla animacji linii; zwraca sprzątanie. */
function startWaves(wrap: HTMLDivElement, mode: "static" | "flat" | "moving" | "colorWave"): () => void {
  const rgb = getComputedStyle(wrap).getPropertyValue("--wave-rgb").trim().split(/[\s,]+/).map(Number);
  INK = rgb.length === 3 && rgb.every((c) => Number.isFinite(c)) ? rgb : INK_DEFAULT;
  const canvas = document.createElement("canvas");
  wrap.appendChild(canvas);
  const mask = mode === "colorWave" ? document.createElement("canvas") : null;
  let width = 0;
  let height = 0;
  let time = 0;
  const dpr = () => Math.min(2, window.devicePixelRatio || 1);
  const draw = () => {
    if (width <= 0 || height <= 0) return;
    if (mask) paintColorWave(canvas, mask, width, height, dpr(), time);
    else drawLines(canvas, width, height, dpr(), mode === "moving" ? "blue" : mode === "flat" ? "flat" : "ink", time);
  };

  let resizeRaf = 0;
  // ResizeObserver woła się od razu po podłączeniu, a potem przy każdej zmianie rozmiaru hero.
  const ro = new ResizeObserver(() => {
    cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(() => {
      ({ width, height } = wrap.getBoundingClientRect());
      if (mask && width > 0 && height > 0) drawLines(mask, width, height, dpr(), "mask", 0);
      draw();
    });
  });
  ro.observe(wrap);

  // Warianty 3 i 4: pętla animacji.
  let raf = 0;
  let io: IntersectionObserver | null = null;
  if ((mode === "moving" || mode === "colorWave") && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let onScreen = true;
    io = new IntersectionObserver(([entry]) => (onScreen = entry.isIntersecting));
    io.observe(wrap);
    let prev = performance.now();
    let last = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.1, (now - prev) / 1000);
      prev = now;
      if (!onScreen || document.hidden) return;
      time += dt;
      if (now - last < FRAME_MS) return;
      last = now;
      draw();
      if (mode === "colorWave" && time >= WAVE_LIFE_S) cancelAnimationFrame(raf); // fala zgasła – dalej same linie
    };
    raf = requestAnimationFrame(tick);
  }

  return () => {
    ro.disconnect();
    io?.disconnect();
    cancelAnimationFrame(resizeRaf);
    cancelAnimationFrame(raf);
    canvas.remove();
  };
}

export function WavesBackground({ className }: { className?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const variant = useBgVariant();
  const colors = useColorKey(); // zmiana kolorów – linie rysowane od nowa
  // 2b: te same linie co 2, ale o stałym kolorze (bez zanikania); przycięcie do kolumny i brak maski – hero.css.
  const active = variant === "2" || variant === "2b" || variant === "3" || variant === "4";
  const mode = variant === "2b" ? "flat" : variant === "3" ? "moving" : variant === "4" ? "colorWave" : "static";

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || !active) return;
    let stop: (() => void) | null = null;
    const cancel = afterIntro(wrap, () => {
      stop = startWaves(wrap, mode);
    });
    return () => {
      cancel();
      stop?.();
    };
  }, [active, mode, colors]);

  return <div ref={wrapRef} aria-hidden="true" className={className} />;
}
