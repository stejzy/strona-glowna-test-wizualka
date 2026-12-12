"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { INTRO_STORAGE_KEY } from "./introScript";

/*
 * Ekran ładowania iteracji 4 – pięć wariantów do porównania (2026-12-12). Pasek na dole strony przełącza wariant
 * (zapamiętany w localStorage i w ?intro=N) i odtwarza go od nowa.
 *
 * Jak to działa: warstwy wszystkich wariantów są w HTML z serwera; skrypt przed malowaniem (introScript.ts) wpisuje
 * wybrany numer w data-i4-variant, a CSS (intro.css) pokazuje tylko tę warstwę, póki data-i4-intro ≠ "done".
 * Stany .i4-root[data-i4-intro]: "wait" – ekran ładowania, hero ukryte; "play" – hero wchodzi (nagłówek, podtytuł,
 * linie hasła, przycisk, wstęga od lewej), warstwa ładowania właśnie znika; "done" – koniec, warstwa schowana.
 *
 * Postęp jest prawdziwy: czas (co najmniej minMs danego wariantu) ograniczony przez ładowanie fontów, strony
 * (window load) i pierwszą klatkę wstęgi (canvas WebGL). Do ich wczytania postęp staje na 90%; po MAX_MS kończymy
 * bez względu na zasoby.
 *
 * 1 Znak      – biała strona, znak na środku w pierścieniu postępu; po 100% znak przelatuje na swoje miejsce w nagłówku.
 * 2 Kurtyna   – niebieski ekran z białym logo i paskiem postępu; odjeżdża w górę z zaokrągloną dolną krawędzią.
 * 3 Przesłona – znak obraca się co 120° (trzy ramiona); po 100% z jego środka rośnie niebieskie koło i otwiera się
 *               na stronę jak przesłona aparatu.
 * 4 Licznik   – ciemne pasy, logo w miejscu nagłówka i duży licznik 0–100 %; pasy odjeżdżają w górę jeden po drugim.
 * 5 Bez ekranu – strona od razu, tylko płynne wejście treści i wstęgi (najszybszy wariant).
 */

export const INTRO_VARIANTS = [
  { id: "1", name: "Znak" },
  { id: "2", name: "Kurtyna" },
  { id: "3", name: "Przesłona" },
  { id: "4", name: "Licznik" },
  { id: "5", name: "Bez ekranu" },
] as const;
type VariantId = (typeof INTRO_VARIANTS)[number]["id"];
const isVariant = (v: string | null | undefined): v is VariantId => !!v && /^[1-5]$/.test(v);

const MAX_MS = 5000;
/** Całe wejście hero (najdłuższe opóźnienie + czas animacji, intro.css); dopiero potem „done”. */
const HERO_ENTRANCE_MS = 2300;
const EASE_IN_OUT = "cubic-bezier(0.76, 0, 0.24, 1)";

/** Znak K3Flow (ten sam kształt co w nagłówku i w /iteracja4/logo-znak.svg), w kolorze tekstu. */
function Mark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 99.6" fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M9.17 86.6A46.63 46.63 0 0 1 90.83 86.6L68.31 99.6L54.83 76.25A5.58 5.58 0 0 0 45.17 76.25L31.69 99.6ZM40.83 0A46.63 46.63 0 0 1 0 70.71L0 44.72L26.96 44.72A5.58 5.58 0 0 0 31.79 36.35L18.31 13ZM100 70.71A46.63 46.63 0 0 1 59.17 0L81.69 13L68.21 36.35A5.58 5.58 0 0 0 73.04 44.72L100 44.72Z" />
    </svg>
  );
}

/** Napis K3Flow (Geist Bold, jak w nagłówku). */
function Wordmark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="94 6 340 76" fill="currentColor" aria-hidden="true" focusable="false">
      <text
        x="89.75"
        y="80"
        fontSize="100"
        fontWeight="700"
        style={{ fontFamily: "var(--font-geist), sans-serif", letterSpacing: "-0.045em" }}
      >
        K3Flow
      </text>
    </svg>
  );
}

/* ─────────────────────────── wspólne ─────────────────────────── */

type Ctx = { root: HTMLElement; layer: HTMLElement | null; signal: AbortSignal; anims: Animation[] };

const sleep = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve) => {
    const t = window.setTimeout(resolve, ms);
    signal.addEventListener("abort", () => window.clearTimeout(t), { once: true });
  });

/** Animacja Web Animations, zapamiętana w ctx (przerwanie przebiegu je anuluje); kończy się w stanie końcowym. */
function animate(ctx: Ctx, el: Element | null | undefined, keyframes: Keyframe[], options: KeyframeAnimationOptions) {
  if (!el) return Promise.resolve();
  const a = el.animate(keyframes, { fill: "forwards", ...options });
  ctx.anims.push(a);
  return a.finished.then(
    () => undefined,
    () => undefined,
  );
}

/** Fonty, load strony i pierwsza klatka wstęgi (canvas w .i4-ribbon). */
function assetsReady(root: HTMLElement) {
  const fonts = document.fonts?.ready ?? Promise.resolve();
  const load =
    document.readyState === "complete"
      ? Promise.resolve()
      : new Promise<void>((resolve) => window.addEventListener("load", () => resolve(), { once: true }));
  const ribbon = new Promise<void>((resolve) => {
    const start = performance.now();
    const check = () => root.querySelector(".i4-ribbon canvas") || performance.now() - start > MAX_MS
      ? resolve() : requestAnimationFrame(check);
    check();
  });
  return Promise.all([fonts, load, ribbon]);
}

/**
 * Postęp 0–1 (onProgress co klatkę): rośnie z czasem do 1 w minMs, ale bez wczytanych zasobów staje na 0,9.
 * Wyświetlana wartość goni docelową łagodnie, więc skok po wczytaniu zasobów nie jest gwałtowny.
 */
function runProgress(ctx: Ctx, minMs: number, onProgress: (p: number) => void) {
  return new Promise<void>((resolve) => {
    let ready = false;
    void assetsReady(ctx.root).then(() => (ready = true));
    const t0 = performance.now();
    let last = t0;
    let shown = 0;
    const tick = (now: number) => {
      if (ctx.signal.aborted) return;
      const elapsed = now - t0;
      const t = Math.min(1, elapsed / minMs);
      const cap = ready || elapsed > MAX_MS ? 1 : 0.9;
      const target = Math.min(cap, 1 - (1 - t) * (1 - t));
      // Pościg niezależny od liczby klatek (stała czasowa ~110 ms) – tak samo przy 30, 60 i 120 Hz.
      shown += (target - shown) * (1 - Math.exp(-(now - last) / 110));
      last = now;
      if (target - shown < 0.003) shown = target;
      onProgress(shown);
      if (shown >= 1) resolve();
      else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

function setState(ctx: Ctx, state: "wait" | "play" | "done") {
  if (ctx.signal.aborted) return;
  void ctx.root.offsetWidth; // przeliczenie stylów – zmiana stanu zawsze odpala animacje wejścia od początku
  ctx.root.dataset.i4Intro = state;
}

/** Start wejścia hero, a po nim (i po animacjach warstwy) – „done”. */
async function playHero(ctx: Ctx, layerExit: Promise<unknown>) {
  setState(ctx, "play");
  await Promise.all([layerExit, sleep(HERO_ENTRANCE_MS, ctx.signal)]);
  setState(ctx, "done");
}

const q = <T extends Element = HTMLElement>(ctx: Ctx, sel: string) => ctx.layer?.querySelector<T>(sel) ?? null;

/* ─────────────────────────── 1 · Znak ─────────────────────────── */

async function runMark(ctx: Ctx) {
  const bar = q<SVGCircleElement>(ctx, ".i4-in1-bar");
  const ring = q<SVGSVGElement>(ctx, ".i4-in1-ring");
  const mark = q<SVGSVGElement>(ctx, ".i4-in1-mark");
  await runProgress(ctx, 1600, (p) => bar?.style.setProperty("stroke-dashoffset", String(1 - p)));
  await sleep(180, ctx.signal);
  void animate(ctx, ring, [{ opacity: 1, scale: 1 }, { opacity: 0, scale: 1.12 }], { duration: 320, easing: "ease-out" });

  // Przelot znaku na jego miejsce w nagłówku (nagłówek w tym czasie się pojawia – tylko przezroczystością, więc
  // jego położenie jest już ostateczne).
  const target = ctx.root.querySelector<SVGSVGElement>(".i4-header .i4-logoMark");
  let flight: Promise<unknown> = Promise.resolve();
  if (mark && target) {
    // Znak w nagłówku czeka ukryty, aż doleci ten z ekranu ładowania – inaczej przez chwilę widać dwa.
    target.style.visibility = "hidden";
    const show = () => target.style.removeProperty("visibility");
    ctx.signal.addEventListener("abort", show, { once: true });
    const from = mark.getBoundingClientRect();
    const to = target.getBoundingClientRect();
    const dx = to.left + to.width / 2 - (from.left + from.width / 2);
    const dy = to.top + to.height / 2 - (from.top + from.height / 2);
    const s = to.height / from.height;
    flight = animate(
      ctx,
      mark,
      [{ transform: "translate(0, 0) scale(1)" }, { transform: `translate(${dx}px, ${dy}px) scale(${s})` }],
      { duration: 850, delay: 120, easing: "cubic-bezier(0.65, 0, 0.35, 1)" },
    ).then(() => {
      show();
      // Znak z warstwy znika dopiero, gdy ten w nagłówku już stoi (podmiana w tej samej klatce).
      mark.style.visibility = "hidden";
    });
  }
  const fade = animate(ctx, ctx.layer, [{ backgroundColor: "#fff" }, { backgroundColor: "rgba(255, 255, 255, 0)" }], {
    duration: 700,
    delay: 300,
    easing: "ease-out",
  });
  await sleep(250, ctx.signal);
  await playHero(ctx, Promise.all([flight, fade]));
}

/* ─────────────────────────── 2 · Kurtyna ─────────────────────────── */

async function runCurtain(ctx: Ctx) {
  const fill = q(ctx, ".i4-in2-fill");
  const group = q(ctx, ".i4-in2-group");
  await runProgress(ctx, 1400, (p) => fill?.style.setProperty("transform", `scaleX(${p})`));
  await sleep(200, ctx.signal);
  void animate(ctx, group, [{ opacity: 1, transform: "translateY(0)" }, { opacity: 0, transform: "translateY(-28px)" }], {
    duration: 380,
    easing: "cubic-bezier(0.5, 0, 0.75, 0)",
  });
  await sleep(220, ctx.signal);
  const lift = animate(
    ctx,
    ctx.layer,
    [
      { transform: "translateY(0)", borderRadius: "0 0 0 0 / 0 0 0 0" },
      { transform: "translateY(-100%)", borderRadius: "0 0 50% 50% / 0 0 22vh 22vh" },
    ],
    { duration: 1050, easing: EASE_IN_OUT },
  );
  await sleep(280, ctx.signal);
  await playHero(ctx, lift);
}

/* ─────────────────────────── 3 · Przesłona ─────────────────────────── */

async function runIris(ctx: Ctx) {
  const spin = q(ctx, ".i4-in3-spin");
  const disc = q(ctx, ".i4-in3-disc");
  const cover = q(ctx, ".i4-in3-cover");

  // Obrót co 120° w rytmie ładowania: krok, pauza, krok… (trzy ramiona – po każdym kroku znak wygląda tak samo).
  let turn = 0;
  let spinning = true;
  const loop = async () => {
    while (spinning && !ctx.signal.aborted) {
      turn += 120;
      await animate(ctx, spin, [{ rotate: `${turn - 120}deg` }, { rotate: `${turn}deg` }], {
        duration: 620,
        easing: EASE_IN_OUT,
      });
      await sleep(140, ctx.signal);
    }
  };
  const spinDone = loop();
  await runProgress(ctx, 1300, () => {});
  spinning = false;
  await spinDone;

  // Niebieskie koło rośnie ze środka znaku aż przykryje ekran… Hero zaczyna wchodzić już teraz, pod kołem – gdy
  // przesłona się otworzy, treść jest prawie na miejscu, a wstęga w połowie drogi.
  const diag = Math.hypot(window.innerWidth, window.innerHeight);
  const size = disc?.getBoundingClientRect().width || 1;
  const playAt = performance.now();
  setState(ctx, "play");
  await animate(
    ctx,
    disc,
    [
      { transform: "scale(0)", opacity: 1 },
      { transform: `scale(${(diag / size) * 1.04})`, opacity: 1 },
    ],
    { duration: 720, easing: "cubic-bezier(0.7, 0, 0.84, 0)" },
  );
  if (ctx.signal.aborted || !cover || !ctx.layer) return;
  // …a potem otwiera się od środka jak przesłona: pełny niebieski ekran z rosnącą dziurą.
  ctx.layer.style.background = "transparent";
  for (const el of ctx.layer.querySelectorAll<HTMLElement>(".i4-in3-spin, .i4-in3-disc")) el.style.display = "none";
  cover.style.display = "block";
  const radius = diag / 2 + 4;
  const open = new Promise<void>((resolve) => {
    const t0 = performance.now();
    const D = 1000;
    const step = (now: number) => {
      if (ctx.signal.aborted) return resolve();
      const t = Math.min(1, (now - t0) / D);
      const e = 1 - Math.pow(1 - t, 4);
      const r = e * radius;
      const mask = `radial-gradient(circle at 50% 50%, transparent ${r}px, #000 ${r + 1}px)`;
      cover.style.maskImage = mask;
      cover.style.setProperty("-webkit-mask-image", mask);
      if (t < 1) requestAnimationFrame(step);
      else {
        cover.style.display = "none";
        resolve();
      }
    };
    requestAnimationFrame(step);
  });
  await open;
  await sleep(Math.max(0, playAt + HERO_ENTRANCE_MS - performance.now()), ctx.signal);
  setState(ctx, "done");
}

/* ─────────────────────────── 4 · Licznik ─────────────────────────── */

async function runCounter(ctx: Ctx) {
  const num = q(ctx, ".i4-in4-num");
  const line = q(ctx, ".i4-in4-line");
  const ui = q(ctx, ".i4-in4-ui");
  const cols = [...(ctx.layer?.querySelectorAll<HTMLElement>(".i4-in4-col") ?? [])];
  await runProgress(ctx, 1800, (p) => {
    if (num) num.textContent = String(Math.round(p * 100));
    line?.style.setProperty("transform", `scaleX(${p})`);
  });
  await sleep(220, ctx.signal);
  void animate(ctx, ui, [{ opacity: 1, transform: "translateY(0)" }, { opacity: 0, transform: "translateY(-40px)" }], {
    duration: 420,
    easing: "cubic-bezier(0.5, 0, 0.75, 0)",
  });
  await sleep(240, ctx.signal);
  const lifts = cols.map((col, i) =>
    animate(ctx, col, [{ transform: "translateY(0)" }, { transform: "translateY(-100%)" }], {
      duration: 900,
      delay: i * 70,
      easing: EASE_IN_OUT,
    }),
  );
  await sleep(260, ctx.signal);
  await playHero(ctx, Promise.all(lifts));
}

/* ─────────────────────────── 5 · Bez ekranu ─────────────────────────── */

async function runNone(ctx: Ctx) {
  // Krótko czekamy na fonty (najwyżej 0,6 s), żeby hasło nie wchodziło w zastępczym kroju.
  await Promise.race([document.fonts?.ready ?? Promise.resolve(), sleep(600, ctx.signal)]);
  await playHero(ctx, Promise.resolve());
}

const RUNS: Record<VariantId, (ctx: Ctx) => Promise<void>> = {
  "1": runMark,
  "2": runCurtain,
  "3": runIris,
  "4": runCounter,
  "5": runNone,
};

/* ─────────────────────────── komponent ─────────────────────────── */

function Layers() {
  return (
    <>
      <div className="i4-intro i4-intro--1" aria-hidden="true">
        <div className="i4-in1-box">
          <svg className="i4-in1-ring" viewBox="0 0 100 100">
            <circle className="i4-in1-track" cx="50" cy="50" r="48" pathLength={1} />
            <circle className="i4-in1-bar" cx="50" cy="50" r="48" pathLength={1} />
          </svg>
          <Mark className="i4-in1-mark" />
        </div>
      </div>

      <div className="i4-intro i4-intro--2" aria-hidden="true">
        <div className="i4-in2-group">
          <div className="i4-in2-logo">
            <Mark className="i4-in2-mark" />
            <Wordmark className="i4-in2-word" />
          </div>
          <div className="i4-in2-track">
            <div className="i4-in2-fill" />
          </div>
        </div>
      </div>

      <div className="i4-intro i4-intro--3" aria-hidden="true">
        <div className="i4-in3-spin">
          <Mark className="i4-in3-mark" />
        </div>
        <div className="i4-in3-disc" />
        <div className="i4-in3-cover" />
      </div>

      <div className="i4-intro i4-intro--4" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="i4-in4-col" style={{ left: `calc(${i * 20}% - 1px)` }} />
        ))}
        <div className="i4-in4-ui">
          <div className="i4-in4-top i4-container">
            <span className="i4-in4-logo">
              <Mark className="i4-in4-mark" />
              <Wordmark className="i4-in4-word" />
            </span>
          </div>
          <div className="i4-in4-bottom i4-container">
            <p className="i4-in4-count">
              <span className="i4-in4-num">0</span>
              <span className="i4-in4-pct">%</span>
            </p>
          </div>
          <div className="i4-in4-line" />
        </div>
      </div>
    </>
  );
}

export function Intro() {
  const ref = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState<{ variant: VariantId; n: number } | null>(null);

  // Wariant wybrany przez skrypt przed malowaniem (data-i4-variant).
  useEffect(() => {
    const root = ref.current?.closest<HTMLElement>(".i4-root");
    if (!root?.dataset.i4Preview) return;
    const v = root.dataset.i4Variant;
    setRun({ variant: isVariant(v) ? v : "1", n: 0 });
  }, []);

  useEffect(() => {
    const root = ref.current?.closest<HTMLElement>(".i4-root");
    if (!run || !root) return;
    const controller = new AbortController();
    const ctx: Ctx = {
      root,
      layer: ref.current?.querySelector<HTMLElement>(`.i4-intro--${run.variant}`) ?? null,
      signal: controller.signal,
      anims: [],
    };
    root.dataset.i4Variant = run.variant;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      root.dataset.i4Intro = "done";
      return;
    }
    if (run.n > 0) root.dataset.i4Intro = "wait"; // powtórka / zmiana wariantu
    if (root.dataset.i4Intro === "wait") void RUNS[run.variant](ctx);
    return () => {
      controller.abort();
      for (const a of ctx.anims) a.cancel();
    };
  }, [run]);

  const choose = useCallback((variant: VariantId) => {
    try {
      localStorage.setItem(INTRO_STORAGE_KEY, variant);
    } catch {}
    const url = new URL(window.location.href);
    url.searchParams.set("intro", variant);
    window.history.replaceState(window.history.state, "", url);
    setRun((r) => ({ variant, n: (r?.n ?? 0) + 1 }));
  }, []);

  const replay = useCallback(() => setRun((r) => (r ? { ...r, n: r.n + 1 } : r)), []);

  return (
    <div ref={ref} className="i4-introHost">
      {/* key: przy powtórce świeże warstwy (bez śladów poprzednich animacji). */}
      <div key={run?.n ?? 0} className="i4-introLayers">
        <Layers />
      </div>
      <div className="i4-introBar" role="group" aria-label="Wariant ekranu ładowania">
        <span className="i4-introBarLabel">Ładowanie</span>
        {INTRO_VARIANTS.map((v) => (
          <button
            key={v.id}
            type="button"
            className="i4-introBarBtn"
            aria-pressed={run?.variant === v.id}
            onClick={() => choose(v.id)}
          >
            <span className="i4-introBarNum">{v.id}</span>
            {v.name}
          </button>
        ))}
        <button type="button" className="i4-introBarBtn i4-introBarReplay" onClick={replay} disabled={!run}>
          ↻ Powtórz
        </button>
      </div>
    </div>
  );
}
