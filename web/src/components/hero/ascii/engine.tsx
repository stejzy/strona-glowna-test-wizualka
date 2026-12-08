"use client";

import { useEffect, useRef } from "react";

const LINE_H = 15; // px – wysokość wiersza (font 12/15)

/** Dane jednej klatki. Program wypełnia `base` (szara warstwa) i `hot` (pomarańczowa) – po jednym stringu na wiersz. */
export type AsciiFrame = {
  cols: number;
  rows: number;
  /** Czas animacji w sekundach. */
  time: number;
  /** Kursor w znakach; `at` = czas (s) ostatniego ruchu, -1 = jeszcze nie było. */
  pointer: { x: number; y: number; at: number };
  base: string[];
  hot: string[];
};

export type AsciiProgram = {
  fps: number;
  draw: (f: AsciiFrame) => void;
};

/**
 * Animowane tło ASCII dla całego pierwszego ekranu (za nagłówkiem i hero).
 * Dwie warstwy tekstu (szara i pomarańczowa) aktualizowane bezpośrednio w DOM.
 * Kursor czytany z `.hero-fold`. Pauza poza ekranem i w ukrytej karcie; „ogranicz ruch” = jedna klatka.
 */
export function AsciiBackdrop({
  program,
  baseColor = "#CFC8BC",
  hotColor = "#FF4D00",
}: {
  program: AsciiProgram;
  baseColor?: string;
  hotColor?: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const baseRef = useRef<HTMLPreElement>(null);
  const hotRef = useRef<HTMLPreElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current!;
    const basePre = baseRef.current!;
    const hotPre = hotRef.current!;
    const host = (wrap.closest(".hero-fold") as HTMLElement | null) ?? wrap.parentElement ?? wrap;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let charW = 7.2;
    const frame: AsciiFrame = { cols: 0, rows: 0, time: 0, pointer: { x: -999, y: -999, at: -1 }, base: [], hot: [] };

    const measure = () => {
      const probe = document.createElement("span");
      probe.textContent = "M".repeat(100);
      probe.style.cssText = "position:absolute;visibility:hidden;white-space:pre;font:inherit";
      basePre.appendChild(probe);
      charW = probe.getBoundingClientRect().width / 100 || 7.2;
      probe.remove();
      frame.cols = Math.ceil(wrap.clientWidth / charW) + 1;
      frame.rows = Math.ceil(wrap.clientHeight / LINE_H) + 1;
    };

    const render = () => {
      program.draw(frame);
      basePre.textContent = frame.base.join("\n");
      hotPre.textContent = frame.hot.join("\n");
    };

    const onPointer = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      frame.pointer = { x: (e.clientX - rect.left) / charW, y: (e.clientY - rect.top) / LINE_H, at: frame.time };
    };
    host.addEventListener("pointermove", onPointer);
    host.addEventListener("pointerdown", onPointer);

    const ro = new ResizeObserver(() => {
      measure();
      render();
    });
    ro.observe(wrap);

    let visible = true;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    io.observe(wrap);

    measure();
    render();
    const step = 1 / program.fps;
    const timer = reduce
      ? 0
      : window.setInterval(() => {
          if (!visible || document.hidden) return;
          frame.time += step;
          render();
        }, 1000 / program.fps);

    return () => {
      window.clearInterval(timer);
      host.removeEventListener("pointermove", onPointer);
      host.removeEventListener("pointerdown", onPointer);
      ro.disconnect();
      io.disconnect();
    };
  }, [program]);

  const pre = "absolute inset-0 m-0 overflow-hidden whitespace-pre font-mono text-[12px] leading-[15px] select-none";
  return (
    <div ref={wrapRef} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <pre ref={baseRef} className={`${pre} font-normal`} style={{ color: baseColor }} />
      <pre ref={hotRef} className={`${pre} font-bold`} style={{ color: hotColor }} />
    </div>
  );
}

/** Płynne przejście 0→1 między a i b. */
export const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
