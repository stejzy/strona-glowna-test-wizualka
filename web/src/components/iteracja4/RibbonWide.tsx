"use client";

import { useEffect, useRef } from "react";

/*
 * Iteracja 4 – wstęga z iteracji 3 (iteracja3/Ribbon.tsx: ta sama geometria, shadery i kolorystyka „1 · Ciemna”),
 * ale położona w POZIOMIE na całą szerokość hero: wchodzi z lewej krawędzi nisko i płynie w górę ku prawej
 * krawędzi (szkic z 2026-12-11). Oryginał z iteracji 3 zostaje nietknięty – to osobna kopia.
 *
 * Jak to działa: siatka wstęgi ma swoje położenie z iteracji 3 (MESH) i siedzi w grupie obróconej o −90° wokół osi
 * patrzenia (LAYOUT.rotate). Ta grupa siedzi w drugiej, którą przesuwamy (ułamki szerokości / wysokości płótna)
 * i skalujemy (bez rozciągania w poziomie, z lekkim spłaszczeniem w pionie – LAYOUT.squash). Sama wstęga jest przedłużona z obu końców (EXTEND), więc na szerokim ekranie
 * – do 2560 px, dalej strona już nie rośnie – widać po prostu jej dalszą część, a końce leżą za krawędziami.
 * Ekrany pionowe (telefon) mają osobny zestaw liczb.
 *
 * Start po załadowaniu strony z rozjaśnieniem, pauza poza ekranem i w ukrytej karcie, przy „ogranicz ruch” jedna
 * nieruchoma klatka.
 */

type Three = typeof import("three");

const PLANE = 400;
const SEG_X = 128;
const SEG_Y = 256;
/**
 * Przedłużenie wstęgi z obu końców (w długościach oryginału): przedłużony kawałek ma skręt i zgięcie z samego końca,
 * więc wstęga po prostu biegnie dalej w tę samą stronę. Dzięki temu na szerokim ekranie (do 2560 px) jej końce
 * leżą za krawędziami, bez rozciągania i bez rozmycia.
 */
const EXTEND = 0.9;
const SPLIT = [0.15, 0.5] as const; // odcinek (uv.y), na którym warstwy schodzą się w jeden pas ku lewemu końcowi
const MESH = {
  position: [380, -301.7, -11.1],
  rotation: [-0.4496, -0.1176, 1.8744],
  scale: [9, 8, 5],
} as const;
const TWIST_FREQ = [-0.65, 0.41, -0.58] as const;
const TWIST_POW = [3.63, 0.7, 3.95] as const;
const DISPLACE = { freqX: 0.005831, freqZ: 0.016001, amount: -7.821 };
const STRIPE_SPEED = 4e-5;
const TIME_OFFSET = 2 * 17500;

/**
 * Ułożenie wstęgi na płótnie. rotate – obrót całości (rad, dodatni = przeciwnie do wskazówek zegara);
 * x, y – przesunięcie środka sceny od środka płótna w ułamkach szerokości / wysokości (y w górę);
 * scale – skala na ekranie odniesienia refWidth × refHeight; na innym ekranie rośnie razem z węższym z dwóch wymiarów
 * (proporcje stałe, bez rozciągania w poziomie). Szerszy ekran odsłania po prostu dalszą część wstęgi.
 * squash – spłaszczenie w pionie (1 – bez): łagodniejsze wznoszenie po obu stronach skrętu przy tej samej grubości.
 * Włókna biegną wzdłuż wstęgi, więc spłaszczenie w pionie ich nie rozmywa (w przeciwieństwie do rozciągania w poziomie).
 * shift – dodatkowa zmiana na szerokich ekranach: dx (ułamek szerokości), dy (ułamek wysokości), drot (rad); 0 do
 * szerokości from, pełna od szerokości to, pomiędzy płynnie. Po przesunięciu w lewo wznosząca się prawa część
 * dochodziłaby przy prawej krawędzi do menu, a lewa schodziłaby pod dół – lekki obrót zgodnie z ruchem wskazówek
 * zegara (drot < 0) obniża prawą i podnosi lewą.
 */
type Shift = { dx: number; dy: number; drot: number; from: number; to: number };
type Layout = {
  rotate: number;
  x: number;
  y: number;
  scale: number;
  squash: number;
  refWidth: number;
  refHeight: number;
  shift?: Shift;
};
// Dobrane 2026-12-11 przy 1280–2560 px i 390 × 844 (wg obrysu klienta: prawa część poniżej nagłówka, mniej więcej
// 20–60% wysokości przy prawej krawędzi; skręt na ok. 78%; lewa część od ok. 60% w dół): obrót o ok. −87° kładzie wstęgę z iteracji 3 (szła z góry w prawy
// dół) w poziomie – jasny pas wchodzi z lewej nisko, skręt w środku, ciemny koniec wychodzi za prawą
// krawędź u góry. Lewa górna część zostaje wolna na hasło (etap 2).
const LAYOUT: { wide: Layout; tall: Layout } = {
  // shift (2026-12-11, szkic klienta): od ok. 1440 px skręt przesunięty w lewo o ~15% szerokości – bliżej przycisku;
  // poniżej ok. 1200 px bez zmian (tam układ klient zaakceptował).
  wide: {
    rotate: -1.52,
    x: 0.04,
    y: -0.16,
    scale: 0.76,
    squash: 0.5,
    refWidth: 1440,
    refHeight: 900,
    shift: { dx: -0.15, dy: 0, drot: -0.07, from: 1200, to: 1440 },
  },
  tall: { rotate: -Math.PI / 2, x: 0.1, y: -0.2, scale: 0.27, squash: 1, refWidth: 390, refHeight: 844 },
};

// Iteracja 3 rozmywała brzeg wstęgi przy bocznych ramach kolumny; tu wstęga ma iść ostro aż do krawędzi ekranu.
const BORDER_BLUR = 0.001;
const FIBRES = 240;
const SHEEN_SPEED = 1.4;
const STILL_TIME = 14;
const FRAME_MS = 1000 / 60;
const MAX_STEP_S = 0.064;
const DPR_CAP = 2;
/**
 * Kolor spodu („podeszwy”) lewej części wstęgi: a – przy zgięciu, b – przy brzegu (RGB 0–1). Lawenda z iteracji 3 była
 * tu za jaskrawa; klient wybrał 2026-12-11 z 5 wariantów „Głęboki błękit” (bliski błękitowi ze środka wstęgi).
 */
const SOLE = { a: [0.06, 0.3, 0.62], b: [0.1, 0.42, 0.72] } as const;
const TONE_FROM = 0.15; // od tego miejsca wzdłuż wstęgi (0 – jasny koniec) kolor już się nie rozjaśnia
// Najwięcej pikseli płótna (ok. 2560 × 1440 przy DPR 1): na ekranach 2K / 4K / Retina wstęga rysuje się w nieco
// niższej rozdzielczości – jest miękka, więc różnicy nie widać, a animacja nie obciąża karty.
const MAX_PIXELS = 3_700_000;
const ACCENT = [114, 225, 234] as const; // Sky Blue (iteracja 3)

/** Kolorystyka „1 · Ciemna” z iteracji 3 – granat przechodzący w akcent, spód w stronę indygo. */
const TONE = {
  deep: [0.05, 0.13, 0.3],
  mid: [0.08, 0.44, 0.66],
  light: [0.95, 0.99, 1.0],
  k: [-0.32, 1.2, 0.22, 0.55],
  screen: 0,
  backShift: 0.1,
  backTint: [0.3, 0.3, 0.9],
  backTintAmt: 0.45,
  backLight: 0,
  fibre: 0.4,
  edgeGlow: 0.25,
  contrast: 1.08,
  gloss: 0.1,
  sheen: 0.08,
} as const;

/**
 * Płaszczyzna złożona wzdłuż na pół (jak u Stripe'a): pozycje po złożeniu. Wydłużona o EXTEND z obu końców – uv.y
 * oryginału zostaje 0..1, przedłużenie ma uv.y poniżej 0 i powyżej 1.
 */
function foldedPlane(THREE: Three) {
  const length = PLANE * (1 + 2 * EXTEND);
  const geometry = new THREE.PlaneGeometry(PLANE, length, SEG_X, Math.round(SEG_Y * (1 + 2 * EXTEND)));
  const pos = geometry.getAttribute("position");
  const uv = geometry.getAttribute("uv");
  const p = new THREE.Vector3();
  const ax = new THREE.Vector3(1, 0, 0);
  const ay = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i);
    uv.setY(i, p.y / PLANE + 0.5);
    const v = Math.min(1, Math.max(0, p.y / PLANE + 0.5));
    const r = 4 - 2 * (4 * v * (1 - v)) ** 9.5; // promień zgięcia: 2 w środku długości, 4 przy końcach
    if (p.x < -16) {
      p.z += r;
    } else if (p.x < 16) {
      const s = (p.x + 16) / 32; // 0..1 przez zgięcie
      p.z = Math.cos(s * Math.PI) * r;
      p.x = Math.cos(-Math.PI / 2 + s * Math.PI) * r - 16;
    } else {
      p.z -= r;
      p.x = -p.x;
    }
    p.x += PLANE / 4;
    p.applyAxisAngle(ax, -Math.PI / 2).applyAxisAngle(ay, -Math.PI / 2);
    pos.setXYZ(i, p.x, p.y, p.z);
  }
  pos.needsUpdate = true;
  uv.needsUpdate = true;
  return geometry;
}

// Szum simplex 3D (Ian McEwan, Ashima Arts, licencja MIT).
const NOISE = `
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 10.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(
    i.z + vec4(0.0, i1.z, i2.z, 1.0)) +
    i.y + vec4(0.0, i1.y, i2.y, 1.0)) +
    i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.5 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 105.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}`;

const VERTEX = `
${NOISE}
uniform float uSTime; // czas shadera: (ms + przesunięcie) · tempo
uniform vec3 uTwistFreq, uTwistPow;
uniform vec3 uDisplace; // częstotliwość x, częstotliwość z, siła
uniform vec2 uSplit; // od – do (uv.y): na tym odcinku warstwy wstęgi schodzą się w jeden pas ku lewemu końcowi
varying vec2 vUv;
varying vec3 vPos;
varying float vBack;

float expStep(float x, float n) { return exp2(-exp2(n) * pow(x, n)); }
vec3 rotateAxis(vec3 p, vec3 axis, float a) {
  axis = normalize(axis);
  return p * cos(a) + cross(axis, p) * sin(a) + axis * dot(axis, p) * (1.0 - cos(a));
}

void main() {
  // vUv.x – wzdłuż wstęgi (uv.y), vUv.y – w poprzek obu warstw (uv.x); zgięcie w uv.x = 0,5.
  vUv = vec2(uv.y, uv.x);
  vBack = smoothstep(0.47, 0.53, uv.x); // druga warstwa – spód

  vec3 p = position;
  p.y += uDisplace.z * snoise(vec3(p.x * uDisplace.x + uSTime, p.z * uDisplace.y + uSTime, 0.0));

  // Przedłużenie (uv.y poza 0..1) dostaje skręt z samego końca – biegnie dalej prosto.
  float along = clamp(uv.y, 0.0, 1.0);
  float twistX = uTwistFreq.x - snoise(vec3(along * 2.0, uSTime, 0.0)) * 0.1;
  // W iteracji 3 obie warstwy złożonej wstęgi rozchodziły się przy jasnym końcu w wachlarz (wyglądało to na ucięty
  // koniec). Tu ku lewej krawędzi schodzą się w jeden pas, który biegnie dalej.
  float split = smoothstep(uSplit.x, uSplit.y, uv.y);
  p = rotateAxis(p, vec3(0.5, 0.0, 0.5), uTwistFreq.y * expStep(uv.x, uTwistPow.y) * split);
  p = rotateAxis(p, vec3(0.0, 0.5, 0.5), twistX * expStep(along, uTwistPow.x));
  p = rotateAxis(p, vec3(0.5, 0.0, 0.5), uTwistFreq.z * expStep(along, uTwistPow.z));

  vec4 world = modelMatrix * vec4(p, 1.0);
  vPos = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}`;

const FRAGMENT = `
uniform float uTime; // s – pas połysku i ziarno
uniform vec2 uSize;
uniform float uDpr, uBorder;
uniform vec3 uDeep, uMid, uAccent, uLight;
uniform float uFibres;
uniform vec4 uK; // base, along, across, side
uniform float uToneFrom;
uniform vec3 uSoleA, uSoleB; // kolor spodu („podeszwy”) w lewej części: od zgięcia do brzegu
uniform float uSoleAmt; // 0 – spód jak w iteracji 3 (lawenda), 1 – w pełni kolor podeszwy (SOLE)
uniform float uScreen; // 0 – przejście wzdłuż wstęgi, 1 – po wysokości płótna (jasno u góry)
uniform vec3 uBackTint;
uniform vec3 uBack; // backShift, backTintAmt, backLight
uniform vec4 uLook; // fibre, edgeGlow, contrast, gloss
uniform float uSheen;
uniform float uReveal; // intro „Wstęga”: 0 – nic, 1 – cała wstęga (odsłanianie wzdłuż długości)
uniform vec2 uRevealSpan; // odcinek vUv.x widoczny na płótnie: od początku do końca odsłaniania
varying vec2 vUv;
varying vec3 vPos;
varying float vBack;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

vec3 palette(float k) {
  k = clamp(k, 0.0, 1.0);
  vec3 c = mix(uDeep, uMid, smoothstep(0.0, 0.35, k));
  c = mix(c, uAccent, smoothstep(0.3, 0.65, k));
  return mix(c, uLight, smoothstep(0.62, 1.0, k));
}

void main() {
  // Normalna z pochodnych położenia: jak bardzo wstęga jest zwrócona do widza (1) albo bokiem (0).
  vec3 n = normalize(cross(dFdx(vPos), dFdy(vPos)));
  float facing = abs(n.z);
  float side = pow(1.0 - facing, 1.4);

  // Odległość od bocznych ram płótna (lewa i prawa linia kolumny): tylko tam brzeg się rozmywa.
  vec2 px = gl_FragCoord.xy / uDpr;
  float border = min(px.x, uSize.x - px.x);
  float nearBorder = 1.0 - smoothstep(0.0, uBorder, border);

  // Brzeg: ostry (wygładzony na ok. 1,5 px), przy ramach miękki.
  float edge = min(vUv.y, 1.0 - vUv.y);
  float aa = fwidth(edge) * 1.5;
  float alpha = smoothstep(0.0, mix(aa, 0.07, nearBorder * nearBorder), edge);
  alpha *= 1.0 - 0.15 * nearBorder;
  // Intro „Wstęga”: wstęga rośnie wzdłuż swojej długości, czoło miękkie i rozświetlone.
  float tipPos = mix(uRevealSpan.x, uRevealSpan.y, uReveal);
  float tipD = tipPos - vUv.x;
  float grown = uReveal >= 1.0 ? 1.0 : smoothstep(0.0, 0.035, tipD);
  alpha *= grown;
  if (alpha < 0.003) discard;

  // Kolor z położenia na wstędze (jak paleta Stripe'a po uv); zgięcia przesuwają się w jasność.
  // Jasny koniec nie dochodzi do bieli (na białym tle wyglądałby jak rozmyty) – kolor stoi w miejscu od TONE_FROM w dół,
  // także na przedłużeniu.
  float tone = clamp(vUv.x, uToneFrom, 1.0);
  float grad = mix(1.0 - tone, clamp(px.y / uSize.y, 0.0, 1.0), uScreen);
  float k = uK.x + grad * uK.y + (vUv.y - 0.5) * uK.z + side * uK.w;
  vec3 backCol = mix(mix(palette(k + uBack.x), uBackTint, uBack.y), uLight, uBack.z);
  // Podeszwa: spód lewej części (do skrętu) w osobnym kolorze; za skrętem spód zostaje jak był.
  float soleW = uSoleAmt * (1.0 - smoothstep(0.45, 0.6, vUv.x));
  backCol = mix(backCol, mix(uSoleA, uSoleB, smoothstep(0.5, 1.0, vUv.y)), soleW);
  vec3 col = mix(palette(k), backCol, vBack);
  col = clamp((col - 0.5) * uLook.z + 0.5, 0.0, 1.0);

  // Włókna w poprzek warstw: jaśniejsze i ciemniejsze na przemian; gasną, gdy są gęstsze od pikseli, i przy ramach.
  float f = vUv.y * uFibres;
  float r = hash(vec2(floor(f), 3.1));
  float g = fwidth(f);
  float d = abs(fract(f) - 0.5);
  float line = 1.0 - smoothstep(0.1, 0.1 + max(g, 1e-3), d);
  line *= 1.0 - smoothstep(0.35, 0.9, g);
  line *= 1.0 - nearBorder;
  col *= 1.0 + line * (r - 0.4) * uLook.x * (0.5 + 1.2 * side);

  // Jaśniejsze krawędzie zgięć, połysk tam, gdzie wstęga patrzy prosto na widza, i pas światła sunący wzdłuż wstęgi.
  col = mix(col, uLight, side * side * uLook.y);
  col = mix(col, uLight, pow(facing, 12.0) * uLook.w);
  float sweep = fract(uTime * 0.025) * 1.6 - 0.3;
  float sx = (vUv.x - sweep) * 7.0;
  col = mix(col, uLight, uSheen * exp(-sx * sx) * (0.4 + 0.6 * facing));

  // Rozświetlone czoło rosnącej wstęgi (tylko w czasie intro).
  if (uReveal < 1.0) col = mix(col, uLight, 0.75 * exp(-pow(tipD / 0.03, 2.0)));

  // Ziarno.
  col += (hash(gl_FragCoord.xy + fract(uTime * 0.37) * 97.0) - 0.5) * 0.03;
  col = clamp(col, 0.0, 1.0);
  gl_FragColor = vec4(col * alpha, alpha);
}`;

async function startRibbon(wrap: HTMLElement, signal: AbortSignal) {
  const THREE = await import("three");
  if (signal.aborted) return;

  let renderer: InstanceType<typeof THREE.WebGLRenderer>;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "low-power" });
  } catch {
    return;
  }
  const canvas = renderer.domElement;
  renderer.setClearColor(0, 0);
  wrap.appendChild(canvas);

  const uniforms = {
    uSTime: { value: TIME_OFFSET * STRIPE_SPEED },
    uTime: { value: 0 },
    uSize: { value: new THREE.Vector2(1, 1) },
    uDpr: { value: 1 },
    uBorder: { value: BORDER_BLUR },
    uFibres: { value: FIBRES },
    uTwistFreq: { value: new THREE.Vector3(...TWIST_FREQ) },
    uTwistPow: { value: new THREE.Vector3(...TWIST_POW) },
    uDisplace: { value: new THREE.Vector3(DISPLACE.freqX, DISPLACE.freqZ, DISPLACE.amount) },
    uAccent: { value: new THREE.Vector3(ACCENT[0] / 255, ACCENT[1] / 255, ACCENT[2] / 255) },
    uDeep: { value: new THREE.Vector3(...TONE.deep) },
    uMid: { value: new THREE.Vector3(...TONE.mid) },
    uLight: { value: new THREE.Vector3(...TONE.light) },
    uK: { value: new THREE.Vector4(...TONE.k) },
    uScreen: { value: TONE.screen },
    uToneFrom: { value: TONE_FROM },
    uSoleA: { value: new THREE.Vector3(...SOLE.a) },
    uSoleB: { value: new THREE.Vector3(...SOLE.b) },
    uSoleAmt: { value: 1 },
    uSplit: { value: new THREE.Vector2(...SPLIT) },
    
    uBackTint: { value: new THREE.Vector3(...TONE.backTint) },
    uBack: { value: new THREE.Vector3(TONE.backShift, TONE.backTintAmt, TONE.backLight) },
    uLook: { value: new THREE.Vector4(TONE.fibre, TONE.edgeGlow, TONE.contrast, TONE.gloss) },
    uSheen: { value: TONE.sheen },
    uReveal: { value: 1 },
    uRevealSpan: { value: new THREE.Vector2(0, 1) },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    side: THREE.DoubleSide,
    transparent: true,
    premultipliedAlpha: true,
    depthWrite: true,
  });
  const geometry = foldedPlane(THREE);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.position.set(...MESH.position);
  mesh.rotation.set(...MESH.rotation);
  mesh.scale.set(...MESH.scale);
  const turn = new THREE.Group(); // obrót (w układzie wstęgi)
  turn.add(mesh);
  const group = new THREE.Group(); // przesunięcie i skala (w osiach ekranu)
  group.add(turn);
  const scene = new THREE.Scene();
  scene.add(group);
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 20000);
  camera.position.set(100, 0, 5000);
  camera.lookAt(0, 0, 0);

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let still = reduced.matches;
  let time = 0;
  let onScreen = false;
  let dirty = true;
  let raf = 0;
  let lastFrame = 0;
  let nextFrame = 0;
  let width = 0;
  let height = 0;
  let measure = false;

  /**
   * Na ekranie pionowym (telefon) mierzy, gdzie zaczyna się wstęga (najwyższy widoczny piksel), i podaje rodzicowi
   * odległość od niej do dołu jako --i4-wave-gap (px) – treść hero może się wtedy ustawić między nagłówkiem a wstęgą.
   * Raz po każdej zmianie rozmiaru, zaraz po narysowaniu klatki (bufor jest jeszcze ważny).
   */
  function measureWave() {
    const host = wrap.parentElement;
    if (!host) return;
    if (!(height > width)) {
      host.style.removeProperty("--i4-wave-gap");
      return;
    }
    const gl = renderer.getContext();
    const W = gl.drawingBufferWidth;
    const H = gl.drawingBufferHeight;
    const buf = new Uint8Array(W * H * 4);
    gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, buf);
    let row = -1;
    for (let r = H - 1; r >= 0 && row < 0; r--) {
      for (let c = 0; c < W; c += 2) {
        if (buf[(r * W + c) * 4 + 3] > 128) {
          row = r;
          break;
        }
      }
    }
    if (row < 0) return;
    const top = ((H - 1 - row) / H) * height;
    host.style.setProperty("--i4-wave-gap", `${Math.round(height - top)}px`);
  }

  function draw(dt: number) {
    time += dt;
    const s = still ? STILL_TIME : time;
    uniforms.uSTime.value = (s * 1000 + TIME_OFFSET) * STRIPE_SPEED;
    uniforms.uTime.value = s * SHEEN_SPEED;
    renderer.render(scene, camera);
    if (measure) {
      measure = false;
      measureWave();
    }
  }

  function tick(now: number) {
    raf = 0;
    if (now >= nextFrame - 0.5 || dirty) {
      const elapsed = lastFrame && !still ? Math.min(1, (now - lastFrame) / 1000) : 0;
      draw(Math.min(MAX_STEP_S, elapsed));
      lastFrame = now;
      nextFrame = !nextFrame || now - nextFrame >= FRAME_MS ? now + FRAME_MS : nextFrame + FRAME_MS;
      dirty = false;
    }
    schedule();
  }

  function schedule() {
    if (signal.aborted || !onScreen || document.hidden || !width) {
      cancelAnimationFrame(raf);
      raf = lastFrame = nextFrame = 0;
    } else if (!raf && (!still || dirty)) {
      raf = requestAnimationFrame(tick);
    }
  }

  function layout() {
    const w = wrap.clientWidth;
    const h = wrap.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(DPR_CAP, Math.max(1, window.devicePixelRatio || 1), Math.sqrt(MAX_PIXELS / (w * h)));
    if (renderer.getPixelRatio() !== dpr) renderer.setPixelRatio(dpr);
    uniforms.uDpr.value = dpr;
    if (w !== width || h !== height) {
      width = w;
      height = h;
      renderer.setSize(w, h, false);
    }
    uniforms.uSize.value.set(w, h);
    camera.left = -w / 2;
    camera.right = w / 2;
    camera.top = h / 2;
    camera.bottom = -h / 2;
    camera.updateProjectionMatrix();
    const l = h > w ? LAYOUT.tall : LAYOUT.wide;
    const k = Math.min(w / l.refWidth, h / l.refHeight) * l.scale;
    const t = l.shift ? Math.min(1, Math.max(0, (w - l.shift.from) / (l.shift.to - l.shift.from))) : 0;
    const e = t * t * (3 - 2 * t);
    turn.rotation.set(0, 0, l.rotate + (l.shift ? l.shift.drot * e : 0));
    group.scale.set(k, k * l.squash, k);
    const x = l.x + (l.shift ? l.shift.dx * e : 0);
    const y = l.y + (l.shift ? l.shift.dy * e : 0);
    group.position.set(x * w, y * h, 0);
    measure = true;
    dirty = true;
    schedule();
  }

  const events = { signal, passive: true };
  reduced.addEventListener("change", (e) => { still = e.matches; dirty = true; schedule(); }, events);
  document.addEventListener("visibilitychange", schedule, events);
  const ro = new ResizeObserver(layout);
  ro.observe(wrap);
  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    schedule();
  });
  io.observe(wrap);
  layout();
  const fade = still ? undefined : canvas.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1200, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });

  signal.addEventListener("abort", () => {
    cancelAnimationFrame(raf);
    fade?.cancel();
    ro.disconnect();
    io.disconnect();
    geometry.dispose();
    material.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  }, { once: true });
}

/** Wstęga na całym polu rodzica (rodzic musi mieć wymiary i position inne niż static). */
export function RibbonWide({ className }: { className?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const controller = new AbortController();
    void startRibbon(wrap, controller.signal);
    return () => controller.abort();
  }, []);
  return <div ref={wrapRef} className={className} aria-hidden="true" />;
}
