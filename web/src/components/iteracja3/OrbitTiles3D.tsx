"use client";

import { useEffect, useRef } from "react";
import { useBgVariant, useTilesMode } from "./bgVariant";
import { ORBIT_HOVER_SPEED, ORBIT_ICON_PATHS, ORBIT_REVOLUTION_S, ORBIT_TILES, type OrbitIcon } from "./orbitData";

/**
 * Plakietki krążące wokół postaci – wersja three.js.
 *
 * Scena:
 * - jednostką jest piksel CSS: kamera perspektywiczna stoi tak, że płaszczyzna z = 0 pokrywa canvas 1:1, więc
 *   elementy strony (zdjęcie, pudełko zdjęcia) można przenieść do sceny wprost z getBoundingClientRect;
 * - każda plakietka to bryła: zaokrąglony prostopadłościan (RoundedBoxGeometry) z materiałem fizycznym („szkło”:
 *   przezroczystość, clearcoat, odbicia otoczenia z RoomEnvironment), na przodzie etykieta z canvasu (ramka, ikona,
 *   napis), za nią miękka błękitna poświata;
 * - oś obrotu przechodzi przez postać (kotwica z data-orbit na <picture>, osobna dla kadru na telefon); plakietki
 *   jadą w równych odstępach po eliptycznym torze wokół szyi i barków, tor jest pochylony (widok lekko z góry –
 *   tył wznosi się za głowę, przód schodzi na pierś), widać go jako cienką błękitną linię; plakietki obracają się
 *   jak na karuzeli, z tyłu bledną; orbita reaguje na ruch myszy;
 * - postać zasłania plakietki co do piksela: w scenie leży niewidoczna maska głębi – płaszczyzna z teksturą zdjęcia
 *   (alphaTest, colorWrite: false) dokładnie na miejscu <img>. Canvas jest przezroczysty i leży nad zdjęciem, więc
 *   samo zdjęcie widać z DOM, a plakietki z tyłu znikają za sylwetką.
 *
 * Pętla rAF śpi poza ekranem i w ukrytej karcie; przy prefers-reduced-motion scena stoi. Biblioteka ładuje się
 * dynamicznie dopiero w trybie „3D”.
 */

const DEPTH = 8; // grubość plakietki (px)
const TILT_X = 0.27; // pochylenie toru: widok z góry (rad)
const TILT_Z = 0.08; // lekki przechył osi: lewa strona toru niżej (z dala od tytułu), prawa wyżej
const TILE_LIFT = [-14, 10, -4, 16, -12, 6, -16, 12]; // stałe przesunięcia plakietek w pionie (px)
const TEX_SCALE = 3; // rozdzielczość etykiet względem px CSS (przednie plakietki są powiększone perspektywą)
const ACC = "#72e1ea";
const INK = "#0c1518";

/** Etykieta plakietki na canvasie: ramka, kwadrat z ikoną, napis. Zwraca canvas i rozmiar plakietki w px CSS. */
function drawLabel(label: string, icon: OrbitIcon, dark: boolean, font: string) {
  const S = TEX_SCALE;
  const measure = document.createElement("canvas").getContext("2d")!;
  measure.font = `500 ${17 * S}px ${font}`;
  const textW = measure.measureText(label).width / S;
  const w = Math.ceil(7 + 30 + 10 + textW + 16);
  const h = 44;

  const canvas = document.createElement("canvas");
  canvas.width = w * S;
  canvas.height = h * S;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(S, S);

  // Ramka (błękitna, jak na zdjęciu).
  ctx.strokeStyle = dark ? "rgba(114,225,234,0.6)" : "rgba(114,225,234,0.9)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(0.75, 0.75, w - 1.5, h - 1.5, 11);
  ctx.stroke();

  // Kwadrat z ikoną.
  ctx.fillStyle = ACC;
  ctx.beginPath();
  ctx.roundRect(7, 7, 30, 30, 8);
  ctx.fill();
  ctx.save();
  ctx.translate(7 + 15 - 8.5, 7 + 15 - 8.5);
  ctx.scale(17 / 24, 17 / 24);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke(new Path2D(ORBIT_ICON_PATHS[icon]));
  ctx.restore();

  // Napis.
  ctx.fillStyle = dark ? "#ffffff" : INK;
  ctx.font = `500 17px ${font}`;
  ctx.textBaseline = "middle";
  ctx.fillText(label, 7 + 30 + 10, h / 2 + 1);

  return { canvas, w, h };
}

/** Miękka okrągła poświata (biały środek → przezroczystość), barwiona materiałem. */
function glowCanvas() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,0.9)");
  g.addColorStop(0.45, "rgba(255,255,255,0.35)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return c;
}

/**
 * Prostokąt, w którym przeglądarka rysuje obraz <img> (px okna): przy object-fit: contain (telefon) obraz jest
 * mniejszy niż element i dosunięty wg object-position.
 */
function contentRect(img: HTMLImageElement) {
  const r = img.getBoundingClientRect();
  const style = getComputedStyle(img);
  if (style.objectFit !== "contain" || !img.naturalWidth || !img.naturalHeight) return r;
  const scale = Math.min(r.width / img.naturalWidth, r.height / img.naturalHeight);
  const width = img.naturalWidth * scale;
  const height = img.naturalHeight * scale;
  const [px = "50%", py = "50%"] = style.objectPosition.split(" ");
  const frac = (v: string) => (v.endsWith("%") ? parseFloat(v) / 100 : 0.5);
  const left = r.left + (r.width - width) * frac(px);
  const top = r.top + (r.height - height) * frac(py);
  return { left, top, width, height };
}

async function startScene(wrap: HTMLElement, box: HTMLElement, img: HTMLImageElement): Promise<() => void> {
  const THREE = await import("three");
  const { RoundedBoxGeometry } = await import("three/addons/geometries/RoundedBoxGeometry.js");
  const { RoomEnvironment } = await import("three/addons/environments/RoomEnvironment.js");

  const font = getComputedStyle(wrap).fontFamily || "sans-serif";
  try {
    await document.fonts.load(`500 17px ${font}`);
  } catch {
    // bez fontu etykiety narysują się zapasowym krojem
  }

  let renderer: InstanceType<typeof THREE.WebGLRenderer>;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
  } catch {
    return () => {};
  }
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  wrap.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTexture;
  const sun = new THREE.DirectionalLight(0xffffff, 1.2);
  sun.position.set(-0.6, 1, 1);
  scene.add(sun);

  const camera = new THREE.PerspectiveCamera(30, 1, 1, 10000);
  const disposables: { dispose: () => void }[] = [envTexture, pmrem];

  // Maska głębi z sylwetki (zdjęcie ma przezroczyste tło).
  // Zdjęcie przerysowujemy na płótno o stałym rozmiarze: tekstura nigdy nie zmienia wymiarów
  // (inny plik ze srcset / desktop ↔ telefon), a maska jest lekka – liczy się tylko kanał alfa.
  const maskCanvas = document.createElement("canvas");
  maskCanvas.width = maskCanvas.height = 512;
  const maskCtx = maskCanvas.getContext("2d");
  const maskTexture = new THREE.CanvasTexture(maskCanvas);
  const maskMaterial = new THREE.MeshBasicMaterial({ map: maskTexture, alphaTest: 0.5, colorWrite: false });
  const mask = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), maskMaterial);
  mask.renderOrder = -1;
  scene.add(mask);
  disposables.push(maskTexture, maskMaterial, mask.geometry);
  const refreshMask = () => {
    if (!maskCtx || !img.complete || !img.naturalWidth) return;
    maskCtx.clearRect(0, 0, 512, 512);
    maskCtx.drawImage(img, 0, 0, 512, 512);
    maskTexture.needsUpdate = true;
  };
  refreshMask();
  img.addEventListener("load", refreshMask); // np. inny plik zdjęcia po przejściu desktop ↔ telefon

  // Orbita: pochylona grupa (środek na osi postaci) → obracająca się grupa → plakietki i linia toru.
  const orbit = new THREE.Group();
  const spin = new THREE.Group();
  orbit.add(spin);
  scene.add(orbit);

  // Cienka linia toru – elipsa o promieniach 1 (skalowana w layout); tylna połowa chowa się za sylwetką.
  const ringPoints = Array.from({ length: 160 }, (_, i) => {
    const t = (i / 160) * Math.PI * 2;
    return new THREE.Vector3(Math.sin(t), 0, Math.cos(t));
  });
  const ringGeometry = new THREE.BufferGeometry().setFromPoints(ringPoints);
  const ringMaterial = new THREE.LineBasicMaterial({ color: ACC, transparent: true, opacity: 0.75, depthWrite: false });
  const ring = new THREE.LineLoop(ringGeometry, ringMaterial);
  orbit.add(ring); // nie w „spin” – linia stoi, jadą tylko plakietki
  disposables.push(ringGeometry, ringMaterial);

  const glowTexture = new THREE.CanvasTexture(glowCanvas());
  disposables.push(glowTexture);

  const tiles = ORBIT_TILES.map((t, i) => {
    const { canvas, w, h } = drawLabel(t.label, t.icon, t.dark, font);
    const group = new THREE.Group();

    const bodyOpacity = t.dark ? 0.86 : 0.62;
    const bodyGeometry = new RoundedBoxGeometry(w, h, DEPTH, 4, 10);
    const bodyMaterial = new THREE.MeshPhysicalMaterial({
      color: t.dark ? INK : 0xffffff,
      transparent: true,
      opacity: bodyOpacity,
      roughness: 0.22,
      metalness: 0,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.1,
      depthWrite: false,
    });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    group.add(body);

    const labelTexture = new THREE.CanvasTexture(canvas);
    labelTexture.colorSpace = THREE.SRGBColorSpace;
    labelTexture.anisotropy = 4;
    const labelMaterial = new THREE.MeshBasicMaterial({ map: labelTexture, transparent: true, depthWrite: false });
    const labelMesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), labelMaterial);
    // Bez renderOrder: przezroczyste obiekty three.js sortuje od najdalszych, więc tylna plakietka (z etykietą)
    // rysuje się przed przednią, a etykieta – leżąca przed bryłą – po swojej bryle.
    labelMesh.position.z = DEPTH / 2 + 0.3;
    group.add(labelMesh);

    const glowOpacity = t.dark ? 0.35 : 0.5;
    const glowMaterial = new THREE.SpriteMaterial({
      map: glowTexture,
      color: ACC,
      transparent: true,
      opacity: glowOpacity,
      depthWrite: false,
    });
    const glow = new THREE.Sprite(glowMaterial);
    glow.scale.set(w * 1.6, h * 3, 1);
    glow.position.z = -DEPTH;
    group.add(glow);

    spin.add(group);
    disposables.push(bodyGeometry, bodyMaterial, labelTexture, labelMaterial, labelMesh.geometry, glowMaterial);
    return {
      group,
      w,
      // Równe odstępy na torze; niewielkie, stałe przesunięcia w pionie, żeby pierścień nie był idealnie płaski.
      phase: (i / ORBIT_TILES.length) * Math.PI * 2,
      lift: TILE_LIFT[i % TILE_LIFT.length],
      bob: i * 1.7,
      bodyMaterial,
      bodyOpacity,
      labelMaterial,
      glowMaterial,
      glowOpacity,
    };
  });
  const maxTileHalf = Math.max(...tiles.map((t) => t.w)) / 2;

  // Kotwica osi: ułamki obrazu z data-orbit / data-orbit-mobile na <picture> (Hero.tsx) – inny kadr na telefonie.
  const picture = img.closest<HTMLElement>("picture");
  const mobileQuery = window.matchMedia("(max-width: 860px)");
  const anchor = () => {
    const raw = (mobileQuery.matches ? picture?.dataset.orbitMobile : picture?.dataset.orbit) ?? "";
    const [x = 0.5, y = 0.45, r = 0.38] = raw.split(" ").map(Number).filter((n) => Number.isFinite(n));
    return { x, y, r };
  };

  // Układ: canvas na całej szerokości warstwy zdjęcia (plakietki mogą wyjść poza linię kolumny), kamera,
  // oś i promienie orbity z położenia postaci na zdjęciu.
  const layer = wrap.closest<HTMLElement>(".i3-imageLayer") ?? wrap;
  const canvasEl = renderer.domElement;
  canvasEl.style.position = "absolute";
  let W = 1;
  let H = 1;
  let originX = 0; // lewy górny róg canvasu w px okna
  let originY = 0;
  let rx = 200;
  let rz = 260;
  let tileScale = 1;
  const toScene = (x: number, y: number) => [x - originX - W / 2, H / 2 - (y - originY)] as const;
  const layout = () => {
    const lr = layer.getBoundingClientRect();
    const wr = wrap.getBoundingClientRect();
    W = Math.max(1, lr.width);
    H = Math.max(1, lr.height);
    originX = lr.left;
    originY = lr.top;
    renderer.setSize(W, H, false);
    canvasEl.style.left = `${lr.left - wr.left}px`;
    canvasEl.style.top = `${lr.top - wr.top}px`;
    canvasEl.style.width = `${W}px`;
    canvasEl.style.height = `${H}px`;
    camera.aspect = W / H;
    camera.position.set(0, 0, H / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();

    // Plakietki mają wymiary w px dla kadru na komputerze; w węższym lub niższym kadrze (telefon) maleją.
    const br = box.getBoundingClientRect();
    tileScale = Math.min(1, Math.max(0.42, Math.min(br.width / 560, br.height / 600)));
    for (const tile of tiles) tile.group.scale.setScalar(tileScale);
  };

  // Co klatkę (zdjęcie skaluje się przy wejściu): maska na miejscu obrazu, oś orbity na postaci.
  const placeScene = () => {
    const r = contentRect(img);
    const [mx, my] = toScene(r.left + r.width / 2, r.top + r.height / 2);
    mask.position.set(mx, my, 0);
    mask.scale.set(r.width, r.height, 1);

    const k = anchor();
    const axisX = r.left + k.x * r.width;
    const [ax, ay] = toScene(axisX, r.top + k.y * r.height);
    orbit.position.set(ax, ay, 0);
    // Promień: wokół postaci, ale tak, żeby plakietki z boku toru nie wychodziły poza canvas.
    const room = Math.min(axisX - originX, originX + W - axisX) - maxTileHalf * tileScale * 1.15 - 8;
    rx = Math.max(40, Math.min(k.r * r.width, room));
    rz = rx * 1.35; // tor głębszy niż szerszy – mocniejsza perspektywa bez rozpychania na boki
    ring.scale.set(rx, 1, rz);
  };

  // Mysz: lekkie pochylenie orbity; zdjęcie pod kursorem: zwolnienie.
  let pointerX = 0;
  let pointerY = 0;
  let hover = false;
  const onPointerMove = (e: PointerEvent) => {
    pointerX = THREE.MathUtils.clamp((e.clientX / window.innerWidth) * 2 - 1, -1, 1);
    pointerY = THREE.MathUtils.clamp((e.clientY / window.innerHeight) * 2 - 1, -1, 1);
  };
  const onEnter = () => (hover = true);
  const onLeave = () => (hover = false);
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  box.addEventListener("pointerenter", onEnter);
  box.addEventListener("pointerleave", onLeave);

  let angle = 0;
  let speed = 1;
  let tiltX = TILT_X;
  let tiltZ = TILT_Z;
  const frame = (time: number, dt: number) => {
    speed += ((hover ? ORBIT_HOVER_SPEED : 1) - speed) * Math.min(1, dt * 4);
    angle += ((Math.PI * 2) / ORBIT_REVOLUTION_S) * speed * dt;
    // Widok lekko z góry: tył toru wznosi się za głowę, przód schodzi na pierś; oś lekko przechylona.
    tiltX += (TILT_X + pointerY * 0.07 - tiltX) * Math.min(1, dt * 3);
    tiltZ += (TILT_Z - pointerX * 0.05 - tiltZ) * Math.min(1, dt * 3);
    placeScene();
    orbit.rotation.set(tiltX, 0, tiltZ);
    spin.rotation.y = angle;

    for (const tile of tiles) {
      const a = tile.phase;
      const world = angle + a; // położenie na torze względem kamery: 0 – na wprost, π – za postacią
      tile.group.position.set(
        Math.sin(a) * rx,
        (tile.lift + Math.sin(time * 0.9 + tile.bob) * 4) * tileScale,
        Math.cos(a) * rz,
      );
      // Jak na karuzeli: plakietka odwraca się od osi, gdy schodzi na bok (bez pokazywania tyłu),
      // i lekko pochyla się przeciw nachyleniu toru, żeby napis był czytelny.
      tile.group.rotation.set(
        -tiltX * 0.6 + Math.sin(time * 0.7 + tile.bob) * 0.04,
        -angle + Math.sin(world) * 0.6,
        Math.sin(time * 0.5 + tile.bob) * 0.03,
      );
      // Głębia: z tyłu plakietki bledną (przód 1 → tył 0).
      const front = (Math.cos(world) + 1) / 2;
      tile.labelMaterial.opacity = 0.55 + 0.45 * front;
      tile.bodyMaterial.opacity = tile.bodyOpacity * (0.6 + 0.4 * front);
      tile.glowMaterial.opacity = tile.glowOpacity * front;
    }
    renderer.render(scene, camera);
  };

  layout();
  const ro = new ResizeObserver(() => {
    layout();
    frame(performance.now() / 1000, 0);
  });
  ro.observe(wrap);

  let onScreen = true;
  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
  });
  io.observe(wrap);

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let raf = 0;
  let last = performance.now();
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (!onScreen || document.hidden) return;
    frame(now / 1000, dt);
  };
  frame(performance.now() / 1000, 0);
  if (!reduceMotion) raf = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    window.removeEventListener("pointermove", onPointerMove);
    box.removeEventListener("pointerenter", onEnter);
    box.removeEventListener("pointerleave", onLeave);
    img.removeEventListener("load", refreshMask);
    disposables.forEach((d) => d.dispose());
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
  };
}

export function OrbitTiles3D() {
  const active = useTilesMode() === "3d";
  // Maska głębi z tego zdjęcia, które jest widoczne w danym wariancie tła (HeroImage w Hero.tsx).
  const variant = useBgVariant();
  const photo = variant === "1" ? "raster" : "lines";
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const imageWrap = wrap?.parentElement;
    const box = imageWrap?.querySelector<HTMLElement>(".i3-imageBox");
    const img = imageWrap?.querySelector<HTMLImageElement>(`.i3-photo[data-photo="${photo}"] img`);
    if (!active || !wrap || !box || !img) return;
    let stop: (() => void) | null = null;
    let cancelled = false;
    void startScene(wrap, box, img).then((s) => {
      if (cancelled) s();
      else stop = s;
    });
    return () => {
      cancelled = true;
      stop?.();
    };
  }, [active, photo]);

  if (!active) return null;
  return <div ref={wrapRef} className="i3-orbit3d" aria-hidden="true" />;
}
