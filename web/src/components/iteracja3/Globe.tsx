"use client";

import { useEffect, useRef } from "react";
import type { ShaderMaterial } from "three";
import { afterIntro } from "./afterIntro";
import { useColorKey, useGlobeTone, usePhotoMode } from "./bgVariant";
import { GLOBE_X_EVENT, globeCircle, globeSpaceX, ORBIT_CAMERA_DISTANCE, ORBIT_DESIGN_WIDTH, readGlobeX } from "./orbitData";

/*
 * Kula ziemska zamiast zdjęcia postaci (Zdjęcie: „Glob” w pasku prototypu): lądy z kropek (półton), Polska w kolorze
 * akcentu. Dwa warianty (Kula w pasku): ciemna – prawie czarna kula z jasnymi kropkami i poświatą akcentu przy
 * krawędzi; jasna – jasna kula z ciemnymi kropkami i cienkim obrysem. Kula obraca się powoli z zachodu na wschód; po wejściu Polska jest trochę na lewo od
 * środka i wędruje w prawo. Plakietki 3D (OrbitTiles3D) krążą wokół niej i chowają się za nią: obie sceny mają
 * tę samą perspektywę (ORBIT_CAMERA_DISTANCE) i ten sam okrąg w polu zdjęcia (globeCircle).
 */

type Three = typeof import("three");

const TAU = 2 * Math.PI;
const STEP = (1.25 * Math.PI) / 180; // odstęp kropek (rad): przy promieniu 180 px ok. 3,9 px
const DOT = 0.3; // promień kropki / odstęp
const POLAND_DOT = 1.25; // kropki Polski trochę większe
const SPIN_S = 150; // pełny obrót kuli (s)
const TILT = 0.42; // biegun północny ku widzowi: Europa w górnej, dobrze widocznej części kuli
const LEAN = -0.2; // oś lekko pochylona w prawo
const HOME_LON = 31; // południk (° E) na środku kuli po wejściu: Polska (ok. 19° E) trochę na lewo od środka
const ENTRY_S = 2.2;
const ENTRY_SWEEP = 1.1; // rad: kula wjeżdża obrócona wstecz i wyhamowuje do zwykłego biegu
const KEY = [-0.387, 0.704, 0.598] as const; // światło jak dla plakietek: z lewej, z góry, sprzed kuli
const FRAME_MS = 1000 / 60;
const MAX_STEP_S = 0.064;
const DPR_CAP = 2;

/** Kropki lądu: rzędy co STEP od bieguna do bieguna, w rzędzie co STEP po obwodzie (co drugi rząd przesunięty o pół). */
function landDots(THREE: Three, mask: Uint8Array, width: number, height: number, material: ShaderMaterial) {
  const dots: number[] = [];
  const rows = Math.round(Math.PI / STEP);
  for (let i = 0; i < rows; i++) {
    const lat = Math.PI / 2 - ((i + 0.5) * Math.PI) / rows;
    const count = Math.max(1, Math.round((TAU * Math.cos(lat)) / STEP));
    const row = Math.min(height - 1, Math.floor(((Math.PI / 2 - lat) / Math.PI) * height));
    for (let j = 0; j < count; j++) {
      const lon = -Math.PI + ((j + 0.5 + (i % 2) * 0.5) * TAU) / count;
      const col = Math.floor(((lon + Math.PI) / TAU) * width) % width;
      const kind = mask[row * width + col];
      if (kind) dots.push(lat, lon, kind);
    }
  }

  const n = dots.length / 3;
  const geometry = new THREE.CircleGeometry(1, 12);
  const kinds = new Float32Array(n);
  const mesh = new THREE.InstancedMesh(geometry, material, n);
  const matrix = new THREE.Matrix4();
  const normal = new THREE.Vector3();
  const facing = new THREE.Quaternion();
  const scale = new THREE.Vector3();
  const forward = new THREE.Vector3(0, 0, 1);
  for (let k = 0; k < n; k++) {
    const lat = dots[3 * k];
    const lon = dots[3 * k + 1];
    const poland = dots[3 * k + 2] === 2;
    // Długość 0° patrzy w kamerę (+z), wschód w prawo (+x), północ w górę (+y).
    normal.set(Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon));
    facing.setFromUnitVectors(forward, normal);
    scale.setScalar(STEP * DOT * (poland ? POLAND_DOT : 1));
    matrix.compose(normal.clone().multiplyScalar(1.002), facing, scale);
    mesh.setMatrixAt(k, matrix);
    kinds[k] = poland ? 1 : 0;
  }
  geometry.setAttribute("aKind", new THREE.InstancedBufferAttribute(kinds, 1));
  return mesh;
}

/** Trójka RGB 0–255 ze zmiennej CSS (np. --acc-rgb: „114 225 234”) jako kolor three.js. */
function rgbVar(THREE: Three, styles: CSSStyleDeclaration, name: string, fallback: string) {
  const parts = styles.getPropertyValue(name).trim().split(/[\s,]+/).map(Number);
  const color = new THREE.Color(fallback);
  if (parts.length === 3 && parts.every((v) => Number.isFinite(v))) {
    color.setRGB(parts[0] / 255, parts[1] / 255, parts[2] / 255, THREE.SRGBColorSpace);
  }
  return color;
}

async function startGlobe(wrap: HTMLElement, dark: boolean, signal: AbortSignal) {
  const styles = getComputedStyle(wrap);
  const fadeEasing = styles.getPropertyValue("--ease-out").trim() || "ease-out";
  const [THREE, { landMask, MASK_WIDTH, MASK_HEIGHT }] = await Promise.all([import("three"), import("./globeData")]);
  if (signal.aborted) return;

  let renderer: InstanceType<typeof THREE.WebGLRenderer>;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
  } catch {
    return;
  }
  const canvas = renderer.domElement;
  renderer.setClearColor(0, 0);
  wrap.appendChild(canvas);

  // Kolory z hero.css: tło strony, prawie czerń, akcent (Sky Blue albo Kobalt).
  const bg = new THREE.Color(styles.getPropertyValue("--bg").trim() || "#ffffff");
  const ink = new THREE.Color(styles.getPropertyValue("--ink").trim() || "#000000");
  const accent = rgbVar(THREE, styles, "--acc-rgb", "#72e1ea");
  const white = new THREE.Color(0xffffff);
  const black = new THREE.Color(0x000000);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera();

  // Bryła kuli. Jasna: jaśniejsza od tła od strony światła, lekko przygaszona po drugiej, z cienkim obrysem.
  // Ciemna: prawie czerń, od światła odrobinę jaśniejsza, przy krawędzi delikatna poświata w kolorze akcentu.
  const body = new THREE.Mesh(
    new THREE.SphereGeometry(1, 96, 64),
    new THREE.ShaderMaterial({
      uniforms: {
        lit: { value: dark ? ink.clone().lerp(white, 0.09) : bg.clone().lerp(white, 0.65) },
        shade: { value: dark ? ink.clone().lerp(black, 0.4) : bg.clone().lerp(ink, 0.05) },
        rim: { value: bg.clone().lerp(ink, 0.28) },
        outline: { value: dark ? 0 : 1 },
        glow: { value: accent },
        glowStrength: { value: dark ? 0.55 : 0 },
        key: { value: new THREE.Vector3(...KEY).normalize() },
      },
      vertexShader: `
        varying vec3 vNormal, vView;
        void main() {
          vec4 view = modelViewMatrix * vec4(position, 1.);
          vView = -view.xyz;
          vNormal = normalMatrix * normal;
          gl_Position = projectionMatrix * view;
        }`,
      fragmentShader: `
        uniform vec3 lit, shade, rim, glow, key;
        uniform float outline, glowStrength;
        varying vec3 vNormal, vView;
        void main() {
          vec3 n = normalize(vNormal);
          float facing = max(dot(n, normalize(vView)), 0.);
          vec3 color = mix(shade, lit, smoothstep(-.4, .9, dot(n, key)));
          // Poświata przy krawędzi (Fresnel), mocniejsza od strony światła.
          color += glow * glowStrength * pow(1. - facing, 6.) * (.4 + .6 * max(dot(n, key), 0.));
          // Obrys ok. 1 px: odległość od krawędzi kuli w pikselach z pochodnej.
          float edge = facing / max(fwidth(facing), 1e-4);
          gl_FragColor = vec4(mix(color, rim, outline * (1. - smoothstep(.4, 1.4, edge))), 1.);
          #include <colorspace_fragment>
        }`,
    }),
  );
  scene.add(body);

  // Kropki: na jasnej kuli prawie czerń, na ciemnej kolor tła strony (Polska – akcent); ku krawędzi kuli bledną,
  // tylna półkula schowana.
  const dotMaterial = new THREE.ShaderMaterial({
    uniforms: { ink: { value: dark ? bg : ink }, accent: { value: accent }, strength: { value: dark ? 0.78 : 0.82 } },
    transparent: true,
    depthWrite: false,
    vertexShader: `
      attribute float aKind;
      varying float vFacing, vKind;
      void main() {
        mat4 m = modelMatrix * instanceMatrix;
        vec3 center = (m * vec4(0., 0., 0., 1.)).xyz;
        vFacing = dot(normalize(center), normalize(cameraPosition - center));
        vKind = aKind;
        gl_Position = projectionMatrix * viewMatrix * m * vec4(position, 1.);
      }`,
    fragmentShader: `
      uniform vec3 ink, accent;
      uniform float strength;
      varying float vFacing, vKind;
      void main() {
        if (vFacing <= 0.) discard;
        float alpha = mix(strength, 1., vKind) * smoothstep(0., .45, vFacing);
        gl_FragColor = vec4(mix(ink, accent, vKind), alpha);
        #include <colorspace_fragment>
      }`,
  });
  const dots = landDots(THREE, landMask(), MASK_WIDTH, MASK_HEIGHT, dotMaterial);

  // Oś: pochylenie w prawo (LEAN) ⊃ biegun ku widzowi (TILT) ⊃ obrót dobowy (spin).
  const lean = new THREE.Group();
  const tilt = new THREE.Group();
  const spin = new THREE.Group();
  lean.rotation.z = LEAN;
  tilt.rotation.x = TILT;
  spin.add(dots);
  tilt.add(spin);
  lean.add(tilt);
  scene.add(lean);

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const mobile = matchMedia("(max-width: 860px)");
  let still = reduced.matches;
  const speed = TAU / SPIN_S;
  // Kąt startowy cofnięty o zwykły bieg w czasie wejścia: kula kończy wyhamowanie dokładnie na HOME_LON.
  const home = (-HOME_LON * Math.PI) / 180;
  let angle = home - ENTRY_S * speed;
  let entryStart = Infinity;
  let fade: Animation | undefined;
  let onScreen = false;
  let dirty = true;
  let raf = 0;
  let lastFrame = 0;
  let nextFrame = 0;
  let size = 0;

  function draw(now: number, dt: number) {
    if (now >= entryStart) angle = (angle + dt * speed) % TAU;
    const entry = still ? 1 : Math.min(1, Math.max(0, (now - entryStart) / (ENTRY_S * 1000)));
    spin.rotation.y = (still ? home : angle) - ENTRY_SWEEP * (1 - entry) ** 3;
    renderer.render(scene, camera);
  }

  function tick(now: number) {
    raf = 0;
    if (now >= nextFrame - 0.5 || dirty) {
      const dt = lastFrame && !still ? Math.min(MAX_STEP_S, (now - lastFrame) / 1000) : 0;
      draw(now, dt);
      lastFrame = now;
      nextFrame = !nextFrame || now - nextFrame >= FRAME_MS ? now + FRAME_MS : nextFrame + FRAME_MS;
      dirty = false;
    }
    schedule();
  }

  function schedule() {
    if (signal.aborted || !onScreen || document.hidden || !size) {
      cancelAnimationFrame(raf);
      raf = lastFrame = nextFrame = 0;
    } else if (!raf && (!still || dirty)) {
      raf = requestAnimationFrame(tick);
    }
  }

  /** Płótno obejmuje sam obrys kuli; kamera nad jej środkiem, płaszczyzna z = 0 1:1 z pikselami CSS (jak OrbitTiles3D). */
  function layout() {
    const w = wrap.clientWidth;
    const h = wrap.clientHeight;
    if (!w || !h) return;
    // W poziomie pośrodku wolnego miejsca obok tytułu – z plakietkami położenie ustala OrbitTiles3D (może odsunąć kulę,
    // żeby tor nie wchodził na tytuł).
    const box = wrap.parentElement;
    const { x, y, r } = globeCircle(w, h, mobile.matches, box ? (readGlobeX(box) ?? globeSpaceX(box)) : undefined);
    const distance = (ORBIT_CAMERA_DISTANCE * w) / ORBIT_DESIGN_WIDTH;
    // W perspektywie obrys kuli jest trochę większy od jej promienia.
    const half = Math.ceil((r * distance) / Math.sqrt(distance * distance - r * r)) + 2;
    canvas.style.left = `${x - half}px`;
    canvas.style.top = `${y - half}px`;
    const dpr = Math.min(DPR_CAP, Math.max(1.5, window.devicePixelRatio || 1));
    if (renderer.getPixelRatio() !== dpr) renderer.setPixelRatio(dpr);
    if (size !== 2 * half) {
      size = 2 * half;
      renderer.setSize(size, size);
    }
    body.scale.setScalar(r);
    lean.scale.setScalar(r);
    const near = distance * 0.25;
    const k = near / distance;
    camera.position.set(0, 0, distance);
    camera.updateMatrixWorld();
    camera.projectionMatrix.makePerspective(-half * k, half * k, half * k, -half * k, near, distance * 4);
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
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
  window.addEventListener("resize", layout, events);
  wrap.parentElement?.addEventListener(GLOBE_X_EVENT, layout, events);
  const ro = new ResizeObserver(layout);
  ro.observe(wrap);
  const title = wrap.closest("section")?.querySelector("h1");
  if (title) ro.observe(title); // szerokość tytułu przesuwa środek wolnego miejsca
  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    schedule();
  });
  io.observe(wrap);
  layout();
  // Wejście: płótno się rozjaśnia, a kula wyhamowuje z rozpędu (bez ograniczonego ruchu).
  if (!still) {
    entryStart = performance.now();
    fade = canvas.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, easing: fadeEasing });
  }

  signal.addEventListener("abort", () => {
    cancelAnimationFrame(raf);
    fade?.cancel();
    ro.disconnect();
    io.disconnect();
    dots.geometry.dispose();
    dots.dispose();
    dotMaterial.dispose();
    body.geometry.dispose();
    body.material.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  }, { once: true });
}

export function Globe() {
  const active = usePhotoMode() === "globe";
  const dark = useGlobeTone() === "dark";
  const colors = useColorKey(); // zmiana akcentu – kula rysuje się od nowa w nowych kolorach
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!active || !wrap) return;
    const controller = new AbortController();
    const cancelGate = afterIntro(wrap, () => { void startGlobe(wrap, dark, controller.signal); });
    return () => {
      cancelGate();
      controller.abort();
    };
  }, [active, dark, colors]);

  if (!active) return null;
  return <div ref={wrapRef} className="i3-globe" aria-hidden="true" />;
}
