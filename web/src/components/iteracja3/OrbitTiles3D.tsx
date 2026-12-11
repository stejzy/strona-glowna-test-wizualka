"use client";

import { useEffect, useRef } from "react";
import { afterIntro } from "./afterIntro";
import {
  useBgVariant,
  useColorKey,
  useFontMode,
  useGlobeTone,
  useOrbitAllowed,
  usePhotoMode,
  useTilesMode,
} from "./bgVariant";
import {
  GLOBE_X_EVENT,
  GLOBE_X_MAX,
  globeCircle,
  globeSpaceX,
  ORBIT_CAMERA_DISTANCE as CAMERA_DISTANCE,
  ORBIT_DESIGN_WIDTH as DESIGN_WIDTH,
  ORBIT_HOVER_SPEED,
  ORBIT_REVOLUTION_S,
  ORBIT_TILES,
  ORBIT_TILES_OUTER,
} from "./orbitData";

/*
 * Pierścień plakietek wokół postaci (three.js). Prawdziwa perspektywa: płaszczyzna zdjęcia (z = 0) pokrywa się 1:1
 * z pikselami CSS, a niewidoczna maska z kanału alfa zdjęcia zapisuje głębię – plakietki za płaszczyzną chowają się
 * za sylwetką. Kompozycja skaluje się z szerokością zdjęcia (DESIGN_WIDTH), więc wygląda tak samo od 1280 do 1920 px.
 *
 * Plakietki to etykiety techniczne: liczba nad podpisem wersalikami, ostre rogi, ramka 1 px, a jej krawędzie wystają za rogi
 * jak krzyżyki na przecięciach siatki hero (osobna przezroczysta płaszczyzna tuż przed licem).
 *
 * Plakietki z przodu patrzą w kamerę. Odchodząc na boki i za postać, obracają się jak na karuzeli (YAW_MAX, maksimum
 * za głową): za włosy wsuwają się wąskim profilem, a nie przeciętym napisem, i przechodzą przez płaszczyznę zdjęcia
 * już poza sylwetką – nic nie „przecina” postaci. Dalsze plakietki odchodzą w kolor tła (mgła), bliższe rzucają cień na sweter.
 *
 * Pole zdjęcia można chwycić i przesunąć w bok: pierścień idzie za kursorem, a po puszczeniu kręci się dalej z rozpędu
 * i wyhamowuje do zwykłego biegu.
 *
 * Zamiast zdjęcia może stać kula ziemska (Globe.tsx, Zdjęcie: „Glob”): wtedy głębię zapisuje niewidoczna kula o tym
 * samym obrysie (globeCircle), tor krąży wokół jej środka, a cieni na ubraniu nie ma. Wokół kuli krąży też druga,
 * niezależna orbita z jasnymi kartami (ORBIT_TILES_OUTER). Razem tworzą krzyż: ciemna opada w prawo, jasna się wznosi,
 * a ich płaszczyzny dzielą 75°. Tory biegną tuż przy kuli: plakietki skręcają tam bardziej wzdłuż toru, a promień
 * każdego toru to najmniejszy, przy którym najszersza plakietka mija kulę bokiem (clearRadius). Każda biegnie własnym tempem; chwyta się tę, której kartę (albo przedni łuk) wskazuje
 * kursor – druga kręci się dalej. Promienie są różne, więc koncentryczne tory nigdy się nie przecinają.
 */

/*
 * Kolory plakietki: lico (face), liczba (ink), podpis (muted), ramka z krzyżykami (mark), boki i faza bryły (rim, specular).
 * Liczone z --bg i --ink (hero.css), więc idą za kolorami strony; proporcje dobrane wcześniej ręcznie do chłodnej palety.
 * Jasne: lico w kolorze tła hero – karta jest „bez tła”, na stronie widać tylko ramkę z krzyżykami; boki jasne jak lico
 * w cieniu – z profilu cienka listwa, nie szary pasek; ramka 63% drogi od tła do tekstu (jak --cross-soft).
 * Ciemne (przy ciemnej kuli ziemskiej): lico trochę jaśniejsze od kuli – nie ginie na jej tle; ramka w kolorze tekstu,
 * więc krzyżyki przedłużają ciemne krawędzie karty.
 */
type TilePalette = { face: string; ink: string; muted: string; mark: string; rim: number; specular: number };

/** "#rrggbb" albo "#rgb" (Next skraca tak kolory w CSS, np. #ffffff → #fff) → [r, g, b]; mieszanie w sRGB (t: 0 – a, 1 – b). */
const hexRgb = (hex: string) => {
  let h = hex.trim().replace("#", "");
  if (h.length === 3) h = [...h].map((c) => c + c).join("");
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const mixRgb = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const toHex = (c: number[]) => "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");
const toNum = (c: number[]) => (c[0] << 16) | (c[1] << 8) | c[2];

function tilePalette(bg: number[], ink: number[], dark: boolean): TilePalette {
  if (!dark) {
    return {
      face: toHex(bg), ink: toHex(ink), muted: toHex(mixRgb(bg, ink, 0.68)), mark: toHex(mixRgb(bg, ink, 0.63)),
      rim: toNum(mixRgb(bg, ink, 0.14)), specular: toNum(mixRgb(bg, ink, 0.59)),
    };
  }
  return {
    face: toHex(mixRgb(ink, bg, 0.07)), ink: toHex(bg), muted: `rgba(${bg.join(",")},0.7)`, mark: toHex(ink),
    rim: toNum(mixRgb(ink, bg, 0.17)), specular: toNum(mixRgb(ink, bg, 0.36)),
  };
}
const HEIGHT = 52;
const CORNER = 1; // etykieta: ostre rogi (mały promień – faza bryły nie robi ostrych zadziorów)
const DEPTH = 3.2; // rdzeń bryły; dwie fazy dodają po BEVEL – cienka jak etykieta
const BEVEL = 1.2;
const MARK_ARM = 6; // ramiona krzyżyków w rogach – o tyle krawędzie ramki wystają za kartę (px etykiety)
const PAD = 12; // odstęp treści od boków karty
const LINE_GAP = 8; // od podstawy cyfr do wierzchu wersalików podpisu
const CAPTION_TRACKING = 0.9; // rozstrzelenie wersalików podpisu (px)
const valueFont = (font: string) => `650 19px ${font}`;
const captionFont = (font: string) => `600 10.5px ${font}`;
const TAU = 2 * Math.PI;

// Kompozycja (px przy DESIGN_WIDTH, orbitData.ts; mniejsze zdjęcie – wszystko proporcjonalnie mniejsze).
const PITCH = 0.44; // pochylenie toru: tył nad przodem, widać płaszczyznę pierścienia
const ROLL = 0.05; // lewy brzeg toru niżej, prawy wyżej – oba przejścia trafiają w najwęższe pasma włosów
/*
 * Obrót plakietki wokół pionu: α = YAW_MAX · sin φ · ((1 − cos φ) / 2)^YAW_POWER / YAW_PEAK. Na przednim łuku prawie zero
 * (±72°: 28°, napis czytelny), przy przejściu za płaszczyznę zdjęcia 51°, maksimum 83° za głową (φ ≈ 127°): tam plakietka
 * jest niemal bokiem, więc za włosy wsuwa się profilem i znika w ułamku sekundy.
 */
const YAW_MAX = 1.45;
const YAW_POWER = 1.5;
const YAW_PEAK_COS = -YAW_POWER / (1 + YAW_POWER);
const YAW_PEAK = Math.sqrt(1 - YAW_PEAK_COS ** 2) * ((1 - YAW_PEAK_COS) / 2) ** YAW_POWER;
const TILT = 0.06; // lico lekko w dół: widać oświetloną górną fazę, jak u bryły oglądanej z góry
const BANK = 0.06; // przechył w stronę ruchu po elipsie (rad, maksimum w połowie łuków)
const OPENING_ANGLE = -1.2566; // −72°: Strony, Sklepy, Rezerwacje na przednim łuku, dwie pozostałe schowane za głową
const FOG_REACH = 2.6; // ułamek promienia za płaszczyzną zdjęcia, przy którym plakietka znika w tle (najdalsza: ok. 35%)
const SHADE = 0.4; // ile lico ciemnieje, gdy odwraca się od światła
const SHADE_MIN = 0.86;

// Wejście: pierścień wpada rozpędzony i wyhamowuje do zwykłego biegu (prędkość ciągła, bez zatrzymania).
const ENTRY_S = 1.6;
const ENTRY_SWEEP = 0.9; // rad ponad zwykły bieg; większość drogi w pierwszych 0,5 s, gdy płótno jeszcze się rozjaśnia
const ENTRY_PITCH = 0.1; // pierścień kładzie się na właściwe pochylenie z bardziej stromego

// Kursor (tylko hover: hover): zwolnienie i pochylenie toru – sprężyny krytycznie tłumione, bez drgań i skoków.
const SPEED_RESPONSE = 7; // rad/s; nowe tempo po ok. 0,7 s
const TILT_RESPONSE = 4.5; // pochylenie za kursorem dochodzi po ok. 1 s
const HOVER_PITCH = 0.035;

// Przy kuli ziemskiej orbity tworzą krzyż: w płaszczyźnie ekranu ciemna opada w prawo, jasna wznosi się w prawo.
// Jasną oglądamy od spodu (pochylenie −PITCH): jej przedni łuk biegnie nad środkiem kuli, przedni łuk ciemnej – pod nim.
// Przechył ±a (rad) dobrany do kąta θ = 75° między płaszczyznami torów: cos θ = cos² PITCH · cos 2a − sin² PITCH
// (ramiona krzyża na ekranie ±29°).
const CROSS_ROLL = 0.5;
// Plakietki wokół kuli skręcają o tę część drogi od zwykłego obrotu do stycznej toru (na przedniej połowie; za kulą
// wraca zwykły). Końcem mniej celują w kulę, więc tor może biec bliżej niej: ok. 1,17 promienia kuli zamiast 1,33.
const GLOBE_TANGENT = 0.4;
const TANGENT_FADE_END = 2.2166; // 127° – plakietka bokiem, za kulą
const GLOBE_CLEARANCE = 8; // px między kulą a najbliższym brzegiem plakietki
const RING_GAP = 26; // px między torami (przy skali 1) – karty obu torów mijają się w głębi, nie zderzają
const OUTER_SPEED = 0.7; // tempo względem pierwszej orbity
// −15°: z przodu karta na kuli z lewej u góry (obok Polski, nie na niej), druga nad kulą z prawej, trzecia z lewej
// pod „Stronami” – przy każdym kącie między orbitami z dala od przednich plakietek ciemnej orbity.
const OUTER_OPENING_ANGLE = -0.26;

// Przeciąganie: rozpęd po puszczeniu wygasa wykładniczo (stała czasu), z limitem prędkości.
const FLING_DECAY_S = 0.9;
const FLING_MAX = 7; // rad/s
const FLING_HOLD_MS = 80; // dłuższe zatrzymanie kursora przed puszczeniem – bez rozpędu
const HOVER_ROLL = 0.03;

// Światło kluczowe z lewej, z góry, sprzed postaci (kierunek do źródła, znormalizowany).
const KEY = [-0.387, 0.704, 0.598] as const;
const SHADOW_LIGHT = [0.07, -0.11] as const; // przesunięcie cienia na płaszczyźnie zdjęcia na 1 px odległości od niej
const SHADOW_MARGIN = 15; // zapas półcienia wokół rzutu plakietki na ubranie (px etykiety)
const SHADOW_ALPHA = 0.2;

const FRAME_MS = 1000 / 60;
const MAX_STEP_S = 0.064; // po zajętej klatce unikamy skoku całej orbity
const DPR_CAP = 2;
const NEAR_SCALE = 1.25; // zapas na powiększenie perspektywą najbliższej plakietki (rozdzielczość nadruku)

/** Krytycznie tłumiona sprężyna, rozwiązanie dokładne dla kroku dt: bez przeregulowania, prędkość ciągła przy zmianie celu. */
function spring(state: Float64Array, i: number, target: number, omega: number, dt: number) {
  const offset = state[i] - target;
  const velocity = state[i + 1];
  const decay = Math.exp(-omega * dt);
  const c = velocity + omega * offset;
  state[i] = target + (offset + c * dt) * decay;
  state[i + 1] = (velocity - omega * c * dt) * decay;
}

/** Położenie środka plakietki na torze (względem środka orbity, oś y w górę) i jej obrót – wspólne dla klatki i pomiaru płótna. */
const pose = { x: 0, y: 0, z: 0, yaw: 0, bank: 0 };
function place(phi: number, radius: number, pitch: number, roll: number, tangent = 0) {
  const sin = Math.sin(phi);
  const cos = Math.cos(phi);
  const flatX = radius * sin;
  const flatZ = radius * cos;
  const y = -flatZ * Math.sin(pitch);
  pose.z = flatZ * Math.cos(pitch);
  pose.x = flatX * Math.cos(roll) - y * Math.sin(roll);
  pose.y = flatX * Math.sin(roll) + y * Math.cos(roll);
  pose.yaw = (YAW_MAX * sin * ((1 - cos) / 2) ** YAW_POWER) / YAW_PEAK;
  pose.bank = BANK * sin * cos * 2;
  if (tangent) {
    const p = Math.atan2(sin, cos);
    const t = Math.min(1, Math.max(0, (Math.abs(p) - Math.PI / 2) / (TANGENT_FADE_END - Math.PI / 2)));
    pose.yaw += tangent * (p - pose.yaw) * (1 - t * t * (3 - 2 * t));
  }
}

/** Największe |sin(φ − α)| na przedniej połowie toru wokół kuli (do 100°): jak mocno koniec plakietki celuje w kulę. */
const GLOBE_AIM = (() => {
  let aim = 0;
  for (let i = 0; i <= 100; i++) {
    const phi = (i / 100) * 1.75;
    place(phi, 1, 0, 0, GLOBE_TANGENT);
    aim = Math.max(aim, Math.abs(Math.sin(phi - pose.yaw)));
  }
  return aim;
})();

/**
 * Najmniejszy promień toru, przy którym plakietka o połowie szerokości hw mija kulę o promieniu r z zapasem
 * GLOBE_CLEARANCE: odległość końca plakietki od środka kuli to √(R² + hw² − 2·R·hw·sin(φ − α)).
 */
function clearRadius(r: number, hw: number) {
  const reach = r + GLOBE_CLEARANCE;
  return hw * GLOBE_AIM + Math.sqrt(Math.max(0, reach ** 2 - hw ** 2 * (1 - GLOBE_AIM ** 2)));
}

/** Jasność lica: plakietka odwrócona od światła kluczowego lekko ciemnieje (lico jest bez cieniowania, z nadrukiem). */
const facing = (yaw: number) => KEY[0] * Math.sin(yaw) * Math.cos(TILT) - KEY[1] * Math.sin(TILT) + KEY[2] * Math.cos(yaw) * Math.cos(TILT);
const FACING_FRONT = facing(0);
const shade = (yaw: number) => Math.min(1, Math.max(SHADE_MIN, 1 + SHADE * (facing(yaw) - FACING_FRONT)));

/**
 * Nadruk lica: liczba nad podpisem wersalikami, do lewej. Blok obu linii wyśrodkowany w pionie po wysokości cyfr
 * i wersalików; szerokość karty z dłuższej linii.
 */
function drawTile(value: string, caption: string, font: string, resolution: number, colors: TilePalette) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;
  const text = caption.toLocaleUpperCase("pl");
  const setValueFont = () => {
    ctx.font = valueFont(font);
    ctx.letterSpacing = "0px";
  };
  const setCaptionFont = () => {
    ctx.font = captionFont(font);
    ctx.letterSpacing = `${CAPTION_TRACKING}px`;
  };
  setValueFont();
  const valueWidth = ctx.measureText(value).width;
  const valueCap = ctx.measureText("0").actualBoundingBoxAscent;
  setCaptionFont();
  const captionWidth = ctx.measureText(text).width - CAPTION_TRACKING; // bez odstępu za ostatnią literą
  const captionCap = ctx.measureText("A").actualBoundingBoxAscent;
  const w = Math.ceil(2 * PAD + Math.max(valueWidth, captionWidth));
  canvas.width = w * resolution; // zmiana rozmiaru zeruje stan kontekstu – czcionki ustawiamy od nowa
  canvas.height = HEIGHT * resolution;
  ctx.scale(resolution, resolution);

  ctx.fillStyle = colors.face;
  ctx.fillRect(0, 0, w, HEIGHT);
  ctx.textBaseline = "alphabetic";
  const valueBaseline = (HEIGHT - (valueCap + LINE_GAP + captionCap)) / 2 + valueCap;
  setValueFont();
  ctx.fillStyle = colors.ink;
  ctx.fillText(value, PAD, valueBaseline);
  setCaptionFont();
  ctx.fillStyle = colors.muted;
  ctx.fillText(text, PAD, valueBaseline + LINE_GAP + captionCap);
  return { canvas, w };
}

/**
 * Ramka karty z krzyżykami w rogach: krawędzie przedłużone o MARK_ARM za każdy róg, jak linie siatki hero na
 * przecięciach. Przezroczyste płótno większe od karty o MARK_ARM z każdej strony.
 */
function drawMarks(w: number, resolution: number, color: string) {
  const a = MARK_ARM;
  const canvas = document.createElement("canvas");
  canvas.width = (w + 2 * a) * resolution;
  canvas.height = (HEIGHT + 2 * a) * resolution;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(resolution, resolution);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (const y of [a + 0.5, a + HEIGHT - 0.5]) {
    ctx.moveTo(0, y);
    ctx.lineTo(w + 2 * a, y);
  }
  for (const x of [a + 0.5, a + w - 0.5]) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, HEIGHT + 2 * a);
  }
  ctx.stroke();
  return canvas;
}

/** img – zdjęcie postaci; null – kula ziemska (Globe) w polu zdjęcia. dark – ciemne plakietki (przy ciemnej kuli). */
async function startScene(
  wrap: HTMLElement,
  box: HTMLElement,
  img: HTMLImageElement | null,
  dark: boolean,
  signal: AbortSignal,
) {
  const globe = !img;
  const outerRoll = CROSS_ROLL;
  const tangent = globe ? GLOBE_TANGENT : 0;
  const styles = getComputedStyle(wrap);
  const bgRgb = hexRgb(styles.getPropertyValue("--bg") || "#ffffff");
  const inkRgb = hexRgb(styles.getPropertyValue("--ink") || "#000000");
  const light = tilePalette(bgRgb, inkRgb, false);
  const palette = dark ? tilePalette(bgRgb, inkRgb, true) : light;
  const fogColor = toNum(bgRgb); // tło hero: kolor „powietrza”, w które odchodzą dalsze plakietki
  const font = styles.fontFamily;
  const fadeEasing = styles.getPropertyValue("--ease-out").trim() || "ease-out";
  const [THREE] = await Promise.all([
    import("three"),
    document.fonts.load(valueFont(font)).catch(() => {}),
    document.fonts.load(captionFont(font)).catch(() => {}),
  ]);
  if (signal.aborted) return;

  let renderer: InstanceType<typeof THREE.WebGLRenderer>;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
  } catch {
    return;
  }
  const canvas = renderer.domElement;
  canvas.style.position = "absolute";
  renderer.setClearColor(0, 0);
  wrap.appendChild(canvas);

  const scene = new THREE.Scene();
  const fog = new THREE.Fog(fogColor, 1, 2);
  scene.fog = fog;
  // Macierz rzutu liczy layout(): ostrosłup poza osią, tak by płaszczyzna z = 0 wypadała 1:1 na pikselach płótna.
  const camera = new THREE.PerspectiveCamera();
  // Jedno światło z lewej wydobywa fazę; półkula rozjaśnia górę i zostawia cień pod krawędzią.
  scene.add(new THREE.HemisphereLight(0xf9f9f9, 0x5a5a5a, 1.3));
  const key = new THREE.DirectionalLight(0xffffff, 2.1);
  key.position.set(KEY[0], KEY[1], KEY[2]);
  scene.add(key);

  const photo = new THREE.Group();
  scene.add(photo);
  // Pełna alfa wyświetlanego pliku zachowuje szczegóły włosów. MSAA wygładza brzeg zapisu głębi.
  // Przy kuli ziemskiej zasłoną jest kula o promieniu 1 (skalowana w layout()).
  const maskMaterial = new THREE.MeshBasicMaterial({ colorWrite: false, alphaTest: 0.35, alphaToCoverage: true });
  const maskGeometry = globe ? new THREE.SphereGeometry(1, 64, 48) : new THREE.PlaneGeometry(1, 1);
  const mask = new THREE.Mesh(maskGeometry, maskMaterial);
  mask.renderOrder = -1;
  photo.add(mask);

  // Rzut na sylwetkę ma rozmiar plakietki. Szerokość półcienia rośnie z odległością od zdjęcia.
  const shadow = new THREE.ShaderMaterial({
    uniforms: { silhouette: { value: null }, imageRect: { value: new THREE.Vector4() } },
    transparent: true,
    depthWrite: false,
    vertexShader: `
      uniform vec4 imageRect;
      varying vec2 maskUV, point, halfSize;
      varying float distanceToPhoto;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.);
        distanceToPhoto = world.z;
        world.xy += vec2(${SHADOW_LIGHT[0].toFixed(3)}, ${SHADOW_LIGHT[1].toFixed(3)}) * max(0., world.z);
        maskUV = (world.xy - imageRect.xy) * imageRect.zw;
        point = position.xy;
        halfSize = abs(position.xy) - ${SHADOW_MARGIN.toFixed(1)};
        gl_Position = projectionMatrix * viewMatrix * vec4(world.xy, .1, 1.);
      }`,
    fragmentShader: `
      uniform sampler2D silhouette;
      varying vec2 maskUV, point, halfSize;
      varying float distanceToPhoto;
      void main() {
        if (distanceToPhoto <= 0. || any(lessThan(maskUV, vec2(0.))) || any(greaterThan(maskUV, vec2(1.)))) discard;
        vec2 q = abs(point) - halfSize + ${CORNER.toFixed(1)};
        float edge = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - ${CORNER.toFixed(1)};
        float softness = clamp(1.5 + .056 * distanceToPhoto, 1.5, 14.);
        float shade = (1. - smoothstep(-softness, softness, edge)) * smoothstep(0., 18., distanceToPhoto);
        gl_FragColor = vec4(.024, .036, .04, ${SHADOW_ALPHA.toFixed(2)} * shade * texture2D(silhouette, maskUV).a);
      }`,
  });

  // Mały wycinek sceny pozwala nadpróbkować litery także na monitorze 1×.
  const dpr = () => Math.min(DPR_CAP, Math.max(1.5, window.devicePixelRatio || 1));
  const resolution = Math.ceil(DPR_CAP * NEAR_SCALE); // również po przeniesieniu okna na ekran HiDPI
  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const innerRoll = globe ? -CROSS_ROLL : ROLL;
  // Druga orbita ma zawsze jasne karty.
  const palettes = [palette, light];
  const rims = palettes.map((p) => new THREE.MeshPhongMaterial({ color: p.rim, specular: p.specular, shininess: 28 }));
  // Jeden materiał na orbitę: ciemna plakietka na ciemnym swetrze (przedni łuk) traciła kontur.
  const specs = [
    ...ORBIT_TILES.map((t, i) => ({ ...t, orbit: 0, phase: (i * TAU) / ORBIT_TILES.length })),
    ...(globe ? ORBIT_TILES_OUTER.map((t, i) => ({ ...t, orbit: 1, phase: (i * TAU) / ORBIT_TILES_OUTER.length })) : []),
  ];
  const tiles = specs.map(({ value, caption, orbit, phase }) => {
    const { canvas: print, w } = drawTile(value, caption, font, resolution, palettes[orbit]);
    const texture = new THREE.CanvasTexture(print);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = anisotropy;
    // UV wieczka ExtrudeGeometry są współrzędnymi konturu w pikselach.
    texture.repeat.set(1 / w, 1 / HEIGHT);
    const face = new THREE.MeshBasicMaterial({ map: texture });
    const h = HEIGHT;
    const r = CORNER;
    const shape = new THREE.Shape();
    shape.moveTo(r, 0);
    shape.lineTo(w - r, 0);
    shape.absarc(w - r, r, r, -Math.PI / 2, 0, false);
    shape.lineTo(w, h - r);
    shape.absarc(w - r, h - r, r, 0, Math.PI / 2, false);
    shape.lineTo(r, h);
    shape.absarc(r, h - r, r, Math.PI / 2, Math.PI, false);
    shape.lineTo(0, r);
    shape.absarc(r, r, r, Math.PI, Math.PI * 1.5, false);
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: DEPTH, curveSegments: 8, bevelThickness: BEVEL, bevelSize: BEVEL, bevelSegments: 2,
    });
    geometry.translate(-w / 2, -h / 2, -DEPTH / 2);
    const mesh = new THREE.Mesh(geometry, [face, rims[orbit]]);
    // Ramka z krzyżykami: przezroczysta płaszczyzna tuż przed licem, ramiona wystają poza bryłę.
    const markTexture = new THREE.CanvasTexture(drawMarks(w, resolution, palettes[orbit].mark));
    markTexture.colorSpace = THREE.SRGBColorSpace;
    markTexture.anisotropy = anisotropy;
    const markMaterial = new THREE.MeshBasicMaterial({ map: markTexture, transparent: true, depthWrite: false });
    const marks = new THREE.Mesh(new THREE.PlaneGeometry(w + 2 * MARK_ARM, h + 2 * MARK_ARM), markMaterial);
    marks.position.z = DEPTH / 2 + BEVEL + 0.05;
    mesh.add(marks);
    const footprint = new THREE.Mesh(new THREE.PlaneGeometry(w + 2 * SHADOW_MARGIN, h + 2 * SHADOW_MARGIN), shadow);
    mesh.add(footprint);
    photo.add(mesh);
    // sx, sy, sz, k, yaw: położenie na ekranie z ostatniej klatki (px względem osi, y w górę), perspektywa, obrót.
    // halfWidth – bryła (odstęp od kuli, trafianie kursorem); reach – z krzyżykami (rozmiar płótna).
    return {
      mesh, face, texture, footprint, marks, markTexture, markMaterial, halfWidth: w / 2 + BEVEL, reach: w / 2 + MARK_ARM,
      phase, orbit, sx: 0, sy: 0, sz: 0, k: 1, yaw: 0,
    };
  });
  // Połowa szerokości najszerszej plakietki każdej orbity – od niej zależy, jak blisko kuli może biec tor.
  const widest = [0, 0];
  for (const tile of tiles) widest[tile.orbit] = Math.max(widest[tile.orbit], tile.halfWidth);
  const layer = wrap.closest<HTMLElement>(".i3-imageLayer") ?? wrap;
  const headline = wrap.closest("section")?.querySelector("h1");
  const picture = img?.closest("picture");
  const imageStyle = img ? getComputedStyle(img) : null;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const canHover = matchMedia("(hover: hover)");
  const mobile = matchMedia("(max-width: 860px)");
  // Chrome nie wysyła „change”, jeśli .matches odczytano już po zmianie ustawienia. Pętla i kursor czytają więc
  // tylko te kopie, odświeżane w obsłudze zdarzenia – inaczej przełączenie na ograniczony ruch potrafiło przepaść.
  let still = reduced.matches;
  let hoverable = canHover.matches;
  const pointerBox = new DOMRect();

  // Stan ruchu: [prędkość, v, pochylenie X, v, pochylenie Y, v, prędkość drugiej orbity, v] – sprężyny bez alokacji.
  const SPEEDS = [0, 6] as const;
  const TILT_X = 2;
  const TILT_Y = 4;
  const motion = new Float64Array([1, 0, 0, 0, 0, 0, 1, 0]);
  // Pochylenie i przechył torów z ostatniej klatki – do trafiania kursorem w przedni łuk.
  const rings = [{ pitch: PITCH, roll: innerRoll }, { pitch: -PITCH, roll: outerRoll }];
  let cameraDistance = 1;
  let axisPageX = 0;
  let axisPageY = 0;
  let radius = 0;
  let outerRadius = 0;
  let globeRadius = 0;
  let ready = false; // zdjęcie w teksturze zasłony albo kula gotowa
  let tileScale = 1;
  let canvasWidth = 0;
  let canvasHeight = 0;
  let orbitX = 0;
  let orbitY = 0;
  let trackingPhotoScale = false;
  let dirty = true;
  let onScreen = false;
  let raf = 0;
  let lastFrame = 0;
  let nextFrame = 0;
  let targetX = 0;
  let targetY = 0;
  let pointed = -1; // orbita pod kursorem (zwalnia); −1 – kursor poza polem
  // Przeciąganie: chwycona orbita (−1 – żadna), kierunek (tylny łuk biegnie na ekranie odwrotnie), pozycja i czas
  // ostatniego ruchu, prędkość kątowa (rad/s) i rozpęd każdej orbity po puszczeniu.
  let grabbed = -1;
  let dragSign = 1;
  let dragX = 0;
  let dragT = 0;
  let dragVelocity = 0;
  const flings = [0, 0];

  // Przejście opacity rodzica podaje rzeczywisty początek wejścia (w tym 900 ms zwłoki).
  // Po zmianie trybu lub spóźnionym wczytaniu WebGL rozjaśnienie rusza od pierwszej gotowej klatki.
  const reveal = wrap.getAnimations().find((a) => a instanceof CSSTransition && a.transitionProperty === "opacity");
  const remainingDelay = reveal ? (reveal.effect?.getTiming().delay ?? 0) - Number(reveal.currentTime) : 0;
  let entryStart = performance.now() + Math.max(0, remainingDelay);
  // Kąt startowy cofnięty o zwykły bieg w czasie wejścia: pierścień kończy wyhamowanie dokładnie w kompozycji otwarcia.
  let angle = OPENING_ANGLE - (ENTRY_S * TAU) / ORBIT_REVOLUTION_S;
  let outerAngle = OUTER_OPENING_ANGLE - (OUTER_SPEED * ENTRY_S * TAU) / ORBIT_REVOLUTION_S;
  let fade: Animation | undefined;
  const settle = () => {
    entryStart = -Infinity;
    angle = OPENING_ANGLE;
    outerAngle = OUTER_OPENING_ANGLE;
    motion.set([1, 0, 0, 0, 0, 0, 1, 0]);
    fade?.cancel();
  };

  function scalePhoto(zoom: number) {
    photo.scale.setScalar(zoom);
    const w = mask.scale.x * zoom;
    const h = mask.scale.y * zoom;
    shadow.uniforms.imageRect.value.set(
      photo.position.x + mask.position.x * zoom - w / 2, photo.position.y + mask.position.y * zoom - h / 2, 1 / w, 1 / h,
    );
  }

  function draw(now: number, dt: number) {
    // Tylko podczas przejścia scale czytamy żywą wartość CSS. Cała geometria DOM jest już zapamiętana.
    if (trackingPhotoScale && imageStyle) scalePhoto(parseFloat(imageStyle.scale) || 1);
    // Chwycona orbita stoi (idzie tylko za kursorem), wskazana zwalnia, druga biegnie swoim tempem. Po puszczeniu bieg
    // narasta od zera, a rozpęd wygasa.
    for (let o = 0; o < 2; o++) {
      spring(motion, SPEEDS[o], grabbed === o ? 0 : pointed === o ? ORBIT_HOVER_SPEED : 1, SPEED_RESPONSE, dt);
    }
    spring(motion, TILT_X, targetX, TILT_RESPONSE, dt);
    spring(motion, TILT_Y, targetY, TILT_RESPONSE, dt);
    // Przed wejściem (płótno jeszcze niewidoczne) pierścień stoi – wejście zaczyna się zawsze od tego samego ustawienia.
    if (now >= entryStart) {
      const run = TAU / ORBIT_REVOLUTION_S;
      if (grabbed !== 0) angle = (angle + dt * (motion[SPEEDS[0]] * run + flings[0])) % TAU;
      if (grabbed !== 1) outerAngle = (outerAngle + dt * (motion[SPEEDS[1]] * run * OUTER_SPEED + flings[1])) % TAU;
    }
    const decay = Math.exp(-dt / FLING_DECAY_S);
    flings[0] *= decay;
    flings[1] *= decay;
    const entry = Math.min(1, Math.max(0, (now - entryStart) / (ENTRY_S * 1000)));
    const rest = (1 - entry) ** 3; // reszta drogi wejścia: sześcienne wyhamowanie, prędkość płynnie przechodzi w zwykłą
    const lean = PITCH + ENTRY_PITCH * rest;
    const hoverPitch = HOVER_PITCH * motion[TILT_Y];
    const hoverRoll = HOVER_ROLL * motion[TILT_X];
    rings[0].pitch = lean + hoverPitch;
    rings[0].roll = innerRoll - hoverRoll;
    rings[1].pitch = -lean + hoverPitch;
    rings[1].roll = outerRoll - hoverRoll;
    const turns = [angle - ENTRY_SWEEP * rest, outerAngle - ENTRY_SWEEP * rest];
    for (let i = 0; i < tiles.length; i++) {
      const tile = tiles[i];
      const { pitch, roll } = rings[tile.orbit];
      place(turns[tile.orbit] + tile.phase, tile.orbit ? outerRadius : radius, pitch, roll, tangent);
      tile.mesh.position.set(orbitX + pose.x, orbitY + pose.y, pose.z);
      // Jasną orbitę widać od spodu: przechył w stronę ruchu po elipsie ma przeciwny znak.
      tile.mesh.rotation.set(TILT, pose.yaw, tile.orbit ? -pose.bank : pose.bank, "YXZ");
      tile.k = cameraDistance / (cameraDistance - pose.z);
      tile.sx = pose.x * tile.k;
      tile.sy = pose.y * tile.k;
      tile.sz = pose.z;
      tile.yaw = pose.yaw;
      tile.mesh.scale.setScalar(tileScale);
      tile.face.color.setScalar(shade(pose.yaw));
      tile.footprint.visible = !globe && pose.z > -0.2 * radius;
    }
    renderer.render(scene, camera);
  }

  function tick(now: number) {
    raf = 0;
    if (now >= nextFrame - 0.5 || dirty) {
      const dt = lastFrame && !still ? Math.min(MAX_STEP_S, (now - lastFrame) / 1000) : 0;
      draw(now, dt);
      lastFrame = now;
      // Zachowujemy resztę okresu np. przy 144 Hz – bez dryfu ku 48 lub 72 kl./s.
      nextFrame = !nextFrame || now - nextFrame >= FRAME_MS ? now + FRAME_MS : nextFrame + FRAME_MS;
      dirty = false;
    }
    schedule();
  }

  function schedule() {
    if (signal.aborted || !onScreen || document.hidden || !ready) {
      cancelAnimationFrame(raf);
      raf = lastFrame = nextFrame = 0;
    } else if (!raf && (!still || dirty)) {
      raf = requestAnimationFrame(tick);
    }
  }

  /**
   * Zasięg pierścienia względem jego środka (px; y w górę) przy danym promieniu i skali plakietek – z próbek pełnego
   * okrążenia, z perspektywą, obrotem plakietek oraz skrajnym pochyleniem z wejścia i spod kursora.
   */
  const extent = { left: 0, right: 0, top: 0, bottom: 0 };
  function measure(r: number, r1: number, scale: number, distance: number) {
    extent.left = extent.right = extent.top = extent.bottom = 0;
    const halfHeight = (HEIGHT / 2 + MARK_ARM) * scale;
    for (let variant = 0; variant < 4; variant++) {
      const pitch = variant & 1 ? PITCH + ENTRY_PITCH + HOVER_PITCH : PITCH - HOVER_PITCH;
      const hoverRoll = variant & 2 ? HOVER_ROLL : -HOVER_ROLL;
      for (let step = 0; step < 72; step++) {
        for (const tile of tiles) {
          if (tile.orbit === 0) place((step / 72) * TAU, r, pitch, innerRoll + hoverRoll, tangent);
          else place((step / 72) * TAU, r1, -pitch, outerRoll + hoverRoll, tangent);
          const dx = tile.reach * scale * Math.cos(pose.yaw);
          const dz = tile.reach * scale * Math.sin(pose.yaw);
          for (let side = -1; side <= 1; side += 2) {
            const k = distance / (distance - (pose.z - side * dz));
            const x = (pose.x + side * dx) * k;
            extent.left = Math.max(extent.left, -x);
            extent.right = Math.max(extent.right, x);
            extent.top = Math.max(extent.top, (pose.y + halfHeight) * k);
            extent.bottom = Math.max(extent.bottom, -(pose.y - halfHeight) * k);
          }
        }
      }
    }
  }

  /**
   * Zdjęcie: geometria widocznego obrazu (px CSS, środek skali CSS w pivot), oś orbity w ułamkach obrazu (ax, ay)
   * i promień toru. Bez zdjęcia (kula) – null.
   */
  function measurePhoto() {
    if (!img || !imageStyle) return null;
    const ir = img.getBoundingClientRect();
    if (!ir.width || !ir.height || !img.naturalWidth) return null;
    const zoom = parseFloat(imageStyle.scale) || 1;
    const translation = new DOMMatrixReadOnly(imageStyle.transform === "none" ? undefined : imageStyle.transform);
    // Środek skali CSS leży przed translateY(25%). Odwracamy skalę z bieżącej klatki wejścia zdjęcia.
    const pivotX = ir.left + ir.width / 2 - zoom * translation.m41;
    const pivotY = ir.top + ir.height / 2 - zoom * translation.m42;
    let width = ir.width / zoom;
    let height = ir.height / zoom;
    let x = -width / 2 + translation.m41;
    let y = -height / 2 + translation.m42;
    if (imageStyle.objectFit === "contain") {
      const fit = Math.min(width / img.naturalWidth, height / img.naturalHeight);
      const [px, py] = imageStyle.objectPosition.split(" ").map(parseFloat);
      x += (width - img.naturalWidth * fit) * px / 100;
      y += (height - img.naturalHeight * fit) * py / 100;
      width = img.naturalWidth * fit;
      height = img.naturalHeight * fit;
    }
    const raw = mobile.matches ? picture?.dataset.orbitMobile : picture?.dataset.orbit;
    const [ax, ay, fraction] = (raw || "0.5 0.45 0.32").split(" ").map(Number);
    return { zoom, pivotX, pivotY, x, y, width, height, ax, ay, fraction };
  }

  /** Położenie kuli w poziomie dla Globe.tsx (data-globe-x na polu zdjęcia); undefined – domyślne (globeCircle). */
  function publishGlobeX(x: number | undefined) {
    const value = x === undefined ? undefined : String(x);
    if (box.dataset.globeX === value) return;
    if (value === undefined) delete box.dataset.globeX;
    else box.dataset.globeX = value;
    box.dispatchEvent(new Event(GLOBE_X_EVENT));
  }

  function layout() {
    const lr = layer.getBoundingClientRect();
    const wr = wrap.getBoundingClientRect();
    const br = box.getBoundingClientRect();
    if (!br.width || !br.height) return;
    pointerBox.x = br.left + window.scrollX;
    pointerBox.y = br.top + window.scrollY;
    pointerBox.width = br.width;
    pointerBox.height = br.height;
    const shot = measurePhoto();
    if (!globe && !shot) return;
    // Kula: środek toru w środku kuli, kompozycja skaluje się z szerokością pola zdjęcia.
    const circle = globeCircle(br.width, br.height, mobile.matches);
    const width = shot ? shot.width : br.width;
    let axisX = shot ? shot.pivotX + shot.x + shot.width * shot.ax : br.left + circle.x;
    const axisY = shot ? shot.pivotY + shot.y + shot.height * shot.ay : br.top + circle.y;
    const limit = !mobile.matches && headline ? headline.getBoundingClientRect().right + 12 : lr.left;

    // Skala kompozycji z szerokości zdjęcia; gdy tytuł podchodzi bliżej niż zwykle, cały pierścień maleje proporcjonalnie.
    // Wokół kuli maleją tylko plakietki, a tory dosuwają się do kuli – ta ma stały rozmiar (Globe.tsx).
    const fit = Math.min(1, width / DESIGN_WIDTH);
    let distance = (CAMERA_DISTANCE * width) / DESIGN_WIDTH;
    globeRadius = circle.r;
    tileScale = fit;
    const fitRings = () => {
      radius = clearRadius(globeRadius, widest[0] * tileScale);
      outerRadius = Math.max(clearRadius(globeRadius, widest[1] * tileScale), radius + RING_GAP * tileScale);
    };
    if (shot) radius = width * shot.fraction;
    else fitRings();
    measure(radius, outerRadius, tileScale, distance);
    // Kula pośrodku wolnego miejsca obok tytułu; gdy tor wszedłby tam z lewej na tytuł, kula z torem odsuwa się w prawo,
    // najdalej do GLOBE_X_MAX – dopiero dalej maleją plakietki. Globe.tsx czyta to samo położenie z pola.
    if (globe && !mobile.matches) {
      const fitX = Math.min(limit + 6 + extent.left - br.left, br.width * GLOBE_X_MAX);
      const x = Math.round(globeCircle(br.width, br.height, false, Math.max(globeSpaceX(box) ?? circle.x, fitX)).x * 10) / 10;
      axisX = br.left + x;
      publishGlobeX(x);
    } else publishGlobeX(undefined);
    // Z lewej tor nie wchodzi na tytuł; przy kuli nie wychodzi też ponad hero ani pod nie (stroma druga orbita).
    const room = axisX - limit - 6;
    let shrink = extent.left > room && room > 0 ? room / extent.left : 1;
    if (globe) shrink = Math.min(shrink, (axisY - lr.top - 6) / extent.top, (lr.bottom - axisY - 6) / extent.bottom);
    if (shrink > 0 && shrink < 1) {
      tileScale *= shrink;
      if (shot) {
        radius *= shrink;
        distance *= shrink;
      } else fitRings();
      measure(radius, outerRadius, tileScale, distance);
    }

    cameraDistance = distance;
    axisPageX = axisX + window.scrollX;
    axisPageY = axisY + window.scrollY;

    // Płótno obejmuje tor z cieniami, z zapasem na skalę zdjęcia przy wejściu.
    const pad = 8;
    const shadowPad = (SHADOW_MARGIN + radius * 0.12) * tileScale;
    const left = Math.max(limit, Math.floor(axisX - extent.left - pad));
    const top = Math.max(lr.top, Math.floor(axisY - extent.top - pad));
    const cw = Math.max(1, Math.ceil(Math.min(lr.right, axisX + extent.right + pad + shadowPad) - left));
    const ch = Math.max(1, Math.ceil(Math.min(lr.bottom, axisY + extent.bottom + pad + shadowPad) - top));
    canvas.style.left = `${left - wr.left}px`;
    canvas.style.top = `${top - wr.top}px`;
    if (renderer.getPixelRatio() !== dpr()) renderer.setPixelRatio(dpr());
    if (canvasWidth !== cw || canvasHeight !== ch) {
      renderer.setSize(cw, ch);
      canvasWidth = cw;
      canvasHeight = ch;
    }

    // Kamera nad środkiem orbity (punkt zbiegu w osi postaci), płaszczyzna zdjęcia 1:1 z pikselami CSS.
    const vx = axisX - left;
    const vy = ch - (axisY - top);
    const near = distance * 0.25;
    camera.position.set(vx, vy, distance);
    camera.updateMatrixWorld();
    const k = near / distance;
    camera.projectionMatrix.makePerspective(-vx * k, (cw - vx) * k, (ch - vy) * k, -vy * k, near, distance * 4);
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    fog.near = distance;
    fog.far = distance + FOG_REACH * Math.max(radius, outerRadius);

    if (shot) {
      photo.position.set(shot.pivotX - left, ch - (shot.pivotY - top), 0);
      mask.position.set(shot.x + shot.width / 2, -(shot.y + shot.height / 2), 0);
      mask.scale.set(shot.width, shot.height, 1);
      scalePhoto(shot.zoom);
      orbitX = shot.x + shot.width * shot.ax;
      orbitY = -(shot.y + shot.height * shot.ay);
      trackingPhotoScale = shot.zoom !== 1;
    } else {
      // Kula nie skaluje się przy wejściu: grupa w środku kuli, zasłona o jej promieniu.
      photo.position.set(vx, vy, 0);
      photo.scale.setScalar(1);
      mask.position.set(0, 0, 0);
      mask.scale.setScalar(globeRadius);
      orbitX = orbitY = 0;
      trackingPhotoScale = false;
    }
    dirty = true;
    schedule();
  }

  /** Pierwsza gotowa klatka: rozjaśnienie płótna i wejście pierścienia (bez ograniczonego ruchu). */
  function appear() {
    if (still) return;
    const readyAt = performance.now();
    if (!reveal || readyAt > entryStart) {
      entryStart = readyAt;
      fade = canvas.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, easing: fadeEasing });
    }
  }

  function refreshImage() {
    if (!img || !img.complete || !img.naturalWidth) return;
    // srcset może podmienić bitmapę między pomiarem a wysłaniem do GPU. Płótno utrwala
    // konkretny kadr i jego wymiary, również gdy naturalWidth uwzględnia gęstość ekranu.
    const snapshot = document.createElement("canvas");
    const scale = Math.min(dpr(), renderer.capabilities.maxTextureSize / Math.max(img.naturalWidth, img.naturalHeight));
    snapshot.width = Math.max(1, Math.round(img.naturalWidth * scale));
    snapshot.height = Math.max(1, Math.round(img.naturalHeight * scale));
    snapshot.getContext("2d")!.drawImage(img, 0, 0, snapshot.width, snapshot.height);
    const previous = maskMaterial.map;
    maskMaterial.map = new THREE.CanvasTexture(snapshot);
    maskMaterial.map.generateMipmaps = false;
    maskMaterial.map.minFilter = THREE.LinearFilter;
    maskMaterial.needsUpdate = !previous;
    shadow.uniforms.silhouette.value = maskMaterial.map;
    previous?.dispose();
    if (!previous) appear();
    ready = true;
    layout();
  }

  /**
   * Orbita pod kursorem: najpierw widoczna karta (najbliższa widza), poza kartami – najbliższy przedni łuk.
   * Przy okazji kierunek przeciągania: karta na tylnym łuku biegnie na ekranie odwrotnie niż przednie.
   */
  function pickOrbit(e: PointerEvent) {
    dragSign = 1;
    if (!globe) return 0;
    const px = e.pageX - axisPageX;
    const py = axisPageY - e.pageY;
    let best = -1;
    let nearest = -Infinity;
    for (const tile of tiles) {
      if (tile.sz < 0 && Math.hypot(tile.sx, tile.sy) < globeRadius) continue; // za kulą
      const s = tileScale * tile.k;
      if (Math.abs(px - tile.sx) > tile.halfWidth * s * Math.abs(Math.cos(tile.yaw)) + 6) continue;
      if (Math.abs(py - tile.sy) > (HEIGHT / 2 + BEVEL) * s + 6 || tile.sz <= nearest) continue;
      nearest = tile.sz;
      best = tile.orbit;
      dragSign = tile.sz < 0 ? -1 : 1;
    }
    if (best >= 0) return best;
    nearest = Infinity;
    for (let o = 0; o < 2; o++) {
      for (let step = -12; step <= 12; step++) {
        place((step / 24) * Math.PI, o ? outerRadius : radius, rings[o].pitch, rings[o].roll, tangent);
        const k = cameraDistance / (cameraDistance - pose.z);
        const d = Math.hypot(px - pose.x * k, py - pose.y * k);
        if (d < nearest) {
          nearest = d;
          best = o;
        }
      }
    }
    return best;
  }

  function resetPointer() {
    targetX = targetY = 0;
    pointed = -1;
  }
  function pointerMove(e: PointerEvent) {
    if (e.pointerType === "touch" || !hoverable || still) return;
    pointed = grabbed >= 0 ? grabbed : pickOrbit(e);
    targetX = THREE.MathUtils.clamp(2 * (e.pageX - pointerBox.x) / pointerBox.width - 1, -1, 1);
    targetY = THREE.MathUtils.clamp(2 * (e.pageY - pointerBox.y) / pointerBox.height - 1, -1, 1);
  }
  /** Chwycenie pola zdjęcia: wskazana orbita przestaje sama biec i idzie za kursorem (także poza polem – przechwycenie). */
  function dragStart(e: PointerEvent) {
    if (e.button !== 0 || !ready) return;
    e.preventDefault(); // bez zaznaczania i przeciągania obrazka
    grabbed = pickOrbit(e);
    flings[grabbed] = dragVelocity = 0;
    dragX = e.clientX;
    dragT = e.timeStamp;
    box.setPointerCapture(e.pointerId);
    box.style.cursor = "grabbing";
    schedule();
  }
  function dragMove(e: PointerEvent) {
    if (grabbed < 0) return;
    // Chwycona karta przesuwa się razem z kursorem: kąt = droga w px / promień toru.
    const turn = (dragSign * (e.clientX - dragX)) / Math.max(1, grabbed ? outerRadius : radius);
    const dt = Math.max(1, e.timeStamp - dragT) / 1000;
    if (grabbed) outerAngle = (outerAngle + turn) % TAU;
    else angle = (angle + turn) % TAU;
    dragVelocity = 0.6 * (turn / dt) + 0.4 * dragVelocity;
    dragX = e.clientX;
    dragT = e.timeStamp;
    dirty = true;
    schedule();
  }
  function dragEnd(e: PointerEvent) {
    if (grabbed < 0) return;
    box.style.cursor = "grab";
    // Rozpęd tylko z ruchu tuż przed puszczeniem; przy ograniczonym ruchu – bez rozpędu.
    const held = e.timeStamp - dragT > FLING_HOLD_MS;
    flings[grabbed] = still || held ? 0 : THREE.MathUtils.clamp(dragVelocity, -FLING_MAX, FLING_MAX);
    grabbed = -1;
    if (box.hasPointerCapture(e.pointerId)) box.releasePointerCapture(e.pointerId);
    schedule();
  }
  function hoverChanged(e: MediaQueryListEvent) {
    hoverable = e.matches;
    resetPointer();
  }
  function motionChanged(e: MediaQueryListEvent) {
    still = e.matches;
    resetPointer();
    settle();
    dirty = true;
    schedule();
  }
  if (still) settle();
  const events = { signal, passive: true };
  box.addEventListener("pointermove", pointerMove, events);
  box.addEventListener("pointerleave", resetPointer, events);
  // Przeciąganie: pointerdown i dragstart nie są pasywne – preventDefault blokuje zaznaczanie i przeciąganie obrazka.
  // Pion zostaje przeglądarce (przewijanie na ekranach dotykowych).
  box.style.cursor = "grab";
  box.style.touchAction = "pan-y";
  box.style.userSelect = "none";
  box.addEventListener("pointerdown", dragStart, { signal });
  box.addEventListener("dragstart", (e) => e.preventDefault(), { signal });
  box.addEventListener("pointermove", dragMove, events);
  box.addEventListener("pointerup", dragEnd, events);
  box.addEventListener("pointercancel", dragEnd, events);
  box.addEventListener("lostpointercapture", dragEnd, events);
  window.addEventListener("blur", resetPointer, events);
  canHover.addEventListener("change", hoverChanged, events);
  reduced.addEventListener("change", motionChanged, events);
  document.addEventListener("visibilitychange", schedule, events);
  img?.addEventListener("load", refreshImage, events);
  img?.addEventListener("transitionend", layout, events);
  img?.addEventListener("transitioncancel", layout, events);
  window.addEventListener("resize", layout, events);
  const ro = new ResizeObserver(layout);
  ro.observe(box);
  ro.observe(wrap);
  if (img) ro.observe(img);
  if (headline) ro.observe(headline);
  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    schedule();
  });
  io.observe(wrap);
  if (globe) {
    appear();
    ready = true;
    layout();
  } else {
    refreshImage();
  }

  signal.addEventListener("abort", () => {
    cancelAnimationFrame(raf);
    fade?.cancel();
    ro.disconnect();
    io.disconnect();
    publishGlobeX(undefined);
    box.style.cursor = box.style.touchAction = box.style.userSelect = "";
    for (const tile of tiles) {
      tile.mesh.geometry.dispose();
      tile.footprint.geometry.dispose();
      tile.texture.dispose();
      tile.face.dispose();
      tile.marks.geometry.dispose();
      tile.markTexture.dispose();
      tile.markMaterial.dispose();
    }
    for (const rim of rims) rim.dispose();
    mask.geometry.dispose();
    maskMaterial.map?.dispose();
    maskMaterial.dispose();
    shadow.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  }, { once: true });
}

export function OrbitTiles3D() {
  const allowed = useOrbitAllowed();
  const active = useTilesMode() === "3d" && allowed;
  const variant = useBgVariant();
  const photoMode = usePhotoMode();
  const photo =
    photoMode === "new" ? "osoba" : photoMode !== "old" ? photoMode : variant === "1" ? "raster" : "lines";
  const globe = photoMode === "globe";
  const globeTone = useGlobeTone();
  const dark = globe && globeTone === "dark";
  const colors = useColorKey(); // zmiana akcentu – plakietki drukują się od nowa
  const font = useFontMode(); // zmiana kroju – napisy na plakietkach też
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const box = wrap?.parentElement?.querySelector<HTMLElement>(".i3-imageBox");
    // Przy kuli ziemskiej (Globe) nie ma zdjęcia – zasłonę liczymy z pola zdjęcia.
    const img = globe ? null : box?.querySelector<HTMLImageElement>(`.i3-photo[data-photo="${photo}"] img`);
    if (!active || !wrap || !box || (!globe && !img)) return;
    const controller = new AbortController();
    const cancelGate = afterIntro(wrap, () => { void startScene(wrap, box, img ?? null, dark, controller.signal); });
    return () => {
      cancelGate();
      controller.abort();
    };
  }, [active, photo, globe, dark, colors, font]);

  if (!active) return null;
  return <div ref={wrapRef} className="i3-orbit3d" aria-hidden="true" />;
}
