import { FLOW_MARK, FLOW_MARK_SHADERS } from "./flowMarkShape";

/*
 * Wstęga hero: kształt, ułożenie, kolory, ruch i shadery. Rysuje ją ribbonEngine.ts, wstawia RibbonWide.tsx.
 *
 * Iteracja 4 – wstęga z iteracji 3 (iteracja3/Ribbon.tsx: ta sama geometria, shadery i kolorystyka „1 · Ciemna”),
 * ale położona w POZIOMIE na całą szerokość hero: wchodzi z lewej krawędzi nisko i płynie w górę ku prawej
 * krawędzi (szkic z 2026-12-11). Oryginał z iteracji 3 zostaje nietknięty – to osobna kopia.
 *
 * Jak to działa: siatka wstęgi ma swoje położenie z iteracji 3 (MESH) i siedzi w grupie obróconej wokół osi
 * patrzenia (LAYOUT.rotate). Ta grupa siedzi w drugiej, którą przesuwamy (ułamki szerokości / wysokości płótna)
 * i skalujemy. Sama wstęga jest przedłużona z obu końców (EXTEND), więc na szerokim ekranie
 * – do 2560 px, dalej strona już nie rośnie – widać po prostu jej dalszą część, a końce leżą za krawędziami.
 * Ekrany pionowe (telefon) mają osobny zestaw liczb.
 */

const PLANE = 400;
const SEG_X = 96;
const SEG_Y = 176;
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
 * scale – skala na ekranie odniesienia refWidth × refHeight. W poziomie rośnie razem z węższym wymiarem,
 * w pionie dopasowujemy każdą oś osobno, żeby zgięcie pozostawało pod znakiem.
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
  /** Szerokość tkaniny w poprzek (1 = pełna): przy lewej i prawej krawędzi oraz odcinek (uv.y), na którym się zmienia. */
  slim?: readonly [left: number, right: number, from: number, to: number];
};
// Dobrane 2026-12-11 przy 1280–2560 px i 390 × 844 (wg obrysu klienta: prawa część poniżej nagłówka, mniej więcej
// 20–60% wysokości przy prawej krawędzi; skręt na ok. 78%; lewa część od ok. 60% w dół): obrót o ok. −87° kładzie wstęgę z iteracji 3 (szła z góry w prawy
// dół) w poziomie – jasny pas wchodzi z lewej nisko, skręt w środku, ciemny koniec wychodzi za prawą
// krawędź u góry. Lewa górna część zostaje wolna na hasło (etap 2).
const LAYOUT: { wide: Layout; tall: Layout; phone: Layout; compact: Layout } = {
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
  tall: { rotate: -1.94, x: 0.12, y: 0.045, scale: 0.465, squash: 1, refWidth: 390, refHeight: 844 },
  // Telefon w pionie, do 600 px (wariant „Ukośna, grubsza”, wybrany 2026-12-29): skos od lewego dołu do prawej góry i węższa
  // tkanina – w układzie tall prawa część zajmowała na wąskim ekranie ok. 1/3 wysokości.
  phone: {
    rotate: -1.55,
    x: 0.12,
    y: 0.098,
    scale: 0.465,
    squash: 1,
    refWidth: 390,
    refHeight: 844,
    slim: [0.68, 0.56, 0.2, 0.7],
  },
  compact: { rotate: -1.52, x: 0.06, y: -0.22, scale: 0.76, squash: 0.4, refWidth: 1240, refHeight: 740 },
};

/**
 * Ruch wstęgi („Spokojny”, wybór klienta z 2026-12-19): speed – tempo fali i odbić na tkaninie; amp – wysokość fali
 * (spoczynkowe położenie wstęgi zostaje, mniejsze są tylko wychylenia, także po najechaniu i kliknięciu);
 * length – ile fali mieści się na szerokości.
 */
const MOTION = { speed: 0.6, amp: 0.7, length: 8.2 };

// Iteracja 3 rozmywała brzeg wstęgi przy bocznych ramach kolumny; tu wstęga ma iść ostro aż do krawędzi ekranu.
const BORDER_BLUR = 0.001;
const FIBRES = 240;
const SHEEN_SPEED = 1.4;
const STILL_TIME = 14;
const FRAME_MS = 1000 / 60;
const MAX_STEP_S = 0.064;
// Przy MSAA spód złożonej wstęgi prześwitywał na przekątnych trójkątów.
// Wygładzamy dopiero po złożeniu warstw, bez ponownego rysowania geometrii.
const MIN_RENDER_SCALE = 1.5;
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

// Tempo i długość fali; te same liczby ma `surfaceAt` w ribbonEngine.ts (znak kołysze się na fali).
const WAVE_RATE = 0.68;
const WAVE_SPEED = 1.52;

const VERTEX = `
${NOISE}
uniform bool uWave;
uniform float uTime, uPulse;
uniform float uWaveTime, uAmp, uWaveLen; // wariant ruchu: czas fali, wysokość fali (1 = obecna), długość fali
uniform vec2 uSize;
uniform vec3 uPointer;
uniform float uSTime; // czas shadera: (ms + przesunięcie) · tempo
uniform vec3 uTwistFreq, uTwistPow;
uniform vec3 uDisplace; // częstotliwość x, częstotliwość z, siła
uniform vec4 uSlim; // szerokość tkaniny: z lewej, z prawej, odcinek zmiany (uv.y)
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
  p.z *= mix(uSlim.x, uSlim.y, smoothstep(uSlim.z, uSlim.w, uv.y));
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
  if (uWave) {
    // Jedna fala biegnie przez cały kadr. Obie strony zgięcia mają tę samą
    // fazę w osi X, a zmiana szerokości wstęgi płynnie przesuwa jej grzbiet.
    vec2 screen = (viewMatrix * world).xy / uSize;
    float x = screen.x + .5;
    float t = uWaveTime;
    bool tall = uSize.y > uSize.x;
    float phase = uWaveLen * x - ${WAVE_SPEED} * t + .36 * sin(3.8 * x + .73 * t);
    float curl = .46 * sin(5. * screen.y + 3.2 * x - .86 * t);
    float wave = sin(phase + curl) + .16 * sin(2. * phase - .7);

    // Rezerwujemy miejsce na tekst przez przesunięcie środka ruchu.
    // Ograniczanie samego grzbietu zatrzymywało go w połowie skrętu.
    float room = smoothstep(.49, .88, x);
    float amplitude = .032 + .024 * smoothstep(.12, .45, x) + .036 * room;
    float offset = -.029 * (1. - room) + .038 * smoothstep(.29, .45, -screen.y);
    if (tall) {
      offset = 0.;
      amplitude = .034;
    }

    vec2 delta = ((screen + .5) * uSize - uPointer.xy) / min(uSize.x, uSize.y);
    float touch = uPointer.z * exp(-dot(delta,delta) * 9.);
    float pulse = (x - uPulse) * 9.;
    float impulse = .45 * touch + .56 * exp(-pulse*pulse);
    world.y += uSize.y * (offset + uAmp * amplitude * (wave + impulse * (.76 - .28 * wave)));
  }
  vPos = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}`;

const FRAGMENT = `
uniform bool uWave;
uniform vec3 uPointer; // położenie w pikselach i siła odbicia
uniform float uPulse;
uniform float uTime; // s – pas połysku i ziarno
uniform float uWaveTime; // czas fali – odbicia na tkaninie płyną w tym samym tempie co fala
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

  // Odbicie kursora i fala po obrocie znaku.
  vec2 dist = (px - uPointer.xy) / min(uSize.x, uSize.y);
  float reflection = uPointer.z * exp(-dot(dist, dist) * 13.0);
  float front = (px.x / uSize.x - uPulse) * 10.;
  float pulse = exp(-front * front);
  col += vec3(.16,.42,.55) * (.55 + .45 * line) * (reflection + pulse);
  if (uWave) {
    // Odbicia przesuwają się po włóknach tkaniny i zawijają się razem z nią.
    float x = px.x / uSize.x;
    float t = uWaveTime;
    float thread = vUv.y * 1.65 + .085 * sin(vUv.x * 10. - t * 1.45);
    float band = thread * 10. + 2. * sin(vUv.x * 5. - t * 1.1);
    float silk = .5 + .5 * cos(band);
    float gleam = pow(silk, 15.);
    float ray = pow(.5 + .5 * cos(3. * band + sin(thread * 9. - t)), 28.);
    float glint = pow(.5 + .5 * cos(6.283 * x - t * 1.62 + vUv.y * 3.), 6.);
    col = mix(col, vec3(.025,.16,.66), .32 * (1.-silk));
    col += vec3(.035,.18,.27) * silk * (.47 + .53 * line);
    col += vec3(.22,.57,.72) * (.54 * gleam + .32 * ray) * (.5 + glint);
    col += vec3(.24,.48,.53) * glint * (.25 + .75 * line);
    col = col / (1. + max(col - .84, 0.) * .79);
    col = mix(col, vec3(.64,.99,1.), .68 * exp(-edge * 95.));
  }
  col += (hash(gl_FragCoord.xy + fract(uTime * 0.37) * 97.0) - 0.5) * 0.03;
  col = clamp(col, 0.0, 1.0);
  gl_FragColor = vec4(col * alpha, alpha);
}`;

const FILTER_VERTEX = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0., 1.);
}`;

// Cztery próbki na skos obejmują 3×3 piksele dzięki interpolacji liniowej.
// Kolory i alfa są już przemnożone, więc tło nie tworzy obwódki przy krawędzi.
const FILTER_FRAGMENT = `
varying vec2 vUv;
uniform sampler2D frame;
void main() {
  vec2 d = .6 / vec2(textureSize(frame, 0));
  vec4 c = texture(frame, vUv);
  vec4 a = texture(frame, vUv + d);
  vec4 b = texture(frame, vUv - d);
  vec4 e = texture(frame, vUv + vec2(d.x, -d.y));
  vec4 f = texture(frame, vUv + vec2(-d.x, d.y));
  vec4 low = min(c, min(min(a,b), min(e,f)));
  vec4 high = max(c, max(max(a,b), max(e,f)));
  vec4 range = high - low;
  float contrast = max(range.a, dot(range.rgb, vec3(.25, .6, .15)));
  float edge = smoothstep(.045, .18, contrast);
  gl_FragColor = mix(c, (a+b+e+f) * .25, edge);
}`;

/** Bez komentarzy i wcięć – shadery trafiają do HTML-a strony. */
const pack = (sources: string[]) => sources.map((s) => s.replace(/\/\/.*$/gm, "").replace(/\s*\n\s*/g, "\n"));

export type RibbonConfig = {
  plane: { size: number; segX: number; segY: number; extend: number };
  mesh: Record<"position" | "rotation" | "scale", readonly number[]>;
  layouts: typeof LAYOUT;
  motion: typeof MOTION;
  mark: typeof FLOW_MARK;
  shaders: Record<"ribbon" | "mark" | "filter", string[]>;
  uniforms: Record<string, number | readonly number[]>;
  waveRate: number;
  waveSpeed: number;
  sheenSpeed: number;
  stripeSpeed: number;
  timeOffset: number;
  still: number;
  frameMs: number;
  maxStep: number;
  maxPixels: number;
  dprCap: number;
  minScale: number;
};

export const RIBBON_CONFIG: RibbonConfig = {
  plane: { size: PLANE, segX: SEG_X, segY: SEG_Y, extend: EXTEND },
  mesh: MESH,
  layouts: LAYOUT,
  motion: MOTION,
  mark: FLOW_MARK,
  shaders: { ribbon: pack([VERTEX, FRAGMENT]), mark: pack(FLOW_MARK_SHADERS), filter: pack([FILTER_VERTEX, FILTER_FRAGMENT]) },
  // Stałe uniformy wstęgi; zmienne (rozmiar, czas, kursor) ustawia silnik.
  uniforms: {
    uWave: 1,
    uAmp: MOTION.amp,
    uWaveLen: MOTION.length,
    uBorder: BORDER_BLUR,
    uFibres: FIBRES,
    uTwistFreq: TWIST_FREQ,
    uTwistPow: TWIST_POW,
    uDisplace: [DISPLACE.freqX, DISPLACE.freqZ, DISPLACE.amount],
    uAccent: ACCENT.map((c) => c / 255),
    uDeep: TONE.deep,
    uMid: TONE.mid,
    uLight: TONE.light,
    uK: TONE.k,
    uScreen: TONE.screen,
    uToneFrom: TONE_FROM,
    uSoleA: SOLE.a,
    uSoleB: SOLE.b,
    uSoleAmt: 1,
    uSplit: SPLIT,
    uBackTint: TONE.backTint,
    uBack: [TONE.backShift, TONE.backTintAmt, TONE.backLight],
    uLook: [TONE.fibre, TONE.edgeGlow, TONE.contrast, TONE.gloss],
    uSheen: TONE.sheen,
    uReveal: 1,
    uRevealSpan: [0, 1],
  },
  waveRate: WAVE_RATE,
  waveSpeed: WAVE_SPEED,
  sheenSpeed: SHEEN_SPEED,
  stripeSpeed: STRIPE_SPEED,
  timeOffset: TIME_OFFSET,
  still: STILL_TIME,
  frameMs: FRAME_MS,
  maxStep: MAX_STEP_S,
  maxPixels: MAX_PIXELS,
  dprCap: DPR_CAP,
  minScale: MIN_RENDER_SCALE,
};
