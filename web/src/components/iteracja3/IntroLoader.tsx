"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { IntroVariants } from "./IntroVariants";
import { endIntro, INTRO_SEEN_KEY, introModeOf, introSlow, playHero, shouldSkipIntro, startSlowMotion } from "./introShared";
import { LOGO_HEIGHT, LOGO_TOP, LOGO_WIDTH, LogoShapes } from "./Logo";

/**
 * Ekran ładowania (inspiracja: voltlites.com): mozaika kostek różnej wielkości, która w rytmie postępu wypełnia się
 * na błękitno – zapalona powierzchnia = procent ładowania, więc przy 100% cały ekran jest błękitny poza dwiema
 * środkowymi kostkami. Te dwie mają kolor tła i pokazują kontur „K3Flow” (później: logo), który od dołu wypełnia się
 * falującą czernią. Po wypełnieniu nazwa przelatuje na swoje miejsce w nagłówku, mozaika rozsypuje się w porządku
 * macierzy Bayera (jak raster w tle hero), a hero dostaje data-intro="play" i odpala swoje wejście (intro.css).
 *
 * Postęp: czas (co najmniej MIN_MS, żeby animacja zdążyła się rozegrać) ograniczony przez faktyczne ładowanie:
 * fonty i widoczne zdjęcie hero. Do czasu ich wczytania postęp zatrzymuje się na 92%.
 * Tylko pierwsze wejście w sesji; klik, klawisz, kółko albo dotyk kończą ładowanie od razu.
 * Powrót w tej samej sesji i „ogranicz ruch” – bez ekranu ładowania (skrypt w Hero.tsx + intro.css).
 * To wariant „Mozaika” paska Intro (data-intro-mode="mosaic"); pozostałe warianty – IntroVariants.tsx.
 */

const MIN_MS = 1200;
const MAX_MS = 4000; // bezpiecznik: po takim czasie kończymy bez względu na zasoby
const TICK_MS = 60; // kostki zapalają się skokowo, co tyle ms
const FILLED_HOLD_MS = 250; // chwila na wypełnionym logo przed przelotem
const MOVE_MS = 700; // przelot logo na miejsce w nagłówku
const SEEN_KEY = INTRO_SEEN_KEY;
/** Logo w etykiecie (viewBox 200 × 100): szerokość 160 j., wyśrodkowane; fala wypełnia je od y ≈ 72 do 16. */
const LD_LOGO_SCALE = 160 / LOGO_WIDTH;
const LD_LOGO_TRANSFORM = `translate(${(200 - LOGO_WIDTH * LD_LOGO_SCALE) / 2} ${
  50 - (LOGO_HEIGHT / 2 + LOGO_TOP) * LD_LOGO_SCALE
}) scale(${LD_LOGO_SCALE})`;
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
  // Nagłówek ma dwa układy (klasyczny i centralny) – celem jest logo z tego, który jest widoczny.
  const logo = Array.from(root.querySelectorAll<HTMLElement>(".i3-logo")).find((el) => el.getClientRects().length > 0);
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
  svg.style.transition = `transform ${MOVE_MS}ms var(--ease-in-out), opacity 0.35s ease`;
  svg.style.transform = `translate(${tx - fx}px, ${ty - fy}px) scale(${scale})`;
}

/** Ekran ładowania; po zniknięciu woła onFinish. */
function LoaderRun({ onFinish }: { onFinish: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const cellsRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const waveRef = useRef<SVGPathElement>(null);
  const fillSvgRef = useRef<SVGSVGElement>(null);
  const fillTextRef = useRef<SVGGElement>(null);
  const [phase, setPhase] = useState<Phase>("load");

  useEffect(() => {
    const el = ref.current;
    const cellsEl = cellsRef.current;
    const labelEl = labelRef.current;
    const root = el?.closest<HTMLElement>(".i3-root");
    if (!el || !cellsEl || !labelEl || !root) return;

    // Inny wariant intro albo bez ekranu ładowania (powrót w sesji, „ogranicz ruch”) – nic tu nie robimy.
    if (introModeOf(root) !== "mosaic" || shouldSkipIntro(root)) return;
    startSlowMotion(root);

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

    // Zasoby, na które czekamy.
    let fontsOk = !document.fonts;
    let imgOk = false;
    document.fonts?.ready.then(() => (fontsOk = true));
    // Tylko widoczne zdjęcie (ukryty wariant nie blokuje wejścia).
    const pending = new Set(
      Array.from(root.querySelectorAll<HTMLImageElement>(".i3-image")).filter(
        (img) => img.getClientRects().length > 0 && !img.complete,
      ),
    );
    imgOk = pending.size === 0;
    for (const img of pending) {
      const ok = () => {
        pending.delete(img);
        if (pending.size === 0) imgOk = true;
      };
      img.addEventListener("load", ok, { once: true });
      img.addEventListener("error", ok, { once: true });
    }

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
    // Użytkownik nie czeka na animację: klik, klawisz, kółko albo dotyk kończą ładowanie od razu.
    let skip = false;
    const onSkip = () => (skip = true);
    const skipEvents = ["pointerdown", "keydown", "wheel", "touchstart"] as const;
    for (const type of skipEvents) window.addEventListener(type, onSkip, { passive: true });

    // Gotowa nazwa leci do nagłówka, mozaika się rozsypuje, hero wchodzi.
    const move = () => {
      try {
        sessionStorage.setItem(SEEN_KEY, "1");
      } catch {}
      const svg = fillSvgRef.current;
      const letters = fillTextRef.current;
      if (svg && letters) flyToHeaderLogo(svg, letters, root);
      setPhase("move");
      root.dataset.intro = "play";
      html.style.overflow = prevOverflow;
      const moveMs = MOVE_MS * introSlow(); // przelot to przejście CSS – zwalnia je startSlowMotion
      timers.push(
        // Nazwa doleciała: napis w nagłówku pojawia się w jej miejsce.
        window.setTimeout(() => {
          delete root.dataset.logo;
          setPhase("exit");
        }, moveMs),
        window.setTimeout(() => {
          endIntro(root);
          onFinish();
        }, moveMs + 300),
      );
    };

    const frame = (now: number) => {
      const elapsed = (now - t0) / introSlow();
      const ready = fontsOk && imgOk;
      const timeP = easeInOut(Math.min(1, elapsed / MIN_MS));
      const pct = skip || elapsed >= MAX_MS ? 100 : Math.floor(Math.min(timeP * 100, ready ? 100 : 92));
      const p = pct / 100;

      if (waveRef.current) {
        // Poziom „cieczy”: spod liter (y ≈ 72) ponad ich górę (y ≈ 16); fala przesuwa się w poziomie.
        const y = 72 - p * 56;
        const x = -((elapsed * 0.06) % 100);
        waveRef.current.setAttribute("transform", `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
      }
      if (now - lastTick >= TICK_MS * introSlow() || pct >= 100) {
        lastTick = now;
        fillTo(p);
      }

      if (pct >= 100 && !finished) {
        // Nazwa wypełniona: chwila na pełnej nazwie, potem przelot do nagłówka.
        finished = true;
        setPhase("done");
        timers.push(window.setTimeout(move, skip ? 0 : FILLED_HOLD_MS * introSlow()));
      }
      if (!finished) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      timers.forEach((t) => window.clearTimeout(t));
      for (const type of skipEvents) window.removeEventListener(type, onSkip);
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
          <g className="i3-ldFillOutline" transform={LD_LOGO_TRANSFORM}>
            <LogoShapes />
          </g>
          {/* Fala w układzie etykiety, logo przeskalowane wewnątrz – inaczej clipPath skalowałby się razem z nim. */}
          <g ref={fillTextRef} className="i3-ldFillSolid" clipPath="url(#i3-ldWaveClip)">
            <g transform={LD_LOGO_TRANSFORM}>
              <LogoShapes />
            </g>
          </g>
        </svg>
      </div>
    </div>
  );
}

/**
 * Bez ekranu ładowania (powrót w tej samej sesji, „ogranicz ruch”): od razu wejście hero, w każdym wariancie.
 * Dwie klatki: stan „wait” musi zostać raz wyliczony, inaczej przejścia wejścia się nie odpalą. onFinish dopiero
 * razem z „play” – wcześniejsze odmontowanie anulowałoby tę klatkę w sprzątaniu.
 */
function SkipRun({ onFinish }: { onFinish: () => void }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const root = ref.current?.closest<HTMLElement>(".i3-root");
    if (!root || !shouldSkipIntro(root)) return;
    let raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(() => {
        playHero(root);
        endIntro(root);
        onFinish();
      });
    });
    return () => cancelAnimationFrame(raf);
  }, [onFinish]);
  return <span ref={ref} hidden />;
}

/**
 * Ekran ładowania przy wejściu na stronę; po zakończeniu znika z DOM. W HTML z serwera są wszystkie warianty
 * (CSS pokazuje tylko wybrany w data-intro-mode, więc od pierwszego malowania widać właściwy), a działa ten jeden.
 */
export function IntroLoader() {
  const [active, setActive] = useState(true);
  const finish = useCallback(() => setActive(false), []);
  if (!active) return null;
  return (
    <>
      <SkipRun onFinish={finish} />
      <LoaderRun onFinish={finish} />
      <IntroVariants onFinish={finish} />
    </>
  );
}
