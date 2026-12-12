"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { createGlassRenderer, type GlassPalette, type GlassSettings } from "./renderGlassTiles";

/**
 * Wzór „szklane kostki” (renderGlassTiles.ts) jako element strony: canvas na całym polu rodzica.
 * Przerysowuje się po zmianie rozmiaru i ustawień (najwyżej raz na klatkę). Zanim zadziała JavaScript, pole ma
 * kolor tła palety. Obraz jest statyczny – nic się nie animuje, więc „ogranicz ruch” niczego tu nie zmienia.
 */
export function GlassTiles({
  palette,
  settings,
  className,
  style,
}: {
  palette: GlassPalette;
  settings: GlassSettings;
  className?: string;
  style?: CSSProperties;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const renderRef = useRef<ReturnType<typeof createGlassRenderer> | null>(null);
  const propsRef = useRef({ palette, settings });
  const drawRef = useRef<() => void>(() => {});

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    renderRef.current ??= createGlassRenderer();
    let frame = 0;
    const draw = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const { width, height } = wrap.getBoundingClientRect();
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        renderRef.current?.(canvas, width, height, dpr, propsRef.current.palette, propsRef.current.settings);
      });
    };
    drawRef.current = draw;
    const ro = new ResizeObserver(draw);
    ro.observe(wrap);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    propsRef.current = { palette, settings };
    drawRef.current();
  }, [palette, settings]);

  return (
    <div ref={wrapRef} className={className} style={{ position: "relative", overflow: "hidden", background: palette.bg, ...style }}>
      <canvas ref={canvasRef} aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }} />
    </div>
  );
}
