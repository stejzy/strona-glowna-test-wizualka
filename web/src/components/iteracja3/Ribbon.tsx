"use client";

import { useEffect, useRef } from "react";
import { afterIntro } from "./afterIntro";
import { ribbonIntro } from "./introShared";
import { type RibbonTone, useColorKey, usePhotoMode, useRibbonTone } from "./bgVariant";

/*
 * Wstęga zamiast zdjęcia (Zdjęcie: „Wstęga” w pasku prototypu) – ta sama technika i te same liczby co wstęga na
 * stripe.com (ich ustawienia „light” dla szerokich ekranów), we własnym kodzie i w naszych kolorach:
 * - geometria: płaszczyzna PLANE × PLANE (podziały SEG_X × SEG_Y) złożona wzdłuż na pół jak spinka – środkowe
 *   32 jednostki zginają się w półkole o promieniu 2–4 (większym przy końcach), dwie połówki leżą jedna nad drugą;
 *   potem obrót o −90° wokół X i Y (foldedPlane);
 * - shader wierzchołków: przesunięcie szumem i trzy obroty wokół skośnych osi o kąty malejące wykładniczo po uv
 *   (expStep) – obie warstwy rozchylają się różnie, więc z jednej wstęgi robią się dwie fale;
 * - siatka: pozycja, obrót, skala jak u Stripe'a (MESH); kamera prostokątna w pikselach CSS, z (100, 0, 5000) patrzy
 *   na (0, 0, 0);
 * - środek ich płótna wypada ok. ORIGIN px od prawej krawędzi hero i od góry strony – tak samo kładziemy go u nas
 *   (płótno kolumny pokazuje tylko jej wnętrze; ORIGIN.fromRight większe niż u nich – cała wstęga przesunięta w lewo).
 * Kolor (TONES, pasek: „Wstęga”): paleta od granatu przez akcent do prawie bieli; pierwsza warstwa – wierzch, druga –
 * spód w innym odcieniu. „dark” – ciemna, „mid” – pośrednia między ciemną a jasną, „darkUp” – ciemna, ale jasna u góry
 * płótna i ciemna na dole.
 *
 * Płótno (hero.css): na desktopie sięga też pod nagłówek i w prawy pas za kolumną; tam fala tylko delikatnie
 * prześwituje (półprzezroczyste tło nagłówka i maska płótna w prawym pasie – hero.css).
 *
 * Jak kula: start po wejściu hero (afterIntro), pauza poza ekranem i w ukrytej karcie, przy „ogranicz ruch” jedna
 * nieruchoma klatka.
 */

type Three = typeof import("three");

const PLANE = 400;
const SEG_X = 128;
const SEG_Y = 256;
const MESH = {
  position: [380, -301.7, -11.1],
  rotation: [-0.4496, -0.1176, 1.8744],
  scale: [9, 8, 5],
} as const;
const TWIST_FREQ = [-0.65, 0.41, -0.58] as const; // x, y, z – kąty trzech skrętów (rad)
const TWIST_POW = [3.63, 0.7, 3.95] as const; // jak szybko każdy skręt słabnie wzdłuż / w poprzek wstęgi
const DISPLACE = { freqX: 0.005831, freqZ: 0.016001, amount: -7.821 }; // falowanie szumem
const STRIPE_SPEED = 4e-5; // tempo czasu shadera na milisekundę
const TIME_OFFSET = 2 * 17500; // ms – przesunięcie czasu (u Stripe'a dodawane dwa razy)
// px – środek sceny: od prawej krawędzi hero i od góry strony. U Stripe'a 415 – u nas o 110 px dalej w lewo.
const ORIGIN = { fromRight: 525, fromTop: 380 };

const BORDER_BLUR = 48; // px – pas przy bocznych ramach płótna, w którym brzeg wstęgi i włókna się rozmywają
const FIBRES = 240; // włókna w poprzek obu warstw
const SHEEN_SPEED = 1.4; // mnożnik czasu pasa połysku i ziarna
const STILL_TIME = 14; // s – chwila, którą pokazujemy przy „ogranicz ruch”
const FRAME_MS = 1000 / 60;
const MAX_STEP_S = 0.064;
const DPR_CAP = 2;
/**
 * Intro „Wstęga”: odcinek długości wstęgi (vUv.x), który mieści się na płótnie – odsłanianie idzie od jego początku
 * do końca, więc postęp nie marnuje się na części poza ekranem. Dobrane przy 1440 × 900: wstęga wyrasta z prawego
 * dolnego rogu i rośnie w górę, ku lewej (na telefonie jest cała już przy ok. 70% postępu).
 */
const REVEAL_SPAN = [0.5, 0.97] as const;

type Vec3 = [number, number, number];
/*
 * Kolorystyka wstęgi (sRGB 0–1). Paleta: deep → mid → akcent (--acc-rgb) → light, k od 0 do 1.
 * - k = base + along · g + across · (położenie w poprzek − 0,5) + side · (zgięcie bokiem do widza), gdzie g to
 *   1 − położenie wzdłuż wstęgi (screen = 0) albo wysokość na płótnie, 1 u góry, 0 na dole (screen = 1);
 * - spód: paleta przesunięta o backShift, zmieszana z backTint (o backTintAmt) i z light (o backLight);
 * - fibre – kontrast włókien, edgeGlow – rozjaśnienie zgięć, contrast – kontrast całości, gloss – połysk tam, gdzie
 *   wstęga patrzy prosto na widza, sheen – pas światła sunący wzdłuż wstęgi.
 */
type Tone = {
  deep: Vec3;
  mid: Vec3;
  light: Vec3;
  k: [base: number, along: number, across: number, side: number];
  screen: number;
  backShift: number;
  backTint: Vec3;
  backTintAmt: number;
  backLight: number;
  fibre: number;
  edgeGlow: number;
  contrast: number;
  gloss: number;
  sheen: number;
};
const TONES: Record<RibbonTone, Tone> = {
  // 1 · Ciemna – głęboki granat przechodzący w akcent, spód w stronę indygo.
  dark: {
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
  },
  // 2 · Pośrednia – kobaltowy błękit zamiast granatu, mniej ciemnych pól, spód lżej w stronę indygo.
  mid: {
    deep: [0.1, 0.27, 0.6],
    mid: [0.16, 0.55, 0.82],
    light: [0.95, 0.99, 1.0],
    k: [-0.05, 1.0, 0.26, 0.5],
    screen: 0,
    backShift: 0.14,
    backTint: [0.35, 0.4, 0.95],
    backTintAmt: 0.25,
    backLight: 0.1,
    fibre: 0.35,
    edgeGlow: 0.28,
    contrast: 1.04,
    gloss: 0.11,
    sheen: 0.06,
  },
  // 3 · Ciemna, jasna góra – kolory ciemnej, ale przejście idzie po wysokości płótna: u góry akcent i jasne pasma,
  // na dole głęboki granat.
  darkUp: {
    deep: [0.05, 0.13, 0.3],
    mid: [0.08, 0.44, 0.66],
    light: [0.95, 0.99, 1.0],
    k: [-0.55, 1.45, 0.22, 0.35],
    screen: 1,
    backShift: 0.1,
    backTint: [0.3, 0.3, 0.9],
    backTintAmt: 0.45,
    backLight: 0,
    fibre: 0.4,
    edgeGlow: 0.25,
    contrast: 1.08,
    gloss: 0.1,
    sheen: 0.08,
  },
};

/** Płaszczyzna złożona wzdłuż na pół (jak u Stripe'a): pozycje po złożeniu, uv bez zmian. */
function foldedPlane(THREE: Three) {
  const geometry = new THREE.PlaneGeometry(PLANE, PLANE, SEG_X, SEG_Y);
  const pos = geometry.getAttribute("position");
  const uv = geometry.getAttribute("uv");
  const p = new THREE.Vector3();
  const ax = new THREE.Vector3(1, 0, 0);
  const ay = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i);
    const v = uv.getY(i);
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

  float twistX = uTwistFreq.x - snoise(vec3(uv.y * 2.0, uSTime, 0.0)) * 0.1;
  p = rotateAxis(p, vec3(0.5, 0.0, 0.5), uTwistFreq.y * expStep(uv.x, uTwistPow.y));
  p = rotateAxis(p, vec3(0.0, 0.5, 0.5), twistX * expStep(uv.y, uTwistPow.x));
  p = rotateAxis(p, vec3(0.5, 0.0, 0.5), uTwistFreq.z * expStep(uv.y, uTwistPow.z));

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
  float grad = mix(1.0 - vUv.x, clamp(px.y / uSize.y, 0.0, 1.0), uScreen);
  float k = uK.x + grad * uK.y + (vUv.y - 0.5) * uK.z + side * uK.w;
  vec3 backCol = mix(mix(palette(k + uBack.x), uBackTint, uBack.y), uLight, uBack.z);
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

/** Trójka RGB 0–255 ze zmiennej CSS (np. --acc-rgb: „114 225 234”) jako wektor sRGB 0–1. */
function rgbVar(THREE: Three, styles: CSSStyleDeclaration, name: string, fallback: [number, number, number]) {
  const parts = styles.getPropertyValue(name).trim().split(/[\s,]+/).map(Number);
  const rgb = parts.length === 3 && parts.every((v) => Number.isFinite(v)) ? parts : fallback;
  return new THREE.Vector3(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255);
}

/** Startuje wstęgę; onReady dostaje funkcję zmiany kolorystyki (bez nowego płótna). */
async function startRibbon(
  wrap: HTMLElement,
  signal: AbortSignal,
  initialTone: RibbonTone,
  onReady: (setTone: (tone: RibbonTone) => void) => void,
) {
  const styles = getComputedStyle(wrap);
  const fadeEasing = styles.getPropertyValue("--ease-out").trim() || "ease-out";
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
    uAccent: { value: rgbVar(THREE, styles, "--acc-rgb", [114, 225, 234]) },
    uDeep: { value: new THREE.Vector3() },
    uMid: { value: new THREE.Vector3() },
    uLight: { value: new THREE.Vector3() },
    uK: { value: new THREE.Vector4() },
    uScreen: { value: 0 },
    uBackTint: { value: new THREE.Vector3() },
    uBack: { value: new THREE.Vector3() },
    uLook: { value: new THREE.Vector4() },
    uSheen: { value: 0 },
    uReveal: { value: ribbonIntro.driven ? ribbonIntro.reveal : 1 },
    uRevealSpan: { value: new THREE.Vector2(...REVEAL_SPAN) },
  };
  function applyTone(tone: RibbonTone) {
    const t = TONES[tone];
    uniforms.uDeep.value.set(...t.deep);
    uniforms.uMid.value.set(...t.mid);
    uniforms.uLight.value.set(...t.light);
    uniforms.uK.value.set(...t.k);
    uniforms.uScreen.value = t.screen;
    uniforms.uBackTint.value.set(...t.backTint);
    uniforms.uBack.value.set(t.backShift, t.backTintAmt, t.backLight);
    uniforms.uLook.value.set(t.fibre, t.edgeGlow, t.contrast, t.gloss);
    uniforms.uSheen.value = t.sheen;
  }
  applyTone(initialTone);
  // Bez #include <colorspace_fragment>: paleta jest już w sRGB, piszemy ją wprost.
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
  mesh.frustumCulled = false; // kształt liczy shader – pudełko geometrii nic nie mówi
  mesh.rotation.set(...MESH.rotation);
  mesh.scale.set(...MESH.scale);
  const scene = new THREE.Scene();
  scene.add(mesh);
  // Kamera prostokątna w pikselach CSS, oś y w górę (jak u Stripe'a).
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 20000);
  camera.position.set(100, 0, 5000);
  camera.lookAt(0, 0, 0);
  const hero = wrap.closest<HTMLElement>(".i3-hero");

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let still = reduced.matches;
  let time = 0; // s
  let fade: Animation | undefined;
  let onScreen = false;
  let dirty = true;
  let raf = 0;
  let lastFrame = 0;
  let nextFrame = 0;
  let width = 0;
  let height = 0;

  function draw(dt: number) {
    time += dt;
    const s = still ? STILL_TIME : time;
    uniforms.uSTime.value = (s * 1000 + TIME_OFFSET) * STRIPE_SPEED;
    uniforms.uTime.value = s * SHEEN_SPEED;
    uniforms.uReveal.value = ribbonIntro.driven ? ribbonIntro.reveal : 1;
    renderer.render(scene, camera);
    ribbonIntro.ready = true;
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
    const dpr = Math.min(DPR_CAP, Math.max(1, window.devicePixelRatio || 1));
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
    // Środek sceny (początek układu) – tam, gdzie u Stripe'a wypada środek ich płótna względem strony.
    const wr = wrap.getBoundingClientRect();
    const hr = (hero ?? wrap).getBoundingClientRect();
    const page = document.querySelector(".i3-header")?.getBoundingClientRect().top ?? hr.top;
    const ox = hr.right - ORIGIN.fromRight - wr.left - w / 2;
    const oy = page + ORIGIN.fromTop - wr.top - h / 2;
    const [x, y, z] = MESH.position;
    mesh.position.set(x + ox, y - oy, z);
    dirty = true;
    schedule();
  }

  function motionChanged(e: MediaQueryListEvent) {
    still = e.matches;
    fade?.cancel();
    dirty = true;
    schedule();
  }

  const events = { signal, passive: true };
  reduced.addEventListener("change", motionChanged, events);
  document.addEventListener("visibilitychange", schedule, events);
  const ro = new ResizeObserver(layout);
  ro.observe(wrap);
  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    schedule();
  });
  io.observe(wrap);
  layout();
  onReady((tone) => {
    applyTone(tone);
    dirty = true;
    schedule();
  });
  // W wariantach intro „Wstęga” i „Skan” wstęgę odsłania ekran ładowania – bez zwykłego rozjaśnienia płótna.
  if (!still && !ribbonIntro.driven) fade = canvas.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1200, easing: fadeEasing });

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

export function Ribbon() {
  const active = usePhotoMode() === "ribbon";
  const colors = useColorKey(); // zmiana akcentu – wstęga rysuje się od nowa w nowych kolorach
  const tone = useRibbonTone();
  const wrapRef = useRef<HTMLDivElement>(null);
  const toneRef = useRef(tone);
  const setToneRef = useRef<((tone: RibbonTone) => void) | null>(null);

  // Zmiana kolorystyki: działające płótno tylko podmienia kolory.
  useEffect(() => {
    toneRef.current = tone;
    setToneRef.current?.(tone);
  }, [tone]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!active || !wrap) return;
    const controller = new AbortController();
    const cancelGate = afterIntro(wrap, () => {
      void startRibbon(wrap, controller.signal, toneRef.current, (setTone) => { setToneRef.current = setTone; });
    }, true);
    return () => {
      setToneRef.current = null;
      cancelGate();
      controller.abort();
    };
  }, [active, colors]);

  if (!active) return null;
  return <div ref={wrapRef} className="i3-ribbon" aria-hidden="true" />;
}
