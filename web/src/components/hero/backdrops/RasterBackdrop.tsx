"use client";

import { useEffect, useRef } from "react";

const GAP = 12; // px – odstęp kropek
const LENS_R = 150; // px – promień „lupy” pod kursorem
const BASE = [205, 198, 186]; // #CDC6BA – zwykłe kropki
const HOT = [255, 77, 0]; // #FF4D00 – kropki pod lupą

/**
 * D · Raster: siatka kropek jak druk rastrowy. Przy krawędziach kropki są większe (winieta rastrowa),
 * pod kursorem rosną, robią się pomarańczowe i lekko „wypychają” na zewnątrz jak pod lupą.
 * Bez ruchu myszy lupa sama wędruje. Canvas: siatka rysowana raz, w każdej klatce tylko kropki pod lupą.
 */
export function RasterBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const fold = (canvas.closest(".hero-fold") as HTMLElement | null) ?? canvas.parentElement!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const baseLayer = document.createElement("canvas");
    const bctx = baseLayer.getContext("2d")!;

    let W = 0;
    let H = 0;
    let dpr = 1;
    let pointer = { x: 0, y: 0, at: -1 };
    let lens = { x: -999, y: -999 };
    let raf = 0;
    let visible = true;
    const start = performance.now();

    const edge = (x: number, y: number) => {
      const nx = (x / W - 0.5) / 0.5;
      const ny = (y / H - 0.46) / 0.46;
      const d = Math.sqrt(nx * nx * 0.9 + ny * ny);
      return Math.min(1, Math.max(0, (d - 0.35) / 0.65));
    };
    const baseRadius = (x: number, y: number) => 0.7 + edge(x, y) * 1.3;

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      W = r.width;
      H = r.height;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      for (const c of [canvas, baseLayer]) {
        c.width = Math.round(W * dpr);
        c.height = Math.round(H * dpr);
      }
      bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bctx.clearRect(0, 0, W, H);
      bctx.fillStyle = `rgb(${BASE.join(",")})`;
      for (let y = GAP / 2; y < H; y += GAP) {
        for (let x = GAP / 2; x < W; x += GAP) {
          bctx.beginPath();
          bctx.arc(x, y, baseRadius(x, y), 0, Math.PI * 2);
          bctx.fill();
        }
      }
      draw();
    };

    const draw = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(baseLayer, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (lens.x < -500) return;
      // Kropki pod lupą: najpierw zamalowujemy ich bazową wersję, potem rysujemy powiększoną.
      const x0 = Math.floor((lens.x - LENS_R) / GAP) * GAP + GAP / 2;
      const y0 = Math.floor((lens.y - LENS_R) / GAP) * GAP + GAP / 2;
      ctx.fillStyle = "#F4F2ED";
      for (let y = y0; y <= lens.y + LENS_R; y += GAP) {
        for (let x = x0; x <= lens.x + LENS_R; x += GAP) {
          if (Math.hypot(x - lens.x, y - lens.y) < LENS_R) ctx.fillRect(x - 2.5, y - 2.5, 5, 5);
        }
      }
      for (let y = y0; y <= lens.y + LENS_R; y += GAP) {
        for (let x = x0; x <= lens.x + LENS_R; x += GAP) {
          const dx = x - lens.x;
          const dy = y - lens.y;
          const d = Math.hypot(dx, dy);
          if (d >= LENS_R) continue;
          const k = 1 - d / LENS_R;
          const e = k * k * (3 - 2 * k);
          const push = e * 7; // wypchnięcie na zewnątrz
          const px = x + (d > 0 ? (dx / d) * push : 0);
          const py = y + (d > 0 ? (dy / d) * push : 0);
          const c = BASE.map((b, i) => Math.round(b + (HOT[i] - b) * Math.min(1, e * 1.4)));
          ctx.fillStyle = `rgb(${c.join(",")})`;
          ctx.beginPath();
          ctx.arc(px, py, baseRadius(x, y) + e * 4.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!visible || document.hidden) return;
      const t = (performance.now() - start) / 1000;
      const idle = pointer.at < 0 || t - pointer.at > 2.5;
      const target = idle
        ? { x: W * (0.5 + 0.4 * Math.sin(t * 0.32)), y: H * (0.55 + 0.32 * Math.sin(t * 0.23 + 1)) }
        : { x: pointer.x, y: pointer.y };
      // Lupa płynnie dogania cel.
      if (lens.x < -500) lens = { ...target };
      lens.x += (target.x - lens.x) * 0.14;
      lens.y += (target.y - lens.y) * 0.14;
      draw();
    };

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer = { x: e.clientX - r.left, y: e.clientY - r.top, at: (performance.now() - start) / 1000 };
    };
    fold.addEventListener("pointermove", onMove);

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([en]) => (visible = en.isIntersecting));
    io.observe(canvas);
    resize();
    if (!reduce) raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      fold.removeEventListener("pointermove", onMove);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
