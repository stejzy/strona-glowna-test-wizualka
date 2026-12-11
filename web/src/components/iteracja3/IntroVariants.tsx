"use client";

import { useEffect, useRef } from "react";
import {
  easeInOut,
  endIntro,
  introModeOf,
  introSlow,
  lockScroll,
  markIntroSeen,
  playHero,
  ribbonIntro,
  shouldSkipIntro,
  startSlowMotion,
  watchResources,
  watchSkip,
} from "./introShared";
import { Logo } from "./Logo";
import type { IntroMode } from "./bgVariant";

/*
 * Warianty ekranu ładowania 1–5 (pasek: Intro; „Mozaika” – IntroLoader.tsx). Warstwy wszystkich są w HTML z serwera,
 * CSS (intro.css) pokazuje tylko wybraną w data-intro-mode – właściwy ekran widać od pierwszego malowania. Każdy
 * przebieg sprawdza wariant sam; po końcu: data-intro="play" (wejście hero), data-intro-end, onFinish (odmontowanie).
 *
 * 1 Siatka   – na pustej stronie pojawiają się krzyżyki, z nich rysują się linie siatki, a wstęga rośnie wzdłuż
 *              swojej krzywej (jak w 2, bez licznika); potem wchodzi treść.
 * 2 Wstęga   – bez osobnego ekranu: wstęga rośnie wzdłuż swojej krzywej razem z postępem, licznik w miejscu tytułu.
 * 3 Kurtyna  – ekran w kolorze akcentu z licznikiem; przy 100% rozcina się wzdłuż linii kolumny i odjeżdża w górę.
 * 4 Terminal – kilka linii z prawdziwymi etapami ładowania, ostatnia losuje znaki i układa się w pierwsze słowo tytułu.
 * 5 Skan     – hero stoi od razu, ale rozmyte i w rastrze; linia skanu przejeżdża z góry na dół i za nią wszystko się wyostrza.
 */

type RunProps = { onFinish: () => void };

/** Wspólny początek przebiegu: .i3-root, jeśli ten wariant ma się teraz odegrać (inaczej null). */
function rootFor(el: Element | null, mode: IntroMode): HTMLElement | null {
  const root = el?.closest<HTMLElement>(".i3-root") ?? null;
  if (!root || introModeOf(root) !== mode || shouldSkipIntro(root)) return null;
  startSlowMotion(root); // „Intro 5 s” – zwolnione animacje CSS / Web Animations
  return root;
}

const pad3 = (n: number) => String(Math.max(0, Math.min(100, Math.round(n)))).padStart(3, "0");

/* ─────────────────────────── 1 · Siatka ─────────────────────────── */

type Segment = { x: number; y: number; w: number; h: number; vertical: boolean };

const GRID_SELECTORS = ".i3-wrap, .i3-header, .i3-logo, .i3-navLink, .i3-contact, .i3-burger, .i3-row, .i3-rowTitle";
const SIDES = ["Top", "Right", "Bottom", "Left"] as const;

/** Czy kolor CSS jest widoczny (rgba z alfą > 0). */
function visibleColor(c: string) {
  const m = c.match(/rgba?\(([^)]+)\)/);
  if (!m) return c !== "transparent";
  const parts = m[1].split(/[\s,/]+/).filter(Boolean);
  return parts.length < 4 || parseFloat(parts[3]) > 0;
}

/**
 * Linie siatki odczytane z obramowań (ramy kolumny, nagłówek, komórki menu, wiersze) – z widocznym kolorem, więc
 * „Podział: Bez linii” (przezroczyste) się pomija. Odcinki na jednej osi łączymy w jedną linię.
 */
function measureGrid(root: HTMLElement): Segment[] {
  const raw: Segment[] = [];
  for (const el of root.querySelectorAll<HTMLElement>(GRID_SELECTORS)) {
    if (el.closest(".i3-bgBar, .i3-introLayer, .i3-loader, dialog")) continue;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    const cs = getComputedStyle(el);
    for (const side of SIDES) {
      const w = parseFloat(cs.getPropertyValue(`border-${side.toLowerCase()}-width`));
      if (!w || cs.getPropertyValue(`border-${side.toLowerCase()}-style`) !== "solid") continue;
      if (!visibleColor(cs.getPropertyValue(`border-${side.toLowerCase()}-color`))) continue;
      if (side === "Left") raw.push({ x: r.left, y: r.top, w, h: r.height, vertical: true });
      if (side === "Right") raw.push({ x: r.right - w, y: r.top, w, h: r.height, vertical: true });
      if (side === "Top") raw.push({ x: r.left, y: r.top, w: r.width, h: w, vertical: false });
      if (side === "Bottom") raw.push({ x: r.left, y: r.bottom - w, w: r.width, h: w, vertical: false });
    }
  }
  // Ramy kolumny nad wstęgą (.i3-imageWrap::after, hero.css) – pseudoelement, więc odczyt osobno.
  const wrap = root.querySelector<HTMLElement>(".i3-imageWrap");
  const after = wrap && getComputedStyle(wrap, "::after");
  if (wrap && after && after.content !== "none" && visibleColor(after.borderLeftColor)) {
    const r = wrap.getBoundingClientRect();
    const w = parseFloat(after.borderLeftWidth);
    if (w && r.height) {
      raw.push({ x: r.left, y: r.top, w, h: r.height, vertical: true });
      raw.push({ x: r.right - w, y: r.top, w, h: r.height, vertical: true });
    }
  }
  // Łączenie: ta sama oś (x dla pionowych, y dla poziomych), odcinki stykające się albo nachodzące.
  const merged: Segment[] = [];
  const key = (s: Segment) => (s.vertical ? `v${Math.round(s.x * 2)}` : `h${Math.round(s.y * 2)}`);
  const groups = new Map<string, Segment[]>();
  for (const s of raw) groups.set(key(s), [...(groups.get(key(s)) ?? []), s]);
  for (const list of groups.values()) {
    const v = list[0].vertical;
    list.sort((a, b) => (v ? a.y - b.y : a.x - b.x));
    let cur = { ...list[0] };
    for (const s of list.slice(1)) {
      const curEnd = v ? cur.y + cur.h : cur.x + cur.w;
      const start = v ? s.y : s.x;
      if (start <= curEnd + 1) {
        const end = Math.max(curEnd, v ? s.y + s.h : s.x + s.w);
        if (v) cur.h = end - cur.y;
        else cur.w = end - cur.x;
      } else {
        merged.push(cur);
        cur = { ...s };
      }
    }
    merged.push(cur);
  }
  return merged;
}

const GRID_RIBBON_DELAY = 350; // ms od początku rysowania siatki do startu wstęgi (gdy three.js już gotowe)
const GRID_FONT_WAIT = 1500; // ms – dłużej na fonty nie czekamy (wysokości wierszy zależą od tytułu)
const GRID_EASE = "cubic-bezier(0.65, 0, 0.35, 1)";

function GridIntro({ onFinish }: RunProps) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const layer = ref.current;
    const root = rootFor(layer, "grid");
    if (!layer || !root) return;
    const S = introSlow();
    const hasRibbon = root.dataset.photoMode === "ribbon";
    if (hasRibbon) {
      ribbonIntro.driven = true;
      ribbonIntro.reveal = 0;
      ribbonIntro.ready = false;
    }
    const unlock = lockScroll();
    const res = watchResources(root);
    const timers: number[] = [];
    const t0 = performance.now();
    let done = false;
    let raf = 0;

    const draw = () => {
      // Linie są schowane (intro.css), więc do pomiaru na chwilę je pokazujemy – bez malowania pomiędzy.
      root.dataset.introEnd = "";
      const segments = measureGrid(root);
      delete root.dataset.introEnd;
      const crosses = Array.from(root.querySelectorAll<SVGSVGElement>(".i3-cross")).filter(
        (c) => c.getClientRects().length > 0 && !c.closest(".i3-introLayer"),
      );

      // Krzyżyki: kopie w warstwie, od góry do dołu i od lewej, z odbiciem.
      const crossRects = crosses.map((c) => ({ c, r: c.getBoundingClientRect() }));
      crossRects.sort((a, b) => a.r.top - b.r.top || a.r.left - b.r.left);
      crossRects.forEach(({ c, r }, i) => {
        const copy = c.cloneNode(true) as SVGSVGElement;
        copy.classList.add("i3-igCross");
        Object.assign(copy.style, { position: "fixed", left: `${r.left}px`, top: `${r.top}px`, right: "auto", bottom: "auto" });
        layer.appendChild(copy);
        copy.animate(
          [
            { transform: "scale(0) rotate(-90deg)", opacity: 0 },
            { transform: "scale(1) rotate(0deg)", opacity: 1 },
          ],
          { duration: 520, delay: i * 70, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)", fill: "both" },
        );
      });

      // Linie: poziome od środka na boki, długie pionowe z góry na dół, krótkie (komórki nagłówka) od linii w górę.
      const horizontal = segments.filter((s) => !s.vertical).sort((a, b) => a.y - b.y);
      const long = segments.filter((s) => s.vertical && s.h > 120).sort((a, b) => a.x - b.x);
      const short = segments.filter((s) => s.vertical && s.h <= 120).sort((a, b) => a.x - b.x);
      const line = (s: Segment) => {
        const el = document.createElement("span");
        el.className = "i3-igLine";
        Object.assign(el.style, { left: `${s.x}px`, top: `${s.y}px`, width: `${s.w}px`, height: `${s.h}px` });
        layer.insertBefore(el, layer.firstChild); // pod krzyżykami
        return el;
      };
      horizontal.forEach((s, i) => {
        line(s).animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], {
          duration: 1000,
          delay: 260 + i * 140,
          easing: GRID_EASE,
          fill: "both",
        });
      });
      long.forEach((s, i) => {
        const el = line(s);
        el.style.transformOrigin = "50% 0";
        el.animate([{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }], {
          duration: 1000,
          delay: 320 + i * 80,
          easing: GRID_EASE,
          fill: "both",
        });
      });
      short.forEach((s, i) => {
        const el = line(s);
        el.style.transformOrigin = "50% 100%";
        el.animate([{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }], {
          duration: 420,
          delay: 900 + i * 60,
          easing: "cubic-bezier(0.23, 1, 0.32, 1)",
          fill: "both",
        });
      });

      // Wstęga rośnie wzdłuż swojej krzywej jak w intro „Wstęga” (od chwili, gdy siatka zaczyna się rysować, albo
      // gdy narysuje pierwszą klatkę). Treść wchodzi, gdy siatka jest prawie gotowa, a wstęga prawie cała; na koniec
      // prawdziwe linie zastępują kopie (te same piksele).
      const tDraw = performance.now();
      let growStart = 0;
      let playedAt = 0;
      const frame = (now: number) => {
        const since = now - tDraw;
        let p = 1;
        if (hasRibbon) {
          if (!growStart && ((ribbonIntro.ready && since >= GRID_RIBBON_DELAY * S) || since > RIBBON_BOOT_MAX * S))
            growStart = now;
          p = growStart ? easeInOut(Math.min(1, (now - growStart) / (RIBBON_GROW_MS * S))) : 0;
          ribbonIntro.reveal = p;
        }
        if (!playedAt && since >= 1050 * S && p >= 0.8) {
          playedAt = now;
          markIntroSeen();
          playHero(root);
          unlock();
        }
        if (playedAt && p >= 1 && now - playedAt >= 700 * S && since >= 1750 * S) {
          done = true;
          ribbonIntro.driven = false;
          endIntro(root);
          onFinish();
          return;
        }
        raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    };

    const waitFonts = () => {
      if (res.fonts || performance.now() - t0 > GRID_FONT_WAIT) draw();
      else timers.push(window.setTimeout(waitFonts, 40));
    };
    waitFonts();

    return () => {
      cancelAnimationFrame(raf);
      timers.forEach((t) => window.clearTimeout(t));
      unlock();
      layer.replaceChildren();
      ribbonIntro.driven = false;
      ribbonIntro.reveal = 1;
      if (!done) delete root.dataset.introEnd;
    };
  }, [onFinish]);
  return <div ref={ref} className="i3-introLayer i3-introGrid" aria-hidden="true" />;
}

/* ─────────────────────────── 2 · Wstęga ─────────────────────────── */

const RIBBON_GROW_MS = 1900; // wzrost wstęgi od 0 do 100%
const RIBBON_BOOT_MAX = 2500; // ms – tyle najdłużej czekamy na pierwszą klatkę wstęgi (three.js, shader)
const RIBBON_MAX_MS = 5000;

function RibbonIntro({ onFinish }: RunProps) {
  const ref = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLDivElement>(null);
  const numRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const layer = ref.current;
    const count = countRef.current;
    const num = numRef.current;
    const root = rootFor(layer, "ribbon");
    if (!layer || !count || !num || !root) return;
    const S = introSlow();
    const hasRibbon = root.dataset.photoMode === "ribbon";
    ribbonIntro.driven = true;
    ribbonIntro.reveal = 0;
    ribbonIntro.ready = false;
    const unlock = lockScroll();
    const res = watchResources(root);
    const skip = watchSkip();
    const timers: number[] = [];

    // Licznik w miejscu pierwszego wiersza tytułu, tym samym krojem i rozmiarem – przy 100% ustępuje tytułowi.
    const place = () => {
      const title = root.querySelector<HTMLElement>(".i3-title");
      if (!title) return;
      const r = title.getBoundingClientRect();
      const cs = getComputedStyle(title);
      Object.assign(count.style, {
        left: `${r.left}px`,
        top: `${r.top}px`,
        fontSize: cs.fontSize,
        fontWeight: cs.fontWeight,
        letterSpacing: cs.letterSpacing,
        lineHeight: cs.lineHeight,
      });
      count.dataset.ready = "";
    };
    place();
    document.fonts?.ready.then(place);

    const t0 = performance.now();
    let growStart = 0;
    let shown = 0;
    let boot = 0; // licznik pełznie do kilku procent, zanim wstęga narysuje pierwszą klatkę (pobieranie three.js)
    let raf = 0;
    let finished = false;
    const frame = (now: number) => {
      if (!growStart && (!hasRibbon || ribbonIntro.ready || now - t0 > RIBBON_BOOT_MAX)) growStart = now;
      if (!growStart) boot = 0.08 * Math.min(1, (now - t0) / RIBBON_BOOT_MAX);
      let p = growStart ? easeInOut(Math.min(1, (now - growStart) / (RIBBON_GROW_MS * S))) : 0;
      if (!res.fonts) p = Math.min(p, 0.92);
      if (skip.skipped || now - t0 > RIBBON_MAX_MS * S) p = 1;
      shown += (p - shown) * (skip.skipped ? 0.35 : 0.18 / S);
      if (p === 1 && 1 - shown < 0.004) shown = 1;
      ribbonIntro.reveal = shown;
      num.textContent = pad3((boot + shown * (1 - boot)) * 100);
      if (shown >= 1 && !finished) {
        finished = true;
        timers.push(
          window.setTimeout(() => {
            layer.dataset.phase = "exit";
            markIntroSeen();
            playHero(root);
            unlock();
          }, 220 * S),
          window.setTimeout(() => {
            ribbonIntro.driven = false;
            endIntro(root);
            onFinish();
          }, 1000 * S),
        );
        return;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      timers.forEach((t) => window.clearTimeout(t));
      skip.dispose();
      unlock();
      ribbonIntro.driven = false;
      ribbonIntro.reveal = 1;
    };
  }, [onFinish]);
  return (
    <div ref={ref} className="i3-introLayer i3-introRibbon" aria-hidden="true">
      <div ref={countRef} className="i3-irCount">
        <span className="i3-irCountIn">
          <span ref={numRef}>000</span>
          <span className="i3-irPct">%</span>
        </span>
      </div>
    </div>
  );
}

/* ─────────────────────────── 3 · Kurtyna ─────────────────────────── */

const CURTAIN_MIN_MS = 1500;
const CURTAIN_MAX_MS = 4000;

function CurtainIntro({ onFinish }: RunProps) {
  const ref = useRef<HTMLDivElement>(null);
  const numRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const layer = ref.current;
    const num = numRef.current;
    const root = rootFor(layer, "curtain");
    if (!layer || !num || !root) return;
    const S = introSlow();
    const unlock = lockScroll();
    const res = watchResources(root);
    const skip = watchSkip();
    const timers: number[] = [];

    // Cięcie dokładnie po liniach kolumny (CSS liczy je z --col, tu poprawka do pikseli z nagłówka).
    const column = root.querySelector<HTMLElement>(".i3-headerInner")?.getBoundingClientRect();
    if (column && column.width) {
      const [left, center, right] = Array.from(layer.querySelectorAll<HTMLElement>(".i3-icPanel"));
      Object.assign(left.style, { width: `${column.left}px` });
      Object.assign(center.style, { left: `${column.left}px`, width: `${column.width}px` });
      Object.assign(right.style, { left: `${column.right}px`, width: `${Math.max(0, window.innerWidth - column.right)}px` });
    }

    const t0 = performance.now();
    let raf = 0;
    let finished = false;
    const frame = (now: number) => {
      const elapsed = (now - t0) / S;
      const ready = res.fonts && res.images;
      const timeP = easeInOut(Math.min(1, elapsed / CURTAIN_MIN_MS));
      const pct = skip.skipped || elapsed >= CURTAIN_MAX_MS ? 100 : Math.floor(Math.min(timeP * 100, ready ? 100 : 92));
      num.textContent = pad3(pct);
      if (pct >= 100 && !finished) {
        finished = true;
        timers.push(
          window.setTimeout(
            () => {
              layer.dataset.phase = "exit";
              markIntroSeen();
              unlock();
            },
            skip.skipped ? 0 : 260 * S,
          ),
          // Hero zaczyna wejście, gdy środek kurtyny jest w połowie drogi.
          window.setTimeout(() => playHero(root), skip.skipped ? 250 : 560 * S),
          window.setTimeout(
            () => {
              endIntro(root);
              onFinish();
            },
            skip.skipped ? 1000 : 1300 * S,
          ),
        );
        return;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      timers.forEach((t) => window.clearTimeout(t));
      skip.dispose();
      unlock();
    };
  }, [onFinish]);
  return (
    <div ref={ref} className="i3-introLayer i3-introCurtain" aria-hidden="true">
      <div className="i3-icPanel" data-side="left" />
      <div className="i3-icPanel" data-side="center">
        <Logo className="i3-icLogo" />
        <span className="i3-icLabel">Ładowanie</span>
        <span ref={numRef} className="i3-icCount">
          000
        </span>
      </div>
      <div className="i3-icPanel" data-side="right" />
    </div>
  );
}

/* ─────────────────────────── 4 · Terminal ─────────────────────────── */

const TYPE_MS = 18; // ms na znak przy pisaniu linii
const LINE_GAP_MS = 200; // przerwa między liniami
const TERM_MAX_MS = 4500;
const SCRAMBLE_MS = 700;
const SCRAMBLE_CHARS = "#%&*+=-_/\\<>[]{}!?01ABCDEFGHJKLMNOPRSTUWXYZ";

function TerminalIntro({ onFinish }: RunProps) {
  const ref = useRef<HTMLDivElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const layer = ref.current;
    const log = logRef.current;
    const word = wordRef.current;
    const root = rootFor(layer, "terminal");
    if (!layer || !log || !word || !root) return;
    const S = introSlow();
    const unlock = lockScroll();
    const res = watchResources(root);
    const skip = watchSkip();
    const timers: number[] = [];
    let cancelled = false;
    const t0 = performance.now();

    // Pierwsze słowo widocznego tytułu („Tworzymy” albo „Strony,”) – w nie zamieni się ostatnia linia.
    const target = Array.from(root.querySelectorAll<HTMLElement>(".i3-title .i3-wi")).find(
      (el) => el.getClientRects().length > 0,
    );
    target?.setAttribute("data-intro-keep", "");
    const finalText = target?.textContent ?? "";

    const placeLog = () => {
      const r = target?.getBoundingClientRect();
      if (!r) return;
      log.style.left = `${r.left}px`;
      log.style.bottom = `${window.innerHeight - r.top + 28}px`;
    };
    placeLog();

    // Prawdziwe etapy: fonty, moduł three.js (ten sam pobierze potem wstęga / kula) albo zdjęcie.
    let webgl = false;
    const photo = root.dataset.photoMode ?? "";
    const usesWebgl = photo === "ribbon" || photo === "globe";
    if (usesWebgl) void import("three").then(() => (webgl = true), () => (webgl = true));
    const fontName = root.dataset.font === "geist" ? "Geist" : "Inter Tight";
    const steps: { text: string; ok?: boolean; ready: () => boolean }[] = [
      { text: "k3flow build --hero", ready: () => true },
      { text: `fonty · ${fontName}`, ok: true, ready: () => res.fonts },
      usesWebgl
        ? { text: "WebGL · three.js", ok: true, ready: () => webgl }
        : { text: "zdjęcie · webp", ok: true, ready: () => res.images },
      { text: "siatka · krzyżyki · nagłówek", ok: true, ready: () => res.fonts },
    ];

    const addLine = (prefix: string, prefixClass: string) => {
      const line = document.createElement("div");
      line.className = "i3-itLine";
      const pre = document.createElement("span");
      pre.className = prefixClass;
      pre.textContent = prefix;
      const txt = document.createElement("span");
      line.append(pre, txt);
      const caret = document.createElement("span");
      caret.className = "i3-itCaret";
      log.querySelector(".i3-itCaret")?.remove();
      line.append(caret);
      log.appendChild(line);
      return txt;
    };
    // Liczba znaków z upływu czasu (nie z liczby wywołań) – przy przyciętych timerach linia się dopisuje, a nie pełznie.
    const typeInto = (el: HTMLElement, text: string, then: () => void) => {
      const start = performance.now();
      let k = 0;
      const step = () => {
        if (cancelled) return;
        k = skip.skipped ? text.length : Math.min(text.length, 1 + Math.floor((performance.now() - start) / (TYPE_MS * S)));
        el.textContent = text.slice(0, k);
        if (k < text.length) timers.push(window.setTimeout(step, TYPE_MS * S));
        else then();
      };
      step();
    };

    const runStep = (i: number) => {
      if (cancelled) return;
      const forced = skip.skipped || performance.now() - t0 > TERM_MAX_MS * S;
      if (i >= steps.length) {
        const secs = ((performance.now() - t0) / S / 1000).toFixed(2).replace(".", ",");
        typeInto(addLine("→ ", "i3-itArrow"), `gotowe w ${secs} s`, () =>
          timers.push(window.setTimeout(scramble, skip.skipped ? 0 : 260 * S)),
        );
        return;
      }
      const s = steps[i];
      if (!s.ready() && !forced) {
        timers.push(window.setTimeout(() => runStep(i), 40));
        return;
      }
      typeInto(addLine(s.ok ? "✓ " : "$ ", s.ok ? "i3-itOk" : "i3-itPrompt"), s.text, () =>
        timers.push(window.setTimeout(() => runStep(i + 1), skip.skipped ? 0 : LINE_GAP_MS * S)),
      );
    };

    // Ostatnia linia: duże słowo w miejscu pierwszego słowa tytułu, znaki losują się i układają od lewej.
    const scramble = () => {
      if (cancelled) return;
      log.dataset.out = "";
      if (target && finalText) {
        const r = target.getBoundingClientRect();
        const cs = getComputedStyle(target);
        Object.assign(word.style, {
          left: `${r.left}px`,
          top: `${r.top}px`,
          fontFamily: cs.fontFamily,
          fontSize: cs.fontSize,
          fontWeight: cs.fontWeight,
          letterSpacing: cs.letterSpacing,
          lineHeight: cs.lineHeight,
        });
        word.dataset.on = "";
      }
      const start = performance.now();
      const chars = Array.from(finalText);
      const tick = (now: number) => {
        if (cancelled) return;
        const p = Math.min(1, (now - start) / (skip.skipped ? 200 : SCRAMBLE_MS * S));
        word.replaceChildren(
          ...chars.map((ch, i) => {
            const settled = p >= 0.25 + (i / chars.length) * 0.75;
            const span = document.createElement("span");
            if (settled || ch === " ") span.textContent = ch;
            else {
              span.className = "i3-itRand";
              span.textContent = SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
            }
            return span;
          }),
        );
        if (p < 1) requestAnimationFrame(tick);
        else {
          word.textContent = finalText;
          timers.push(window.setTimeout(exit, 180 * S));
        }
      };
      requestAnimationFrame(tick);
    };

    // Tło terminala gaśnie, hero wchodzi pod spodem; słowo leży dokładnie na prawdziwym słowie tytułu.
    const exit = () => {
      layer.dataset.phase = "exit";
      markIntroSeen();
      playHero(root);
      unlock();
      timers.push(
        window.setTimeout(() => {
          endIntro(root);
          onFinish();
        }, 700 * S),
      );
    };

    runStep(0);
    return () => {
      cancelled = true;
      timers.forEach((t) => window.clearTimeout(t));
      skip.dispose();
      unlock();
      log.replaceChildren();
      delete log.dataset.out;
    };
  }, [onFinish]);
  return (
    <div ref={ref} className="i3-introLayer i3-introTerm" aria-hidden="true">
      <div ref={logRef} className="i3-itLog" />
      <div ref={wordRef} className="i3-itWord" />
    </div>
  );
}

/* ─────────────────────────── 5 · Skan ─────────────────────────── */

const SCAN_CELL = 5; // px – kostka rastra
const SCAN_COVER = 0.6; // część kostek w kolorze tła pod linią skanu
const SCAN_BAND = 26; // px – pas kostek w kolorze akcentu tuż pod linią
const SCAN_MS = 1150;
const SCAN_WAIT_MAX = 1800; // ms – najdłużej czekamy na fonty i pierwszą klatkę wstęgi
const BAYER8 = (() => {
  const m = [0, 2, 3, 1];
  const out: number[] = [];
  for (let y = 0; y < 8; y++)
    for (let x = 0; x < 8; x++) {
      const v = 16 * m[(y & 1) * 2 + (x & 1)] + 4 * m[((y >> 1) & 1) * 2 + ((x >> 1) & 1)] + m[((y >> 2) & 1) * 2 + ((x >> 2) & 1)];
      out.push((v + 0.5) / 64);
    }
  return out;
})();

/** Kolor CSS (#rrggbb albo rgb()) jako [r, g, b]. */
function cssRgb(el: Element, prop: string, fallback: [number, number, number]): [number, number, number] {
  const probe = document.createElement("span");
  probe.style.color = `var(${prop})`;
  el.appendChild(probe);
  const m = getComputedStyle(probe).color.match(/\d+(\.\d+)?/g);
  probe.remove();
  return m && m.length >= 3 ? [Number(m[0]), Number(m[1]), Number(m[2])] : fallback;
}

function ScanIntro({ onFinish }: RunProps) {
  const ref = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tagRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const layer = ref.current;
    const canvas = canvasRef.current;
    const tag = tagRef.current;
    const root = rootFor(layer, "scan");
    const ctx = canvas?.getContext("2d");
    if (!layer || !canvas || !tag || !root || !ctx) return;
    const S = introSlow();
    const hasRibbon = root.dataset.photoMode === "ribbon";
    ribbonIntro.driven = true;
    ribbonIntro.reveal = 1;
    ribbonIntro.ready = false;
    const unlock = lockScroll();
    const res = watchResources(root);
    const timers: number[] = [];

    const W = window.innerWidth;
    const H = window.innerHeight;
    const cw = Math.ceil(W / SCAN_CELL);
    const ch = Math.ceil(H / SCAN_CELL);
    canvas.width = cw;
    canvas.height = ch;
    canvas.style.width = `${cw * SCAN_CELL}px`;
    canvas.style.height = `${ch * SCAN_CELL}px`;
    const img = ctx.createImageData(cw, ch);
    const bg = cssRgb(root, "--bg", [255, 255, 255]);
    const acc = cssRgb(root, "--acc", [114, 225, 234]);

    /** Raster pod linią skanu (scanY w px): kostki tła wg progu Bayera, tuż pod linią pas w kolorze akcentu. */
    const paint = (scanY: number) => {
      const d = img.data;
      for (let y = 0; y < ch; y++) {
        const dy = y * SCAN_CELL - scanY;
        for (let x = 0; x < cw; x++) {
          const i = (y * cw + x) * 4;
          const t = BAYER8[(y & 7) * 8 + (x & 7)];
          let a = 0;
          let c = bg;
          if (dy >= 0) {
            if (dy < SCAN_BAND) {
              c = acc;
              a = t < 0.5 * (1 - dy / SCAN_BAND) ? 255 : 0;
              if (!a && t < SCAN_COVER * (dy / SCAN_BAND)) {
                c = bg;
                a = 255;
              }
            } else if (t < SCAN_COVER) a = 255;
          }
          d[i] = c[0];
          d[i + 1] = c[1];
          d[i + 2] = c[2];
          d[i + 3] = a;
        }
      }
      ctx.putImageData(img, 0, 0);
      layer.style.setProperty("--scan-y", `${scanY}px`);
    };
    paint(-SCAN_BAND);

    const t0 = performance.now();
    let scanStart = 0;
    let raf = 0;
    const frame = (now: number) => {
      if (!scanStart) {
        const ready = res.fonts && (!hasRibbon || ribbonIntro.ready);
        if (ready || now - t0 > SCAN_WAIT_MAX) {
          scanStart = now;
          layer.dataset.phase = "scan";
        }
      } else {
        const p = easeInOut(Math.min(1, (now - scanStart) / (SCAN_MS * S)));
        const y = -SCAN_BAND + p * (H + 160 + SCAN_BAND);
        paint(y);
        tag.textContent = `SKAN ${pad3(Math.min(1, y / H) * 100)}%`;
        if (p >= 1) {
          markIntroSeen();
          playHero(root);
          unlock();
          ribbonIntro.driven = false;
          layer.dataset.phase = "exit";
          timers.push(
            window.setTimeout(() => {
              endIntro(root);
              onFinish();
            }, 250 * S),
          );
          return;
        }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      timers.forEach((t) => window.clearTimeout(t));
      unlock();
      ribbonIntro.driven = false;
      ribbonIntro.reveal = 1;
    };
  }, [onFinish]);
  return (
    <div ref={ref} className="i3-introLayer i3-introScan" aria-hidden="true">
      <div className="i3-isBlur" />
      <canvas ref={canvasRef} className="i3-isDither" />
      <div className="i3-isLine">
        <span ref={tagRef} className="i3-isTag">
          SKAN 000%
        </span>
      </div>
    </div>
  );
}

export function IntroVariants({ onFinish }: RunProps) {
  return (
    <>
      <GridIntro onFinish={onFinish} />
      <RibbonIntro onFinish={onFinish} />
      <CurtainIntro onFinish={onFinish} />
      <TerminalIntro onFinish={onFinish} />
      <ScanIntro onFinish={onFinish} />
    </>
  );
}
