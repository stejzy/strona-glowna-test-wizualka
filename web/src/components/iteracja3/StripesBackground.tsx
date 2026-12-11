"use client";

import { useEffect, useRef } from "react";
import { afterIntro } from "./afterIntro";
import { useBgVariant, useColorKey } from "./bgVariant";

/**
 * Wariant tła 5 („Pasy”): pionowe pasy w odcieniach koloru akcentu – od głębokiego, przez jaśniejsze, po prawie
 * białe – gęste i mocne po prawej, rzednące i bledsze ku lewej; każdy pas gaśnie ku dołowi na innej wysokości,
 * a jaśniejszy lewy brzeg daje mu lekką „szklaną” głębię. Statyczne (bez animacji), rysowane raz i po zmianie
 * rozmiaru, kolorystyki albo akcentu. Kolor akcentu z --acc-rgb (hero.css).
 */

const SEED = 11;
const MIN_W = 18; // szerokość pasa (px) – od…
const MAX_W = 86; // …do
const GAP_CHANCE = 0.16; // szansa na prawie pusty pas (przerwa jak na inspiracji)

/** Powtarzalny generator liczb losowych (mulberry32) – zawsze ten sam układ pasów. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const smooth = (e0: number, e1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

function readRgb(el: Element, name: string, fallback: number[]) {
  const v = getComputedStyle(el).getPropertyValue(name).trim().split(/[\s,]+/).map(Number);
  return v.length === 3 && v.every((c) => Number.isFinite(c)) ? v : fallback;
}

function draw(canvas: HTMLCanvasElement, wrap: HTMLElement) {
  const { width: w, height: h } = wrap.getBoundingClientRect();
  if (w <= 0 || h <= 0) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  const acc = readRgb(wrap, "--acc-rgb", [114, 225, 234]);
  const deep = acc.map((c) => Math.round(c * 0.55)); // głębszy odcień akcentu
  const pale = [255, 255, 255];
  const mobile = w < 861;
  const rand = rng(SEED);
  const mix = (a: number[], b: number[], t: number) => a.map((c, k) => Math.round(c + (b[k] - c) * t));

  let x = 0;
  while (x < w) {
    const bw = MIN_W + rand() * (MAX_W - MIN_W);
    const pos = (x + bw / 2) / w;
    // Siła pasa: po prawej mocne, ku lewej gasną (na telefonie pasy na całej szerokości, ale słabsze).
    const side = mobile ? 0.45 + 0.4 * pos : smooth(0.22, 0.9, pos);
    let strength = side * (0.45 + 0.55 * rand());
    if (rand() < GAP_CHANCE) strength *= 0.15;
    // Odcień: od głębokiego przez czysty akcent po prawie biały.
    const tone = rand();
    const color = tone < 0.3 ? mix(deep, acc, tone / 0.3) : mix(acc, pale, ((tone - 0.3) / 0.7) * 0.75);
    // Długość: każdy pas gaśnie ku dołowi gdzie indziej; mocniejsze sięgają niżej.
    const len = h * (0.35 + 0.65 * Math.min(1, side * (0.5 + 0.7 * rand())));
    const rgb = color.join(", ");

    const g = ctx.createLinearGradient(0, 0, 0, len);
    g.addColorStop(0, `rgba(${rgb}, ${(0.95 * strength).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(${rgb}, ${(0.6 * strength).toFixed(3)})`);
    g.addColorStop(1, `rgba(${rgb}, 0)`);
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, bw + 0.5, len);

    // Jaśniejszy lewy brzeg pasa – miękkie przejście między sąsiednimi pasami.
    const edge = ctx.createLinearGradient(x, 0, x + bw, 0);
    edge.addColorStop(0, `rgba(255, 255, 255, ${(0.28 * strength).toFixed(3)})`);
    edge.addColorStop(0.6, "rgba(255, 255, 255, 0)");
    ctx.globalCompositeOperation = "source-atop";
    ctx.fillStyle = edge;
    ctx.fillRect(x, 0, bw + 0.5, len);
    ctx.globalCompositeOperation = "source-over";

    x += bw;
  }
}

function startStripes(wrap: HTMLDivElement): () => void {
  const canvas = document.createElement("canvas");
  wrap.appendChild(canvas);
  let raf = 0;
  const ro = new ResizeObserver(() => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => draw(canvas, wrap));
  });
  ro.observe(wrap);
  return () => {
    ro.disconnect();
    cancelAnimationFrame(raf);
    canvas.remove();
  };
}

export function StripesBackground({ className }: { className?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const active = useBgVariant() === "5";
  const colors = useColorKey();

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || !active) return;
    let stop: (() => void) | null = null;
    const cancel = afterIntro(wrap, () => {
      stop = startStripes(wrap);
    });
    return () => {
      cancel();
      stop?.();
    };
  }, [active, colors]);

  return <div ref={wrapRef} aria-hidden="true" className={className} />;
}
