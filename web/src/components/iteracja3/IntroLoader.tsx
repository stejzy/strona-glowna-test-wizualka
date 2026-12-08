"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Ekran ładowania (inspiracja: voltlites.com): mozaika kostek różnej wielkości, która w rytmie postępu wypełnia się
 * na błękitno – zapalona powierzchnia = procent ładowania, więc przy 100% cały ekran jest błękitny poza dwiema
 * środkowymi kostkami. Te dwie mają kolor tła i pokazują kontur „K3Flow” (później: logo), który od dołu wypełnia się
 * falującą czernią. Po wypełnieniu nazwa przelatuje na swoje miejsce w nagłówku, mozaika rozsypuje się w porządku
 * macierzy Bayera (jak raster w tle hero), a hero dostaje data-intro="play" i odpala swoje wejście (intro.css).
 *
 * Postęp: czas (co najmniej MIN_MS, żeby animacja zdążyła się rozegrać) ograniczony przez faktyczne ładowanie:
 * fonty, zdjęcie hero i zdarzenie load. Do czasu ich wczytania licznik zatrzymuje się na 92%.
 */

const MIN_MS = 2800;
const MAX_MS = 9000; // bezpiecznik: po takim czasie kończymy bez względu na zasoby
const TICK_MS = 60; // kostki zapalają się skokowo, co tyle ms
const FILLED_HOLD_MS = 700; // chwila na wypełnionym logo przed przelotem
const MOVE_MS = 1000; // przelot logo na miejsce w nagłówku
const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
/** Mozaika: szansa na kostkę 2×2 i na podział pola na cztery małe kostki (reszta to kostki 1×1). */
const BIG_CHANCE = 0.22;
const SMALL_CHANCE = 0.3;
/**
 * Stałe ziarno mozaiki: układ kostek, kolejność zapalania i rozsypania wyglądają losowo, ale przy danym rozmiarze
 * okna są za każdym razem takie same. Inna liczba = inny (też stały) wzór.
 */
const MOSAIC_SEED = 17;

type Phase = "load" | "done" | "move" | "exit";
type Tile = { x: number; y: number; s: number; d: number };

/**
 * Rozmiar pola siatki (kostka 1×1): ok. 1/24 szerokości ekranu, nie mniej niż 48 px. Zawsze parzysty, żeby małe
 * kostki (½ pola) też miały całe piksele.
 */
function tileSize(w: number) {
  return 2 * Math.round(Math.max(48, w / 24) / 2);
}

/** Prosty generator liczb pseudolosowych z ziarnem (mulberry32): zwraca funkcję dającą liczby z [0, 1). */
function seededRandom(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Mozaika liczona od środka ekranu: parzysta liczba kolumn (środek ekranu wypada na granicy pól) i nieparzysta
 * wierszy, kostki na brzegach wystają poza ekran. Dwa środkowe pola zajmuje etykieta z nazwą. Pola wypełniamy
 * po kolei: kostka 2×2 (gdy cztery pola są wolne), cztery kostki ½×½ albo zwykła 1×1.
 */
function buildMosaic(w: number, h: number, random: () => number) {
  const size = tileSize(w);
  const even = (n: number) => (n % 2 ? n + 1 : n);
  const odd = (n: number) => (n % 2 ? n : n + 1);
  const cols = even(Math.ceil(w / size) + 2);
  const rows = odd(Math.ceil(h / size) + 1);
  const cr = (rows - 1) / 2;
  // Początek siatki na całym pikselu: wszystkie kostki i etykieta (liczona z tej samej siatki) trafiają
  // w te same piksele, bez półpikselowych przesunięć między nimi.
  const x0 = Math.round(w / 2 - (cols / 2) * size);
  const y0 = Math.round(h / 2 - (cr + 0.5) * size);

  const used = new Uint8Array(cols * rows);
  used[cr * cols + cols / 2 - 1] = used[cr * cols + cols / 2] = 1; // etykieta
  const free = (c: number, r: number) => c < cols && r < rows && !used[r * cols + c];
  // Kolejność znikania: próg Bayera 4×4 według pola + odrobina losowości.
  const delay = (c: number, r: number) => Math.round((BAYER4[(r % 4) * 4 + (c % 4)] / 16) * 520 + random() * 90);

  const tiles: Tile[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!free(c, r)) continue;
      const x = x0 + c * size;
      const y = y0 + r * size;
      const roll = random();
      if (roll < BIG_CHANCE && free(c + 1, r) && free(c, r + 1) && free(c + 1, r + 1)) {
        used[r * cols + c + 1] = used[(r + 1) * cols + c] = used[(r + 1) * cols + c + 1] = 1;
        tiles.push({ x, y, s: size * 2, d: delay(c, r) });
      } else if (roll < BIG_CHANCE + SMALL_CHANCE) {
        const half = size / 2;
        for (let k = 0; k < 4; k++) {
          tiles.push({
            x: x + (k % 2) * half,
            y: y + Math.floor(k / 2) * half,
            s: half,
            d: delay(c * 2 + (k % 2), r * 2 + (k >> 1)),
          });
        }
      } else {
        tiles.push({ x, y, s: size, d: delay(c, r) });
      }
      used[r * cols + c] = 1;
    }
  }
  // Etykieta: dwa środkowe pola środkowego wiersza.
  const label = { x: x0 + (cols / 2 - 1) * size, y: y0 + cr * size };
  return { size, tiles, label };
}

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** Fala wypełniająca nazwę: okresy po 100 j. (pętla w poziomie), od y = 0 w dół do 200. */
const WAVE_PATH = "M0 4 Q25 0 50 4 T100 4 T150 4 T200 4 T250 4 T300 4 T350 4 T400 4 V200 H0 Z";

/**
 * Przelot gotowej nazwy na miejsce napisu w nagłówku (FLIP). Środek i szerokość liter wyrównujemy do tekstu logo;
 * nagłówek jest jeszcze wysunięty w górę (data-intro="wait"), więc doliczamy jego przesunięcie.
 */
function flyToHeaderLogo(svg: SVGSVGElement, letters: SVGGraphicsElement, root: HTMLElement) {
  const logo = root.querySelector<HTMLElement>(".i3-logo");
  const header = root.querySelector<HTMLElement>(".i3-header");
  if (!logo || !header) return;
  const range = document.createRange();
  range.selectNodeContents(logo);
  const target = range.getBoundingClientRect();
  const shiftY = new DOMMatrix(getComputedStyle(header).transform).m42;
  const from = letters.getBoundingClientRect();
  const box = svg.getBoundingClientRect();
  const fx = from.left + from.width / 2;
  const fy = from.top + from.height / 2;
  const tx = target.left + target.width / 2;
  const ty = target.top - shiftY + target.height / 2;
  const scale = target.width / from.width;
  svg.style.transformOrigin = `${fx - box.left}px ${fy - box.top}px`;
  svg.style.transition = `transform ${MOVE_MS}ms cubic-bezier(0.65, 0, 0.25, 1), opacity 0.35s ease`;
  svg.style.transform = `translate(${tx - fx}px, ${ty - fy}px) scale(${scale})`;
}

/** Ekran ładowania; po zniknięciu woła onFinish. */
function LoaderRun({ onFinish }: { onFinish: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const cellsRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const waveRef = useRef<SVGPathElement>(null);
  const fillSvgRef = useRef<SVGSVGElement>(null);
  const fillTextRef = useRef<SVGTextElement>(null);
  const [phase, setPhase] = useState<Phase>("load");

  useEffect(() => {
    const el = ref.current;
    const cellsEl = cellsRef.current;
    const labelEl = labelRef.current;
    const root = el?.closest<HTMLElement>(".i3-root");
    if (!el || !cellsEl || !labelEl || !root) return;

    // Mozaika zależy od rozmiaru okna, więc kostki tworzymy dopiero tutaj, bezpośrednio w DOM.
    const random = seededRandom(MOSAIC_SEED);
    const mosaic = buildMosaic(window.innerWidth, window.innerHeight, random);
    el.style.setProperty("--tile", `${mosaic.size}px`);
    // Etykieta dokładnie na polach siatki (zamiast centrowania przez 50% / -50%, które daje inne zaokrąglenie).
    labelEl.style.left = `${mosaic.label.x}px`;
    labelEl.style.top = `${mosaic.label.y}px`;
    labelEl.style.transform = "none";
    const fills: HTMLElement[] = [];
    const areas: number[] = [];
    for (const t of mosaic.tiles) {
      const cell = document.createElement("span");
      cell.className = "i3-lc";
      cell.style.left = `${t.x}px`;
      cell.style.top = `${t.y}px`;
      cell.style.width = cell.style.height = `${t.s}px`;
      cell.style.setProperty("--d", `${t.d}ms`);
      const fill = document.createElement("span");
      fill.className = "i3-lcFill";
      cell.appendChild(fill);
      cellsEl.appendChild(cell);
      fills.push(fill);
      areas.push(t.s * t.s);
    }
    const totalArea = areas.reduce((a, b) => a + b, 0);
    // Kolejność zapalania kostek: losowa, ale z tego samego ziarna (stała przy danym rozmiarze okna).
    const order = fills.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }

    root.dataset.intro = "wait";
    // Napis w nagłówku czeka ukryty, aż doleci do niego nazwa z ekranu ładowania.
    root.dataset.logo = "hidden";
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = "hidden";

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const minMs = reduceMotion ? 500 : MIN_MS;

    // Zasoby, na które czekamy.
    let fontsOk = !document.fonts;
    let imgOk = false;
    let loadOk = document.readyState === "complete";
    document.fonts?.ready.then(() => (fontsOk = true));
    // Zdjęcia wszystkich wariantów tła (widać jedno, ale przełącznik może od razu pokazać drugie).
    const pending = new Set(Array.from(root.querySelectorAll<HTMLImageElement>(".i3-image")).filter((img) => !img.complete));
    imgOk = pending.size === 0;
    for (const img of pending) {
      const ok = () => {
        pending.delete(img);
        if (pending.size === 0) imgOk = true;
      };
      img.addEventListener("load", ok, { once: true });
      img.addEventListener("error", ok, { once: true });
    }
    const onLoad = () => (loadOk = true);
    window.addEventListener("load", onLoad, { once: true });

    // Kostki: zapalona powierzchnia = postęp (przy 100% wszystkie). Doganiamy cel o połowę różnicy na krok,
    // żeby gęstość nadążała za postępem także przy rzadszych klatkach.
    let lit = 0;
    let litArea = 0;
    const fillTo = (p: number) => {
      if (p >= 1) {
        while (lit < order.length) fills[order[lit++]].style.opacity = "1";
        return;
      }
      const target = totalArea * p;
      const goal = litArea + (target - litArea) * 0.5;
      while (lit < order.length && litArea < goal) {
        const i = order[lit++];
        fills[i].style.opacity = "1";
        litArea += areas[i];
      }
    };

    const t0 = performance.now();
    let lastTick = 0;
    let raf = 0;
    let finished = false;
    const timers: number[] = [];

    // Gotowa nazwa leci do nagłówka, mozaika się rozsypuje, hero wchodzi.
    const move = () => {
      const svg = fillSvgRef.current;
      const letters = fillTextRef.current;
      if (svg && letters) flyToHeaderLogo(svg, letters, root);
      setPhase("move");
      root.dataset.intro = "play";
      html.style.overflow = prevOverflow;
      const moveMs = reduceMotion ? 0 : MOVE_MS;
      timers.push(
        // Nazwa doleciała: napis w nagłówku pojawia się w jej miejsce.
        window.setTimeout(() => {
          delete root.dataset.logo;
          setPhase("exit");
        }, moveMs),
        window.setTimeout(onFinish, moveMs + 400),
      );
    };

    const frame = (now: number) => {
      const elapsed = now - t0;
      const ready = fontsOk && imgOk && loadOk;
      const timeP = easeInOut(Math.min(1, elapsed / minMs));
      const pct = elapsed >= MAX_MS ? 100 : Math.floor(Math.min(timeP * 100, ready ? 100 : 92));
      const p = pct / 100;

      if (countRef.current) countRef.current.textContent = `${pct}%`;
      if (waveRef.current) {
        // Poziom „cieczy”: spod liter (y ≈ 72) ponad ich górę (y ≈ 16); fala przesuwa się w poziomie.
        const y = 72 - p * 56;
        const x = -((elapsed * 0.06) % 100);
        waveRef.current.setAttribute("transform", `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
      }
      if (now - lastTick >= TICK_MS || pct >= 100) {
        lastTick = now;
        fillTo(p);
      }

      if (pct >= 100 && !finished) {
        // Nazwa wypełniona: chwila na pełnej nazwie, potem przelot do nagłówka.
        finished = true;
        setPhase("done");
        timers.push(window.setTimeout(move, reduceMotion ? 300 : FILLED_HOLD_MS));
      }
      if (!finished) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      timers.forEach((t) => window.clearTimeout(t));
      window.removeEventListener("load", onLoad);
      html.style.overflow = prevOverflow;
      cellsEl.replaceChildren();
      delete root.dataset.logo;
    };
  }, [onFinish]);

  return (
    <div ref={ref} className="i3-loader" data-phase={phase} aria-hidden="true">
      <div ref={cellsRef} />
      <div ref={labelRef} className="i3-loaderLabel">
        <svg ref={fillSvgRef} className="i3-ldFill" viewBox="0 0 200 100">
          <defs>
            <clipPath id="i3-ldWaveClip">
              <path ref={waveRef} d={WAVE_PATH} transform="translate(0 76)" />
            </clipPath>
          </defs>
          <text x="100" y="66" textAnchor="middle" className="i3-ldFillOutline">
            K3Flow
          </text>
          <text
            ref={fillTextRef}
            x="100"
            y="66"
            textAnchor="middle"
            className="i3-ldFillSolid"
            clipPath="url(#i3-ldWaveClip)"
          >
            K3Flow
          </text>
        </svg>
        <span ref={countRef} className="i3-ldFillCount">
          0%
        </span>
      </div>
    </div>
  );
}

/** Ekran ładowania przy wejściu na stronę; po zakończeniu znika z DOM. */
export function IntroLoader() {
  const [active, setActive] = useState(true);
  const finish = useCallback(() => setActive(false), []);
  return active ? <LoaderRun onFinish={finish} /> : null;
}
