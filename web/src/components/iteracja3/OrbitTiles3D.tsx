"use client";

import { useEffect, useRef } from "react";
import { afterIntro } from "./afterIntro";
import { useBgVariant, useOrbitAllowed, usePhotoMode, useTilesMode } from "./bgVariant";
import { ORBIT_HOVER_SPEED, ORBIT_ICON_PATHS, ORBIT_REVOLUTION_S, ORBIT_TILES, type OrbitIcon } from "./orbitData";

/*
 * Pierścień plakietek wokół postaci (three.js). Prawdziwa perspektywa: płaszczyzna zdjęcia (z = 0) pokrywa się 1:1
 * z pikselami CSS, a niewidoczna maska z kanału alfa zdjęcia zapisuje głębię – plakietki za płaszczyzną chowają się
 * za sylwetką. Kompozycja skaluje się z szerokością zdjęcia (DESIGN_WIDTH), więc wygląda tak samo od 1280 do 1920 px.
 *
 * Plakietki z przodu patrzą w kamerę. Odchodząc na boki i za postać, obracają się jak na karuzeli (YAW_MAX, maksimum
 * za głową): za włosy wsuwają się wąskim profilem, a nie przeciętym napisem, i przechodzą przez płaszczyznę zdjęcia
 * już poza sylwetką – nic nie „przecina” postaci. Dalsze plakietki odchodzą w kolor tła (mgła), bliższe rzucają cień na sweter.
 */

const FACE = "#f7f9f9";
const INK = "#0c1518";
const ACCENT = "#72e1ea";
const BG = 0xeef1f2; // tło hero: kolor „powietrza”, w które odchodzą dalsze plakietki
const RIM = 0xccd3d5; // boki i faza bryły: jasne jak lico w cieniu – plakietka z profilu to cienka listwa, nie szary pasek
const HEIGHT = 42;
const CORNER = 9;
const DEPTH = 5.6; // rdzeń bryły; dwie fazy dodają po BEVEL
const BEVEL = 1.2;
const TAU = 2 * Math.PI;

// Kompozycja (px przy DESIGN_WIDTH; mniejsze zdjęcie – wszystko proporcjonalnie mniejsze).
const DESIGN_WIDTH = 640; // szerokość zdjęcia na desktopie ≥ 1440 px; tu plakietki mają pełny rozmiar
const CAMERA_DISTANCE = 1400; // perspektywa: przód toru ok. ×1,16, tył ok. ×0,88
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
function place(phi: number, radius: number, pitch: number, roll: number) {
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
}

/** Jasność lica: plakietka odwrócona od światła kluczowego lekko ciemnieje (lico jest bez cieniowania, z nadrukiem). */
const facing = (yaw: number) => KEY[0] * Math.sin(yaw) * Math.cos(TILT) - KEY[1] * Math.sin(TILT) + KEY[2] * Math.cos(yaw) * Math.cos(TILT);
const FACING_FRONT = facing(0);
const shade = (yaw: number) => Math.min(1, Math.max(SHADE_MIN, 1 + SHADE * (facing(yaw) - FACING_FRONT)));

function drawLabel(label: string, icon: OrbitIcon, font: string, resolution: number) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;
  const faceFont = `550 17px ${font}`;
  ctx.font = faceFont;
  const w = Math.ceil(7 + 28 + 9 + ctx.measureText(label).width + 13);
  canvas.width = w * resolution;
  canvas.height = HEIGHT * resolution;
  ctx.scale(resolution, resolution);

  // Nadruk na całym licu bryły. Jej geometria wycina narożniki, więc obrys i krawędź pokrywają się.
  ctx.fillStyle = FACE;
  ctx.fillRect(0, 0, w, HEIGHT);
  ctx.strokeStyle = "rgba(12,21,24,0.26)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(0.5, 0.5, w - 1, HEIGHT - 1, CORNER - 0.5);
  ctx.stroke();

  ctx.fillStyle = ACCENT;
  ctx.beginPath();
  ctx.roundRect(7, 7, 28, 28, 6);
  ctx.fill();
  ctx.save();
  ctx.translate(12.5, 12.5);
  ctx.scale(17 / 24, 17 / 24);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke(new Path2D(ORBIT_ICON_PATHS[icon]));
  ctx.restore();

  ctx.font = faceFont;
  ctx.fillStyle = INK;
  ctx.textBaseline = "alphabetic";
  const metrics = ctx.measureText("Ag");
  ctx.fillText(label, 44, (HEIGHT + metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2);
  return { canvas, w };
}

async function startScene(wrap: HTMLElement, box: HTMLElement, img: HTMLImageElement, signal: AbortSignal) {
  const styles = getComputedStyle(wrap);
  const font = styles.fontFamily;
  const fadeEasing = styles.getPropertyValue("--ease-out").trim() || "ease-out";
  const [THREE] = await Promise.all([import("three"), document.fonts.load(`550 17px ${font}`).catch(() => {})]);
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
  const fog = new THREE.Fog(BG, 1, 2);
  scene.fog = fog;
  // Macierz rzutu liczy layout(): ostrosłup poza osią, tak by płaszczyzna z = 0 wypadała 1:1 na pikselach płótna.
  const camera = new THREE.PerspectiveCamera();
  // Jedno światło z lewej wydobywa fazę; półkula rozjaśnia górę i zostawia cień pod krawędzią.
  scene.add(new THREE.HemisphereLight(0xf7f9f9, 0x536064, 1.3));
  const key = new THREE.DirectionalLight(0xffffff, 2.1);
  key.position.set(KEY[0], KEY[1], KEY[2]);
  scene.add(key);

  const photo = new THREE.Group();
  scene.add(photo);
  // Pełna alfa wyświetlanego pliku zachowuje szczegóły włosów. MSAA wygładza brzeg zapisu głębi.
  const maskMaterial = new THREE.MeshBasicMaterial({ colorWrite: false, alphaTest: 0.35, alphaToCoverage: true });
  const mask = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), maskMaterial);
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
  const rim = new THREE.MeshPhongMaterial({ color: RIM, specular: 0x657174, shininess: 28 });
  // Jeden materiał dla wszystkich: ciemna plakietka na ciemnym swetrze (przedni łuk) traciła kontur.
  const tiles = ORBIT_TILES.map(({ label, icon }, i) => {
    const { canvas: print, w } = drawLabel(label, icon, font, resolution);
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
    const mesh = new THREE.Mesh(geometry, [face, rim]);
    const footprint = new THREE.Mesh(new THREE.PlaneGeometry(w + 2 * SHADOW_MARGIN, h + 2 * SHADOW_MARGIN), shadow);
    mesh.add(footprint);
    photo.add(mesh);
    return { mesh, face, texture, footprint, halfWidth: w / 2 + BEVEL, phase: (i * TAU) / ORBIT_TILES.length };
  });
  const layer = wrap.closest<HTMLElement>(".i3-imageLayer") ?? wrap;
  const headline = wrap.closest("section")?.querySelector("h1");
  const picture = img.closest("picture");
  const imageStyle = getComputedStyle(img);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const canHover = matchMedia("(hover: hover)");
  const mobile = matchMedia("(max-width: 860px)");
  // Chrome nie wysyła „change”, jeśli .matches odczytano już po zmianie ustawienia. Pętla i kursor czytają więc
  // tylko te kopie, odświeżane w obsłudze zdarzenia – inaczej przełączenie na ograniczony ruch potrafiło przepaść.
  let still = reduced.matches;
  let hoverable = canHover.matches;
  const pointerBox = new DOMRect();

  // Stan ruchu: [prędkość, v, pochylenie X, v, pochylenie Y, v] – sprężyny bez alokacji w pętli.
  const SPEED = 0;
  const TILT_X = 2;
  const TILT_Y = 4;
  const motion = new Float64Array([1, 0, 0, 0, 0, 0]);
  let radius = 0;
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
  let hovered = false;

  // Przejście opacity rodzica podaje rzeczywisty początek wejścia (w tym 900 ms zwłoki).
  // Po zmianie trybu lub spóźnionym wczytaniu WebGL rozjaśnienie rusza od pierwszej gotowej klatki.
  const reveal = wrap.getAnimations().find((a) => a instanceof CSSTransition && a.transitionProperty === "opacity");
  const remainingDelay = reveal ? (reveal.effect?.getTiming().delay ?? 0) - Number(reveal.currentTime) : 0;
  let entryStart = performance.now() + Math.max(0, remainingDelay);
  // Kąt startowy cofnięty o zwykły bieg w czasie wejścia: pierścień kończy wyhamowanie dokładnie w kompozycji otwarcia.
  let angle = OPENING_ANGLE - (ENTRY_S * TAU) / ORBIT_REVOLUTION_S;
  let fade: Animation | undefined;
  const settle = () => {
    entryStart = -Infinity;
    angle = OPENING_ANGLE;
    motion.set([1, 0, 0, 0, 0, 0]);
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
    if (trackingPhotoScale) scalePhoto(parseFloat(imageStyle.scale) || 1);
    spring(motion, SPEED, hovered ? ORBIT_HOVER_SPEED : 1, SPEED_RESPONSE, dt);
    spring(motion, TILT_X, targetX, TILT_RESPONSE, dt);
    spring(motion, TILT_Y, targetY, TILT_RESPONSE, dt);
    // Przed wejściem (płótno jeszcze niewidoczne) pierścień stoi – wejście zaczyna się zawsze od tego samego ustawienia.
    if (now >= entryStart) angle = (angle + (dt * motion[SPEED] * TAU) / ORBIT_REVOLUTION_S) % TAU;
    const entry = Math.min(1, Math.max(0, (now - entryStart) / (ENTRY_S * 1000)));
    const rest = (1 - entry) ** 3; // reszta drogi wejścia: sześcienne wyhamowanie, prędkość płynnie przechodzi w zwykłą
    const pitch = PITCH + ENTRY_PITCH * rest + HOVER_PITCH * motion[TILT_Y];
    const roll = ROLL - HOVER_ROLL * motion[TILT_X];
    const ring = angle - ENTRY_SWEEP * rest;
    for (let i = 0; i < tiles.length; i++) {
      const tile = tiles[i];
      place(ring + tile.phase, radius, pitch, roll);
      tile.mesh.position.set(orbitX + pose.x, orbitY + pose.y, pose.z);
      tile.mesh.rotation.set(TILT, pose.yaw, pose.bank, "YXZ");
      tile.mesh.scale.setScalar(tileScale);
      tile.face.color.setScalar(shade(pose.yaw));
      tile.footprint.visible = pose.z > -0.2 * radius;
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
    if (signal.aborted || !onScreen || document.hidden || !maskMaterial.map) {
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
  function measure(r: number, scale: number, distance: number) {
    extent.left = extent.right = extent.top = extent.bottom = 0;
    const halfHeight = (HEIGHT / 2 + BEVEL) * scale;
    for (let variant = 0; variant < 4; variant++) {
      const pitch = variant & 1 ? PITCH + ENTRY_PITCH + HOVER_PITCH : PITCH - HOVER_PITCH;
      const roll = variant & 2 ? ROLL + HOVER_ROLL : ROLL - HOVER_ROLL;
      for (let step = 0; step < 72; step++) {
        place((step / 72) * TAU, r, pitch, roll);
        for (const tile of tiles) {
          const dx = tile.halfWidth * scale * Math.cos(pose.yaw);
          const dz = tile.halfWidth * scale * Math.sin(pose.yaw);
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

  function layout() {
    const lr = layer.getBoundingClientRect();
    const wr = wrap.getBoundingClientRect();
    const br = box.getBoundingClientRect();
    const ir = img.getBoundingClientRect();
    if (!ir.width || !ir.height || !img.naturalWidth) return;
    pointerBox.x = br.left + window.scrollX;
    pointerBox.y = br.top + window.scrollY;
    pointerBox.width = br.width;
    pointerBox.height = br.height;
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
    const axisX = pivotX + x + width * ax;
    const axisY = pivotY + y + height * ay;
    const limit = !mobile.matches && headline ? headline.getBoundingClientRect().right + 12 : lr.left;

    // Skala kompozycji z szerokości zdjęcia; gdy tytuł podchodzi bliżej niż zwykle, cały pierścień maleje proporcjonalnie.
    let fit = Math.min(1, width / DESIGN_WIDTH);
    let distance = (CAMERA_DISTANCE * width) / DESIGN_WIDTH;
    radius = width * fraction;
    tileScale = fit;
    measure(radius, tileScale, distance);
    const room = axisX - limit - 6;
    if (extent.left > room && room > 0) {
      fit = room / extent.left;
      radius *= fit;
      tileScale *= fit;
      distance *= fit;
      measure(radius, tileScale, distance);
    }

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
    fog.far = distance + FOG_REACH * radius;

    photo.position.set(pivotX - left, ch - (pivotY - top), 0);
    mask.position.set(x + width / 2, -(y + height / 2), 0);
    mask.scale.set(width, height, 1);
    scalePhoto(zoom);
    orbitX = x + width * ax;
    orbitY = -(y + height * ay);
    trackingPhotoScale = zoom !== 1;
    dirty = true;
    schedule();
  }

  function refreshImage() {
    if (!img.complete || !img.naturalWidth) return;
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
    if (!previous && !still) {
      const readyAt = performance.now();
      if (!reveal || readyAt > entryStart) {
        entryStart = readyAt;
        fade = canvas.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, easing: fadeEasing });
      }
    }
    layout();
  }

  function resetPointer() {
    targetX = targetY = 0;
    hovered = false;
  }
  function pointerMove(e: PointerEvent) {
    if (e.pointerType === "touch" || !hoverable || still) return;
    hovered = true;
    targetX = THREE.MathUtils.clamp(2 * (e.pageX - pointerBox.x) / pointerBox.width - 1, -1, 1);
    targetY = THREE.MathUtils.clamp(2 * (e.pageY - pointerBox.y) / pointerBox.height - 1, -1, 1);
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
  window.addEventListener("blur", resetPointer, events);
  canHover.addEventListener("change", hoverChanged, events);
  reduced.addEventListener("change", motionChanged, events);
  document.addEventListener("visibilitychange", schedule, events);
  img.addEventListener("load", refreshImage, events);
  img.addEventListener("transitionend", layout, events);
  img.addEventListener("transitioncancel", layout, events);
  window.addEventListener("resize", layout, events);
  const ro = new ResizeObserver(layout);
  ro.observe(box);
  ro.observe(wrap);
  ro.observe(img);
  if (headline) ro.observe(headline);
  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    schedule();
  });
  io.observe(wrap);
  refreshImage();

  signal.addEventListener("abort", () => {
    cancelAnimationFrame(raf);
    fade?.cancel();
    ro.disconnect();
    io.disconnect();
    for (const tile of tiles) {
      tile.mesh.geometry.dispose();
      tile.footprint.geometry.dispose();
      tile.texture.dispose();
      tile.face.dispose();
    }
    rim.dispose();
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
  const photo = photoMode === "new" ? "osoba" : variant === "1" ? "raster" : "lines";
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const box = wrap?.parentElement?.querySelector<HTMLElement>(".i3-imageBox");
    const img = box?.querySelector<HTMLImageElement>(`.i3-photo[data-photo="${photo}"] img`);
    if (!active || !wrap || !box || !img) return;
    const controller = new AbortController();
    const cancelGate = afterIntro(wrap, () => { void startScene(wrap, box, img, controller.signal); });
    return () => {
      cancelGate();
      controller.abort();
    };
  }, [active, photo]);

  if (!active) return null;
  return <div ref={wrapRef} className="i3-orbit3d" aria-hidden="true" />;
}
