"use client";

import { useEffect, useMemo, useRef, type PointerEvent } from "react";
import { clamp01, computePhotoScrollProgress, easeStep, FLOW_TILT_TAN, type TileOrigin } from "./flowScroll";

const COLS = 26;
const ROWS = 39;
const TOTAL_TILES = COLS * ROWS;
const HOVER_RADIUS = 1.55;
const HOVER_HOLD_MS = 280;

type FlipTilePhotoProps = {
  src: string;
  alt: string;
  name: string;
  origin: TileOrigin;
  index: number;
  eager?: boolean;
  replayKey?: number;
};

type TileMeta = {
  index: number;
  row: number;
  col: number;
  altTone: boolean;
  jitter: number;
};

const TILE_META: TileMeta[] = Array.from({ length: TOTAL_TILES }, (_, index) => {
  const row = Math.floor(index / COLS);
  const col = index % COLS;
  return {
    index,
    row,
    col,
    altTone: (row + col) % 2 === 1,
    jitter: (((row * 31 + col * 17) % 11) / 11 - 0.5) * 0.04,
  };
});

function buildDiagonalDistances(origin: TileOrigin): Float32Array {
  const out = new Float32Array(TOTAL_TILES);
  const maxSteps = (COLS - 1) * FLOW_TILT_TAN + (ROWS - 1);
  for (const t of TILE_META) {
    const cx = origin === "top-right" ? COLS - 1 - t.col : t.col;
    const base = (cx * FLOW_TILT_TAN + t.row) / maxSteps;
    out[t.index] = clamp01(base + t.jitter);
  }
  return out;
}

function FlipTileCanvasInner({
  src,
  alt,
  name,
  origin,
  index,
  eager = false,
  sweepOnMount = false,
}: Omit<FlipTilePhotoProps, "replayKey"> & { sweepOnMount?: boolean }) {
  const figureRef = useRef<HTMLElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const distances = useMemo(() => buildDiagonalDistances(origin), [origin]);
  const scrollAngleRef = useRef<Float32Array | null>(null);
  const hoverBlendRef = useRef<Float32Array | null>(null);
  const hoverUntilRef = useRef<Float64Array | null>(null);
  const wakeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const figure = figureRef.current;
    const img = imgRef.current;
    const canvas = canvasRef.current;
    if (!figure || !img || !canvas) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const scrollAngle = new Float32Array(TOTAL_TILES);
    const hoverBlend = new Float32Array(TOTAL_TILES);
    const hoverUntil = new Float64Array(TOTAL_TILES);
    scrollAngleRef.current = scrollAngle;
    hoverBlendRef.current = hoverBlend;
    hoverUntilRef.current = hoverUntil;

    let bw = 0;
    let bh = 0;
    let rafId = 0;
    let lastTime = performance.now();
    const mountTime = lastTime;

    const drawFrame = (now: number) => {
      const dt = Math.max(1, now - lastTime);
      lastTime = now;

      if (!bw || !bh) return false;

      const progress = computePhotoScrollProgress(figure, index, sweepOnMount, mountTime);
      const imgReady = img.complete && img.naturalWidth > 0 && img.naturalHeight > 0;
      const iw = img.naturalWidth || 600;
      const ih = img.naturalHeight || 900;
      const scale = Math.max(bw / iw, bh / ih);
      const rw = iw * scale;
      const rh = ih * scale;
      const offsetX = (bw - rw) * 0.5;
      const offsetY = (bh - rh) * 0.15;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, bw, bh);

      let moving = sweepOnMount && now - mountTime < 840;

      for (let i = 0; i < TOTAL_TILES; i++) {
        const tile = TILE_META[i];
        const threshold = 0.015 + distances[i] * 0.97;
        const targetScroll = progress > threshold ? 1 : 0;
        const prevScroll = scrollAngle[i];

        if (Math.abs(targetScroll - prevScroll) > 0.008) {
          scrollAngle[i] = easeStep(prevScroll, targetScroll, 0.22, dt);
          moving = true;
        } else {
          scrollAngle[i] = targetScroll;
        }

        const isHoverActive = now < hoverUntil[i];
        const targetHover = isHoverActive ? 1 : 0;
        const prevHover = hoverBlend[i];

        if (isHoverActive || Math.abs(targetHover - prevHover) > 0.002) {
          hoverBlend[i] = easeStep(prevHover, targetHover, isHoverActive ? 0.34 : 0.14, dt);
          moving = true;
        } else {
          hoverBlend[i] = targetHover;
        }

        const effective = clamp01(scrollAngle[i] * (1 - hoverBlend[i]));

        // Gdy kafelek jest w pełni odwrócony, nie rysujemy nic – widać czysty <img> pod spodem bez żadnych linii
        if (effective >= 0.995) continue;

        const px0 = Math.round((tile.col * bw) / COLS);
        const px1 = Math.round(((tile.col + 1) * bw) / COLS);
        const py0 = Math.round((tile.row * bh) / ROWS);
        const py1 = Math.round(((tile.row + 1) * bh) / ROWS);
        const pw = px1 - px0;
        const ph = py1 - py0;
        if (pw <= 0 || ph <= 0) continue;

        if (effective <= 0.005) {
          ctx.fillStyle = tile.altTone ? "#0862ec" : "#0a6aff";
          ctx.fillRect(px0, py0, pw, ph);
          continue;
        }

        // Klatka pośrednia obrotu 3D wokół osi Y
        ctx.fillStyle = "#f4f7fc";
        ctx.fillRect(px0, py0, pw, ph);

        const c = Math.cos(effective * Math.PI);
        if (c >= 0) {
          const drawW = Math.max(1, pw * c);
          const drawX = px0 + (pw - drawW) * 0.5;
          ctx.fillStyle = tile.altTone ? "#0862ec" : "#0a6aff";
          ctx.fillRect(drawX, py0, drawW, ph);
          if (c < 0.92) {
            ctx.fillStyle = `rgba(11, 15, 25, ${((1 - c) * 0.16).toFixed(3)})`;
            ctx.fillRect(drawX, py0, drawW, ph);
          }
        } else {
          const drawW = Math.max(1, pw * -c);
          const drawX = px0 + (pw - drawW) * 0.5;
          if (imgReady) {
            const sx = (px0 - offsetX) / scale;
            const sy = (py0 - offsetY) / scale;
            const sw = pw / scale;
            const sh = ph / scale;
            ctx.drawImage(img, sx, sy, sw, sh, drawX, py0, drawW, ph);
          } else {
            ctx.fillStyle = "#e9eff8";
            ctx.fillRect(drawX, py0, drawW, ph);
          }
          if (c > -0.94) {
            ctx.fillStyle = `rgba(11, 15, 25, ${((1 + c) * 0.22).toFixed(3)})`;
            ctx.fillRect(drawX, py0, drawW, ph);
          }
        }
      }

      if (!canvas.dataset.ready) {
        canvas.dataset.ready = "true";
      }

      return moving;
    };

    const tick = (now: number) => {
      rafId = 0;
      const keepGoing = drawFrame(now);
      if (keepGoing) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const wake = () => {
      if (!rafId) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };
    wakeRef.current = wake;

    const resize = () => {
      const rect = figure.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextBw = Math.max(1, Math.round(rect.width * dpr));
      const nextBh = Math.max(1, Math.round(rect.height * dpr));
      if (nextBw !== bw || nextBh !== bh) {
        bw = nextBw;
        bh = nextBh;
        canvas.width = bw;
        canvas.height = bh;
      }
      if (drawFrame(performance.now())) wake();
    };

    const onScroll = () => wake();
    const onImgLoad = () => {
      if (drawFrame(performance.now())) wake();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(figure);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", resize, { passive: true });
    img.addEventListener("load", onImgLoad);

    resize();
    if (sweepOnMount) wake();

    return () => {
      wakeRef.current = null;
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", resize);
      img.removeEventListener("load", onImgLoad);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [distances, index, sweepOnMount]);

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    const hoverUntil = hoverUntilRef.current;
    const scrollAngle = scrollAngleRef.current;
    const wake = wakeRef.current;
    if (!hoverUntil || !scrollAngle || !wake) return;

    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const col = ((e.clientX - rect.left) / rect.width) * COLS - 0.5;
    const row = ((e.clientY - rect.top) / rect.height) * ROWS - 0.5;
    const until = performance.now() + HOVER_HOLD_MS;

    let hit = false;
    for (let i = 0; i < TOTAL_TILES; i++) {
      if (scrollAngle[i] < 0.08) continue;
      const tile = TILE_META[i];
      if (Math.hypot(tile.col - col, tile.row - row) <= HOVER_RADIUS) {
        hoverUntil[i] = until;
        hit = true;
      }
    }

    if (hit) wake();
  };

  return (
    <figure ref={figureRef} className="on-portrait on-tileFigure" data-member={name}>
      {/* eslint-disable-next-line @next/next/no-img-element -- portrety lokalne 2:3 */}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        width={600}
        height={900}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        className="on-portraitImg"
      />
      <canvas
        ref={canvasRef}
        className="on-tileCanvas"
        onPointerMove={handlePointerMove}
        aria-hidden="true"
      />
    </figure>
  );
}

/**
 * Portret złożony z 26×39 drobnych kwadratowych kafelków 1:1 rysowanych na <canvas>.
 * Przy scrollu w dół odkrywa zdjęcie falą z rogu bliżej krawędzi (prawy górny dla lewych zdjęć,
 * lewy górny dla prawych); przy scrollu w górę kafelki wracają do niebieskiego. Po najechaniu kursorem
 * pobliskie kafelki tymczasowo się odwracają. Brak linii siatki na odsłoniętym zdjęciu.
 */
export function FlipTilePhoto({ replayKey = 0, ...rest }: FlipTilePhotoProps) {
  return <FlipTileCanvasInner key={replayKey} sweepOnMount={replayKey > 0} {...rest} />;
}
