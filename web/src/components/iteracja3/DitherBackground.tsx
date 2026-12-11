"use client";

import { useEffect, useRef } from "react";
import { afterIntro } from "./afterIntro";
import { useBgVariant, useColorKey } from "./bgVariant";

/**
 * Tło hero: wolno dryfująca „chmura” zamieniona w raster kropek (dithering macierzą Bayera 4×4)
 * i błękitny ślad pod kursorem (tylko mysz); po wjeździe kursora na przycisk lub link z data-dither-sink ślad jest „wciągany” do niego.
 * Desktop (≥ 861 px): efekt na całym hero albo tylko w ramie (prop framed).
 * Telefon (≤ 860 px): od dolnej linii nagłówka w dół, na całą szerokość; nad zdjęciem raster płynnie wygasa.
 *
 * Dlaczego lekkie:
 * - canvas ma rozdzielczość „1 kropka = 1 piksel” (kropka = CELL px CSS), przeglądarka powiększa go bez rozmywania
 *   (image-rendering: pixelated) – kilkadziesiąt razy mniej pikseli niż pełna rozdzielczość ekranu,
 * - jeden przebieg shadera na klatkę, bez symulacji płynu: ślad kursora to kilkanaście punktów, które bledną
 *   i się zwężają (świeży przy kursorze jest największy, ogon wysmukla się z czasem),
 * - ok. 30 klatek/s, rysowanie wstrzymane, gdy hero jest poza ekranem albo karta w tle,
 * - przy „ograniczaniu ruchu” w systemie rysujemy jedną nieruchomą klatkę, bez śladu kursora.
 */

const CELL = 3; // rozmiar jednej kropki rastra w px CSS
const MAX_POINTS = 24; // ile ostatnich pozycji kursora tworzy ślad
const GPU_POINTS = 48; // tyle plam przyjmuje shader: ślad + ślady właśnie wciągane przez przyciski
// Wciąganie smugi: gdy kursor wjedzie na przycisk lub link z atrybutem data-dither-sink, ślad cofa się po własnej drodze do punktu wejścia,
// coraz szybciej (jak zassany), zwęża się i gaśnie pod przyciskiem.
const SINK_MS = 450;
const SINK_SELECTOR = "[data-dither-sink]";
const POINT_SPACING = 5; // px CSS – co tyle dodajemy punkt śladu
const TRAIL_RADIUS = 25; // px CSS – promień świeżej plamy pod kursorem
const TRAIL_MIN_RADIUS = 0.3; // do takiej części promienia zwęża się stary ślad
const TRAIL_LIFE = 0.6; // s – po takim czasie punkt śladu blednie ~2,7×
const TRAIL_TAPER = 0.35; // s – po takim czasie punkt śladu zwęża się ~2,7× (szybciej niż blednie → ogon się wysmukla)
const FRAME_MS = 1000 / 30;
// Na telefonie/tablecie kadr jest wąski i wysoki: z domyślnym przesunięciem szumu chmura siedzi głównie u góry.
// Ten „seed” (dobrany symulacją) daje kropki równo w górnej, środkowej i dolnej części kadru od pierwszej sekundy.
const MOBILE_SEED: [number, number] = [4.5, 15.3];

const VERTEX = `
attribute vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
`;

const FRAGMENT = `
precision mediump float;

uniform vec2 u_res;               // rozmiar canvasa w kropkach
uniform float u_time;             // s
uniform vec4 u_points[${GPU_POINTS}]; // x, y (w kropkach, y w górę), siła, promień (w kropkach)
uniform vec4 u_frame;             // obszar z efektem: x0, y0, x1, y1 w px CSS (y w górę); poza nim stały kolor tła
uniform vec2 u_fade;              // wygaszanie w pionie (px CSS, y w górę): poniżej x brak kropek, powyżej y pełna gęstość
uniform vec2 u_seed;              // przesunięcie szumu (na desktopie 0,0)

uniform vec3 BG;                  // tło i kropki rastra – z kolorystyki (--dither-bg / --dither-dot, hero.css)
uniform vec3 DOT;
uniform vec3 GLOW;                // kolor akcentu pod kursorem (--acc-rgb)

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    v += a * noise(p);
    p = p * 2.03 + vec2(17.1, 9.2);
    a *= 0.5;
  }
  return v;
}

// Próg z macierzy Bayera 4×4 (0 … 15/16) dla danej kropki.
float bayer2(vec2 a) {
  a = floor(a);
  return fract(dot(a, vec2(0.5, a.y * 0.75)));
}
float bayer4(vec2 a) {
  return bayer2(0.5 * a) * 0.25 + bayer2(a);
}

void main() {
  vec2 cell = floor(gl_FragCoord.xy);
  vec2 uv = cell / u_res.y;

  // Chmura: szum z lekkim zawirowaniem, powoli dryfuje po skosie.
  float t = u_time * 0.035;
  vec2 q = uv * 1.7 + vec2(t, -t * 0.6) + u_seed;
  vec2 warp = vec2(fbm(q + vec2(3.1, 7.7)), fbm(q + vec2(8.3, 2.8)));
  float cloud = fbm(q + (warp - 0.5) * 1.8);
  float base = smoothstep(0.42, 0.74, cloud) * 0.6;

  // Ślad kursora: suma plam, które z wiekiem bledną i się zwężają (świeże przy kursorze są największe).
  float trail = 0.0;
  for (int i = 0; i < ${GPU_POINTS}; i++) {
    vec4 p = u_points[i];
    if (p.z <= 0.0) continue;
    vec2 d = (cell - p.xy) / p.w;
    trail += p.z * exp(-dot(d, d));
  }
  trail = clamp(trail, 0.0, 1.0);

  // Gęstość kropek: chmura + ślad; dithering zamienia ją na włączone/wyłączone kropki.
  float density = min(base + trail * 0.6, 0.75) * smoothstep(u_fade.x, u_fade.y, cell.y * ${CELL}.0);
  vec3 dotColor = mix(DOT, GLOW, smoothstep(0.05, 0.7, trail));
  float on = step(bayer4(cell) + 0.001, density);

  // Kropka pokazuje się tylko, gdy cała mieści się w obszarze u_frame.
  vec2 lo = cell * ${CELL}.0;
  vec2 hi = lo + ${CELL}.0;
  float inside = step(u_frame.x, lo.x) * step(u_frame.y, lo.y) * step(hi.x, u_frame.z) * step(hi.y, u_frame.w);

  gl_FragColor = vec4(mix(BG, dotColor, on * inside), 1.0);
}
`;

type TrailPoint = { x: number; y: number; t: number };

/** Ślad w trakcie wciągania: droga od punktu wejścia w przycisk (indeks 0) wstecz po śladzie. */
type Sink = {
  t0: number;
  path: { x: number; y: number }[];
  cum: number[]; // długość drogi od punktu wejścia do każdego wierzchołka
  items: { at: number; strength: number; radius: number }[]; // plamy: położenie na drodze (px), siła i promień z chwili wejścia
};

/** Punkt na łamanej sink.path w odległości dist (px) od punktu wejścia. */
function pointOnPath(sink: Sink, dist: number) {
  const { path, cum } = sink;
  if (dist <= 0) return path[0];
  for (let i = 1; i < path.length; i++) {
    if (cum[i] >= dist) {
      const seg = cum[i] - cum[i - 1] || 1;
      const k = (dist - cum[i - 1]) / seg;
      return { x: path[i - 1].x + (path[i].x - path[i - 1].x) * k, y: path[i - 1].y + (path[i].y - path[i - 1].y) * k };
    }
  }
  return path[path.length - 1];
}

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.warn("[DitherBackground]", gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/** Uruchamia tło w podanym kontenerze; zwraca funkcję sprzątającą. */
/**
 * Obszar z efektem w wariancie „tylko w ramie”: od dolnej linii nagłówka do górnej linii pustego pasa na dole,
 * między pionowymi liniami kolumny treści. Krawędzie wskazują w Hero atrybuty data-dither-frame (top / bottom / column).
 * Zwraca prostokąt w px CSS względem kontenera tła (y w dół) albo null, gdy czegoś brakuje.
 */
function measureFrame(wrap: HTMLElement, mobile: boolean) {
  const root = wrap.parentElement;
  const top = root?.querySelector("[data-dither-frame=\"top\"]");
  if (mobile) {
    // Telefon: od nagłówka do dołu hero; pełna gęstość do 84 px nad czubkiem postaci, zero od 16 px w jej głąb.
    // Zdjęcie jest dosunięte do dołu pudełka (object-fit: contain), więc jego górę liczymy z proporcji kadru.
    if (!top) return null;
    const base = wrap.getBoundingClientRect();
    const fade = root?.querySelector<HTMLElement>("[data-dither-fade]");
    let fadeTop = Infinity;
    if (fade) {
      const box = fade.getBoundingClientRect();
      const ratio = Number(fade.dataset.ditherFade) || 0;
      fadeTop = box.bottom - Math.min(box.height, box.width * ratio) - base.top;
    }
    return {
      left: 0,
      right: base.width,
      top: top.getBoundingClientRect().bottom - base.top,
      bottom: base.height,
      fadeFull: fadeTop - 84,
      fadeZero: fadeTop + 16,
    };
  }
  const bottom = root?.querySelector("[data-dither-frame=\"bottom\"]");
  const column = root?.querySelector("[data-dither-frame=\"column\"]");
  if (!top || !bottom || !column) return null;
  const base = wrap.getBoundingClientRect();
  const col = column.getBoundingClientRect();
  const columnStyle = getComputedStyle(column);
  return {
    // Bez pionowych linii siatki (obramowanie kolumny, --rule).
    left: col.left - base.left + parseFloat(columnStyle.borderLeftWidth),
    right: col.right - base.left - parseFloat(columnStyle.borderRightWidth),
    top: top.getBoundingClientRect().bottom - base.top,
    bottom: bottom.getBoundingClientRect().top - base.top,
    fadeFull: Infinity,
    fadeZero: Infinity,
  };
}

function start(wrap: HTMLElement, isFramed: () => boolean, mobile: boolean): () => void {
  const canvas = document.createElement("canvas");
  wrap.appendChild(canvas);
  const gl = canvas.getContext("webgl", { antialias: false, depth: false, stencil: false, powerPreference: "low-power" });
  const removeCanvas = () => canvas.remove();
  if (!gl) return removeCanvas;

  const vs = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  const program = gl.createProgram();
  if (!vs || !fs || !program) return removeCanvas;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return removeCanvas;
  gl.useProgram(program);

  // Jeden trójkąt zakrywający cały ekran.
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(program, "a_pos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(program, "u_res");
  const uTime = gl.getUniformLocation(program, "u_time");
  const uPoints = gl.getUniformLocation(program, "u_points");
  const uFrame = gl.getUniformLocation(program, "u_frame");
  const uFade = gl.getUniformLocation(program, "u_fade");
  // Kolory ze zmiennych CSS (trójki RGB 0–255, hero.css); domyślnie jasna wersja.
  const styles = getComputedStyle(wrap);
  const rgbVar = (name: string, fallback: number[]) => {
    const v = styles.getPropertyValue(name).trim().split(/[\s,]+/).map(Number);
    return (v.length === 3 && v.every((c) => Number.isFinite(c)) ? v : fallback).map((c) => c / 255);
  };
  gl.uniform3fv(gl.getUniformLocation(program, "BG"), rgbVar("--dither-bg", [238, 241, 242]));
  gl.uniform3fv(gl.getUniformLocation(program, "DOT"), rgbVar("--dither-dot", [221, 227, 229]));
  gl.uniform3fv(gl.getUniformLocation(program, "GLOW"), rgbVar("--acc-rgb", [114, 225, 234]));
  gl.uniform2f(gl.getUniformLocation(program, "u_seed"), mobile ? MOBILE_SEED[0] : 0, mobile ? MOBILE_SEED[1] : 0);

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const points: TrailPoint[] = [];
  const pointData = new Float32Array(GPU_POINTS * 4);
  let sinks: Sink[] = [];
  let overButton = false;

  const strengthAt = (age: number) => 0.9 * Math.exp(-age / TRAIL_LIFE);
  const radiusAt = (age: number) => (TRAIL_RADIUS / CELL) * (TRAIL_MIN_RADIUS + (1 - TRAIL_MIN_RADIUS) * Math.exp(-age / TRAIL_TAPER));

  /** Kursor wjechał na przycisk w (x, y): cały obecny ślad przechodzi w tryb wciągania. */
  const absorb = (x: number, y: number, now: number) => {
    if (!points.length) return;
    const path = [{ x, y }];
    const cum = [0];
    const items: Sink["items"] = [];
    for (let i = points.length - 1; i >= 0; i--) {
      const p = points[i];
      const prev = path[path.length - 1];
      path.push({ x: p.x, y: p.y });
      cum.push(cum[cum.length - 1] + Math.hypot(p.x - prev.x, p.y - prev.y));
      const age = (now - p.t) / 1000;
      items.push({ at: cum[cum.length - 1], strength: strengthAt(age), radius: radiusAt(age) });
    }
    sinks.push({ t0: now, path, cum, items });
    points.length = 0;
  };
  const t0 = performance.now();
  let cssW = 0;
  let canvasH = 0; // wysokość canvasa w px CSS (wielokrotność CELL, ≥ wysokości kontenera)
  let frame: ReturnType<typeof measureFrame> = null;

  const draw = (now: number) => {
    const time = reduceMotion ? 0 : (now - t0) / 1000;
    if ((mobile || isFramed()) && frame) {
      gl.uniform4f(uFrame, frame.left, canvasH - frame.bottom, frame.right, canvasH - frame.top);
    } else {
      gl.uniform4f(uFrame, -1e5, -1e5, 1e5, 1e5);
    }
    if (frame && Number.isFinite(frame.fadeZero)) {
      gl.uniform2f(uFade, canvasH - frame.fadeZero, canvasH - frame.fadeFull);
    } else {
      gl.uniform2f(uFade, -2e5, -1e5); // bez wygaszania
    }
    pointData.fill(0);
    let n = 0;
    const put = (x: number, y: number, strength: number, radius: number) => {
      if (n >= GPU_POINTS) return;
      const o = n++ * 4;
      pointData[o] = x / CELL;
      pointData[o + 1] = (canvasH - y) / CELL;
      pointData[o + 2] = strength;
      pointData[o + 3] = radius;
    };
    for (const p of points) {
      const age = (now - p.t) / 1000;
      put(p.x, p.y, strengthAt(age), radiusAt(age));
    }
    // Wciągane ślady: koniec drogi „dojeżdża” do punktu wejścia z przyspieszeniem (ease-in), plamy zwężają się i gasną.
    sinks = sinks.filter((s) => now - s.t0 < SINK_MS);
    for (const s of sinks) {
      const k = (now - s.t0) / SINK_MS;
      const pull = (s.cum[s.cum.length - 1] + 1) * k * k;
      const fade = 1 - k * k;
      for (const it of s.items) {
        const q = pointOnPath(s, it.at - pull);
        put(q.x, q.y, it.strength * fade, it.radius * (1 - 0.6 * k));
      }
    }
    gl.uniform1f(uTime, time);
    gl.uniform4fv(uPoints, pointData);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const resize = () => {
    const rect = wrap.getBoundingClientRect();
    cssW = rect.width;
    const w = Math.max(1, Math.ceil(cssW / CELL));
    const h = Math.max(1, Math.ceil(rect.height / CELL));
    canvasH = h * CELL;
    frame = measureFrame(wrap, mobile);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      // Dokładnie CELL px na kropkę – bez niecałkowitego skalowania.
      canvas.style.width = `${w * CELL}px`;
      canvas.style.height = `${h * CELL}px`;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uRes, w, h);
    }
    draw(performance.now());
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(wrap);
  resize();

  // Ruch myszy: nowy punkt śladu co kilka px.
  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const rect = wrap.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    // Na przycisku nie rysujemy śladu; w chwili wjazdu przycisk „wciąga” dotychczasową smugę.
    const onButton = e.target instanceof Element && e.target.closest(SINK_SELECTOR) !== null;
    if (onButton) {
      if (!overButton) absorb(x, y, performance.now());
      overButton = true;
      return;
    }
    overButton = false;
    if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;
    const last = points[points.length - 1];
    if (last && Math.hypot(last.x - x, last.y - y) < POINT_SPACING) return;
    points.push({ x, y, t: performance.now() });
    if (points.length > MAX_POINTS) points.shift();
  };

  // Rysujemy tylko, gdy hero jest na ekranie i karta jest widoczna.
  let onScreen = true;
  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
  });
  io.observe(wrap);

  let raf = 0;
  let last = 0;
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    if (!onScreen || document.hidden || now - last < FRAME_MS) return;
    last = now;
    // Punkty śladu, które już wygasły, wyrzucamy.
    while (points.length && now - points[0].t > TRAIL_LIFE * 5000) points.shift();
    draw(now);
  };

  if (!reduceMotion) {
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    raf = requestAnimationFrame(tick);
  }

  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener("pointermove", onPointerMove);
    resizeObserver.disconnect();
    io.disconnect();
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    removeCanvas();
  };
}

/**
 * framed = false: efekt na całym hero; framed = true: tylko wewnątrz ramy (bez nagłówka, bocznych pasów i pustego pasa
 * na dole – tam stały kolor tła).
 */
export function DitherBackground({ className, framed = false }: { className?: string; framed?: boolean }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const active = useBgVariant() === "1"; // raster tylko w wariancie 1 – inaczej bez kontekstu WebGL
  const colors = useColorKey(); // zmiana kolorów – raster startuje od nowa z nowymi kolorami
  // Czytane przy każdej klatce – zmiana wariantu nie restartuje WebGL.
  const framedRef = useRef(framed);
  useEffect(() => {
    framedRef.current = framed;
  }, [framed]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || !active) return;
    // Przy przejściu między desktopem a telefonem restartujemy tło w drugim trybie.
    const desktop = window.matchMedia("(min-width: 861px)");
    let stop: (() => void) | null = null;
    const sync = () => {
      stop?.();
      stop = start(wrap, () => framedRef.current, !desktop.matches);
    };
    const cancel = afterIntro(wrap, () => {
      sync();
      desktop.addEventListener("change", sync);
    });
    return () => {
      cancel();
      desktop.removeEventListener("change", sync);
      stop?.();
    };
  }, [active, colors]);

  return <div ref={wrapRef} aria-hidden="true" className={className} />;
}
