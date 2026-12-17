"use client";

import { useEffect, useRef, type PointerEvent, type RefObject } from "react";
import { clamp01, computePhotoScrollProgress, easeStep, FLOW_TILT_TAN, type TileOrigin } from "./flowScroll";

export type FlowPhotoProps = {
  src: string;
  alt: string;
  name: string;
  origin: TileOrigin;
  index: number;
  eager?: boolean;
  replayKey?: number;
};

type DrawCallback = (
  ctx: CanvasRenderingContext2D,
  bw: number,
  bh: number,
  dpr: number,
  now: number,
  dt: number,
  visible: boolean
) => boolean;

/**
 * Wspólny kontroler cyklu życia dla animowanych płócien 2D na portretach:
 * obsługuje resize z DPR, obserwację widoczności, scroll, prefers-reduced-motion i zatrzymywanie rAF w bezruchu.
 */
function useFlowCanvas({
  onDraw,
  animateInitially = false,
}: {
  onDraw: DrawCallback;
  animateInitially?: boolean;
}) {
  const figureRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wakeRef = useRef<(() => void) | null>(null);
  const drawRef = useRef<DrawCallback>(onDraw);

  useEffect(() => {
    drawRef.current = onDraw;
  }, [onDraw]);

  useEffect(() => {
    const figure = figureRef.current;
    const canvas = canvasRef.current;
    if (!figure || !canvas) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let bw = 0;
    let bh = 0;
    let dpr = 1;
    let rafId = 0;
    let visible = true;
    let lastTime = performance.now();

    const runFrame = (now: number) => {
      const dt = Math.max(1, now - lastTime);
      lastTime = now;
      if (!bw || !bh) return false;

      const keepGoing = drawRef.current(ctx, bw, bh, dpr, now, dt, visible);
      if (!canvas.dataset.ready) {
        canvas.dataset.ready = "true";
      }
      return keepGoing;
    };

    const tick = (now: number) => {
      rafId = 0;
      if (document.hidden) return;
      if (runFrame(now)) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const wake = () => {
      if (!rafId && !document.hidden) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };
    wakeRef.current = wake;

    const resize = () => {
      const rect = figure.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextBw = Math.max(1, Math.round(rect.width * dpr));
      const nextBh = Math.max(1, Math.round(rect.height * dpr));
      if (nextBw !== bw || nextBh !== bh) {
        bw = nextBw;
        bh = nextBh;
        canvas.width = bw;
        canvas.height = bh;
      }
      if (runFrame(performance.now())) wake();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(figure);

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
        if (visible) wake();
      },
      { threshold: 0.01 }
    );
    io.observe(figure);

    const onScroll = () => wake();
    const onVis = () => {
      if (!document.hidden && visible) wake();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", onVis);

    resize();
    if (animateInitially) wake();

    return () => {
      wakeRef.current = null;
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVis);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [animateInitially]);

  return { figureRef, canvasRef, wakeRef };
}

type HoverWaveInput = { x: number; alpha: number; velX: number };

type PointerState = {
  active: boolean;
  x: number;
  y: number;
  smoothX: number;
  smoothY: number;
  velX: number;
  alpha: number;
};

function createPointerState(): PointerState {
  return { active: false, x: 0.5, y: 0.5, smoothX: 0.5, smoothY: 0.5, velX: 0, alpha: 0 };
}

function handleFlowPointerMove(
  e: PointerEvent<HTMLCanvasElement>,
  pointerRef: RefObject<PointerState>,
  wakeRef: RefObject<(() => void) | null>
) {
  if (e.pointerType === "touch") return;
  const rect = e.currentTarget.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const x = clamp01((e.clientX - rect.left) / rect.width);
  const y = clamp01((e.clientY - rect.top) / rect.height);
  const ptr = pointerRef.current;
  if (!ptr.active) {
    ptr.smoothX = x;
    ptr.smoothY = y;
    ptr.velX = 0;
  }
  ptr.active = true;
  ptr.x = x;
  ptr.y = y;
  wakeRef.current?.();
}

function handleFlowPointerLeave(
  e: PointerEvent<HTMLCanvasElement>,
  pointerRef: RefObject<PointerState>,
  wakeRef: RefObject<(() => void) | null>
) {
  if (e.pointerType === "touch") return;
  pointerRef.current.active = false;
  wakeRef.current?.();
}

function stepPointerState(ptr: PointerState, dt: number) {
  const targetAlpha = ptr.active ? 1 : 0;
  ptr.alpha = easeStep(ptr.alpha, targetAlpha, ptr.active ? 0.24 : 0.16, dt);

  if (ptr.active) {
    const prevSX = ptr.smoothX;
    ptr.smoothX = easeStep(prevSX, ptr.x, 0.24, dt);
    ptr.smoothY = easeStep(ptr.smoothY, ptr.y, 0.24, dt);
    const rawVel = ((ptr.smoothX - prevSX) * (1000 / Math.max(1, dt))) / 2.2;
    const clampedVel = Math.max(-1, Math.min(1, rawVel));
    ptr.velX = easeStep(ptr.velX, clampedVel, 0.22, dt);
    if (ptr.alpha > 0.996) ptr.alpha = 1;
  } else {
    ptr.velX = easeStep(ptr.velX, 0, 0.2, dt);
    if (ptr.alpha < 0.004) {
      ptr.alpha = 0;
      ptr.velX = 0;
    }
  }
}

/** Rysuje wyłącznie górną krzywą fali po przekątnej (do obrysu granicy bez krawędzi bocznych). */
function traceWaveEdge(
  ctx: CanvasRenderingContext2D,
  bw: number,
  bh: number,
  origin: TileOrigin,
  progress: number,
  timeSec: number,
  ampScale: number,
  phaseOffset: number,
  hover?: HoverWaveInput
) {
  const steps = 44;
  const slope = (bw / bh) * FLOW_TILT_TAN;
  const diag = -0.1 + progress * (1.2 + slope);
  const amp1 = bh * 0.032 * ampScale;
  const amp2 = bh * 0.015 * ampScale;
  const hasHover = Boolean(hover && hover.alpha > 0.004);
  const hoverFocusX = hover ? clamp01(hover.x + hover.velX * 0.04) : 0.5;
  const hoverAlpha = hover ? hover.alpha : 0;

  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = t * bw;
    const nx = origin === "top-right" ? 1 - t : t;
    const baseY = bh * (diag - nx * slope);
    const wave =
      Math.sin(t * 5.4 + timeSec * 2.4 + phaseOffset) * amp1 +
      Math.cos(t * 9.2 - timeSec * 1.7 + phaseOffset * 1.6) * amp2;
    let hoverRipple = 0;
    if (hasHover) {
      const dx = t - hoverFocusX;
      const bell = Math.exp(-(dx * dx) / (2 * 0.22 * 0.22));
      hoverRipple = -bh * 0.042 * bell * hoverAlpha * ampScale;
    }
    const y = baseY + wave + hoverRipple;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
}

/** Rysuje zamknięty wielokąt fali do wypełnienia lub maskowania (clip). */
function buildWavePolygon(
  ctx: CanvasRenderingContext2D,
  bw: number,
  bh: number,
  dpr: number,
  origin: TileOrigin,
  progress: number,
  timeSec: number,
  ampScale: number,
  phaseOffset: number,
  hover?: HoverWaveInput
) {
  traceWaveEdge(ctx, bw, bh, origin, progress, timeSec, ampScale, phaseOffset, hover);
  ctx.lineTo(bw + 2 * dpr, bh + 4 * dpr);
  ctx.lineTo(-2 * dpr, bh + 4 * dpr);
  ctx.closePath();
}

/* =========================================================
   5B · FALA FLOW (3-warstwowa błękitna fala + fala u dołu na hover)
   ========================================================= */

const WAVE_LAYERS = [
  { color: "#3b8eff", lead: 0, amp: 1.15, phase: 0.2 },
  { color: "#0a6aff", lead: 0.075, amp: 0.95, phase: 1.45 },
  { color: "#0862ec", lead: 0.145, amp: 0.8, phase: 2.7 },
] as const;

function FlowWaveInner({
  src,
  alt,
  name,
  origin,
  index,
  eager = false,
  sweepOnMount = false,
}: Omit<FlowPhotoProps, "replayKey"> & { sweepOnMount?: boolean }) {
  const displayRef = useRef(0);
  const pointerRef = useRef<PointerState>(createPointerState());
  const mountRef = useRef(0);

  const { figureRef, canvasRef, wakeRef } = useFlowCanvas({
    animateInitially: sweepOnMount,
    onDraw: (ctx, bw, bh, dpr, now, dt) => {
      if (!mountRef.current) mountRef.current = now;
      const figure = figureRef.current;
      if (!figure) return false;

      const target = computePhotoScrollProgress(figure, index, sweepOnMount, mountRef.current);
      const prev = displayRef.current;
      const movingScroll = Math.abs(target - prev) > 0.002;
      displayRef.current = movingScroll ? easeStep(prev, target, 0.17, dt) : target;

      const ptr = pointerRef.current;
      stepPointerState(ptr, dt);

      const p = displayRef.current;
      const timeSec = now * 0.001;
      const revealBlend = clamp01((p - 0.9) / 0.1);

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, bw, bh);

      // 3 warstwowe kurtyny falowe podczas scrolla (znikają przy p >= 0.996)
      if (p < 0.996) {
        const scrollHover: HoverWaveInput = {
          x: ptr.smoothX,
          alpha: ptr.alpha * (1 - revealBlend),
          velX: ptr.velX,
        };
        for (const layer of WAVE_LAYERS) {
          const lp = clamp01((p - layer.lead) / (1 - layer.lead));
          if (lp >= 0.998) continue;
          buildWavePolygon(ctx, bw, bh, dpr, origin, lp, timeSec, layer.amp, layer.phase, scrollHover);
          ctx.fillStyle = layer.color;
          ctx.fill();
        }
      }

      // 3-warstwowa dolna fala Flow reagująca na kursor na odsłoniętym portrecie
      const hoverStrength = ptr.alpha * revealBlend;
      if (hoverStrength > 0.004) {
        const steps = 44;
        const yBias = 0.72 + 0.36 * ptr.smoothY;

        for (let r = 0; r < WAVE_LAYERS.length; r++) {
          const layer = WAVE_LAYERS[r];
          const depthScale = 1 - r * 0.24;
          const layerX = clamp01(ptr.smoothX - ptr.velX * (r * 0.045));

          ctx.beginPath();
          for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            const x = -2 * dpr + t * (bw + 4 * dpr);
            const dx = t - layerX;
            const bell = Math.exp(-(dx * dx) / (2 * 0.21 * 0.21));
            const baseTilt = (origin === "top-right" ? 1 - t : t) * bh * 0.024 * depthScale;
            const ripple = Math.sin(t * 7.0 - timeSec * 2.8 + layer.phase) * bh * 0.008 * depthScale;
            const lift =
              (bh * 0.02 * depthScale + bh * 0.095 * bell * yBias * depthScale + baseTilt + ripple) * hoverStrength;
            const y = bh - Math.max(0, lift);
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.lineTo(bw + 2 * dpr, bh + 4 * dpr);
          ctx.lineTo(-2 * dpr, bh + 4 * dpr);
          ctx.closePath();
          ctx.fillStyle = layer.color;
          ctx.fill();
        }
      }

      return movingScroll || (sweepOnMount && now - mountRef.current < 840) || ptr.active || ptr.alpha > 0.004;
    },
  });

  return (
    <figure ref={figureRef} className="on-portrait on-tileFigure on-flowFigure" data-member={name}>
      {/* eslint-disable-next-line @next/next/no-img-element -- portrety lokalne 2:3 */}
      <img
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
        onPointerEnter={(e) => handleFlowPointerMove(e, pointerRef, wakeRef)}
        onPointerMove={(e) => handleFlowPointerMove(e, pointerRef, wakeRef)}
        onPointerLeave={(e) => handleFlowPointerLeave(e, pointerRef, wakeRef)}
        onPointerCancel={(e) => handleFlowPointerLeave(e, pointerRef, wakeRef)}
        aria-hidden="true"
      />
    </figure>
  );
}

export function FlowWavePhoto({ replayKey = 0, ...rest }: FlowPhotoProps) {
  return <FlowWaveInner key={replayKey} sweepOnMount={replayKey > 0} {...rest} />;
}

/* =========================================================
   5C · PASMA FLOW (18 pionowych wstęg + kinetyczna fala u dołu na hover)
   ========================================================= */

const STRIP_COUNT = 18;

function FlowStripsInner({
  src,
  alt,
  name,
  origin,
  index,
  eager = false,
  sweepOnMount = false,
}: Omit<FlowPhotoProps, "replayKey"> & { sweepOnMount?: boolean }) {
  const stripPosRef = useRef(new Float32Array(STRIP_COUNT));
  const stripHoverRef = useRef(new Float32Array(STRIP_COUNT));
  const pointerRef = useRef<PointerState>(createPointerState());
  const mountRef = useRef(0);

  const { figureRef, canvasRef, wakeRef } = useFlowCanvas({
    animateInitially: sweepOnMount,
    onDraw: (ctx, bw, bh, dpr, now, dt) => {
      if (!mountRef.current) mountRef.current = now;
      const figure = figureRef.current;
      if (!figure) return false;

      const progress = computePhotoScrollProgress(figure, index, sweepOnMount, mountRef.current);
      const stripPos = stripPosRef.current;
      const stripHover = stripHoverRef.current;

      const ptr = pointerRef.current;
      stepPointerState(ptr, dt);

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, bw, bh);

      let moving = (sweepOnMount && now - mountRef.current < 840) || ptr.active || ptr.alpha > 0.004;

      const STRIP_STAGGER = 0.155;
      const yBias = 0.76 + 0.34 * ptr.smoothY;
      const lipHeight = Math.max(2, Math.round(2.5 * dpr));

      for (let i = 0; i < STRIP_COUNT; i++) {
        const d = origin === "top-right" ? (STRIP_COUNT - 1 - i) / (STRIP_COUNT - 1) : i / (STRIP_COUNT - 1);
        const targetPos = clamp01((progress - d * STRIP_STAGGER) / (1 - STRIP_STAGGER));
        const prevPos = stripPos[i];

        if (Math.abs(targetPos - prevPos) > 0.004) {
          stripPos[i] = easeStep(prevPos, targetPos, 0.2, dt);
          moving = true;
        } else {
          stripPos[i] = targetPos;
        }

        const stripCenter = (i + 0.5) / STRIP_COUNT;
        const dist = Math.abs(stripCenter - ptr.smoothX) * STRIP_COUNT;
        const bell = Math.exp(-(dist * dist) / (2 * 2.1 * 2.1));
        const targetLift = ptr.alpha * (0.016 + 0.11 * bell * yBias);
        const prevLift = stripHover[i];

        if (Math.abs(targetLift - prevLift) > 0.0005) {
          stripHover[i] = easeStep(prevLift, targetLift, 0.22, dt);
          moving = true;
        } else {
          stripHover[i] = targetLift;
        }
        if (targetLift === 0 && stripHover[i] < 0.002) {
          stripHover[i] = 0;
        }

        const pos = stripPos[i];
        const px0 = Math.round((i * bw) / STRIP_COUNT);
        const px1 = Math.round(((i + 1) * bw) / STRIP_COUNT);
        const pw = px1 - px0;
        if (pw <= 0) continue;

        if (pos < 0.996) {
          const liftScale = pos > 0.85 ? 0.45 + 0.55 * clamp01((pos - 0.85) / 0.146) : 0.45;
          const effectivePos = clamp01(pos - stripHover[i] * liftScale);
          const topY = Math.round(bh * effectivePos);
          const ch = bh - topY;
          if (ch > 0) {
            ctx.fillStyle = i % 2 === 0 ? "#0a6aff" : "#0862ec";
            ctx.fillRect(px0, topY, pw, ch);
            if (effectivePos > 0.005) {
              ctx.fillStyle = "#4d94ff";
              ctx.fillRect(px0, topY, pw, Math.min(ch, lipHeight));
            }
          }
        } else if (stripHover[i] > 0.002) {
          const liftH = Math.round(bh * stripHover[i]);
          if (liftH > 0) {
            const topY = bh - liftH;
            ctx.fillStyle = i % 2 === 0 ? "#0a6aff" : "#0862ec";
            ctx.fillRect(px0, topY, pw, liftH);
            ctx.fillStyle = "#4d94ff";
            ctx.fillRect(px0, topY, pw, Math.min(liftH, lipHeight));
          }
        }
      }

      return moving;
    },
  });

  return (
    <figure ref={figureRef} className="on-portrait on-tileFigure on-flowFigure" data-member={name}>
      {/* eslint-disable-next-line @next/next/no-img-element -- portrety lokalne 2:3 */}
      <img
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
        onPointerEnter={(e) => handleFlowPointerMove(e, pointerRef, wakeRef)}
        onPointerMove={(e) => handleFlowPointerMove(e, pointerRef, wakeRef)}
        onPointerLeave={(e) => handleFlowPointerLeave(e, pointerRef, wakeRef)}
        onPointerCancel={(e) => handleFlowPointerLeave(e, pointerRef, wakeRef)}
        aria-hidden="true"
      />
    </figure>
  );
}

export function FlowStripsPhoto({ replayKey = 0, ...rest }: FlowPhotoProps) {
  return <FlowStripsInner key={replayKey} sweepOnMount={replayKey > 0} {...rest} />;
}

/* =========================================================
   5D · STRUMIENIE (Tafla z liniami prądu + dolna fala strumieni i opływ kursora)
   ========================================================= */

const STREAM_LINES = 20;

function drawStreamLines(
  ctx: CanvasRenderingContext2D,
  bw: number,
  bh: number,
  dpr: number,
  origin: TileOrigin,
  timeSec: number,
  ptr: PointerState
) {
  const grad = ctx.createLinearGradient(0, 0, bw, bh);
  grad.addColorStop(0, "#0a6aff");
  grad.addColorStop(1, "#0862ec");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, bw, bh);

  const diagSlope = (origin === "top-right" ? -1 : 1) * bw * FLOW_TILT_TAN;
  const cx = ptr.smoothX * bw;
  const cy = ptr.smoothY * bh;
  const sigma = 46 * dpr;
  const invTwoSigma2 = 1 / (2 * sigma * sigma);
  const hasPointer = ptr.alpha > 0.004;

  ctx.lineCap = "round";
  for (let l = -2; l <= STREAM_LINES + 1; l++) {
    const k = (l + 0.5) / STREAM_LINES;
    const isHighlight = (((l % 3) + 3) % 3) === 1;
    ctx.strokeStyle = isHighlight ? "rgba(255, 255, 255, 0.28)" : "rgba(147, 197, 253, 0.24)";
    ctx.lineWidth = (isHighlight ? 1.7 : 1.05) * dpr;

    ctx.beginPath();
    const segs = 28;
    for (let s = 0; s <= segs; s++) {
      const u = s / segs;
      const x = -16 * dpr + u * (bw + 32 * dpr);
      const yBase = k * bh + (u - 0.5) * diagSlope;
      const ripple =
        Math.sin(u * 4.5 - timeSec * 1.85 + l * 0.65) * 14 * dpr +
        Math.cos(u * 2.4 + timeSec * 1.15 - l * 0.4) * 7 * dpr;
      let y = yBase + ripple;
      if (hasPointer) {
        const ddx = x - cx;
        const ddy = y - cy;
        const influence = Math.exp(-(ddx * ddx + ddy * ddy) * invTwoSigma2);
        y += ddy * influence * 0.72 * ptr.alpha;
      }
      if (s === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

function traceBottomStreamCrest(
  ctx: CanvasRenderingContext2D,
  bw: number,
  bh: number,
  origin: TileOrigin,
  timeSec: number,
  ptr: PointerState,
  hoverStrength: number
) {
  const steps = 44;
  const peakX = clamp01(ptr.smoothX + ptr.velX * 0.045);
  const yBias = 0.75 + 0.35 * ptr.smoothY;

  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = t * bw;
    const nx = origin === "top-right" ? 1 - t : t;
    const dx = t - peakX;
    const bell = Math.exp(-(dx * dx) / (2 * 0.23 * 0.23));
    const tilt = nx * bw * FLOW_TILT_TAN * 0.14;
    const wave =
      Math.sin(t * 5.6 - timeSec * 2.5 + 0.7) * (bh * 0.0085) +
      Math.cos(t * 9.0 + timeSec * 1.6) * (bh * 0.004);
    const lift = (bh * 0.024 + bh * 0.105 * bell * yBias + tilt + wave) * hoverStrength;
    const y = bh - Math.max(0, lift);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
}

function FlowStreamInner({
  src,
  alt,
  name,
  origin,
  index,
  eager = false,
  sweepOnMount = false,
}: Omit<FlowPhotoProps, "replayKey"> & { sweepOnMount?: boolean }) {
  const displayRef = useRef(0);
  const pointerRef = useRef<PointerState>(createPointerState());
  const mountRef = useRef(0);

  const { figureRef, canvasRef, wakeRef } = useFlowCanvas({
    animateInitially: true,
    onDraw: (ctx, bw, bh, dpr, now, dt, visible) => {
      if (!mountRef.current) mountRef.current = now;
      const figure = figureRef.current;
      if (!figure) return false;

      const target = computePhotoScrollProgress(figure, index, sweepOnMount, mountRef.current);
      const prev = displayRef.current;
      const movingScroll = Math.abs(target - prev) > 0.002;
      displayRef.current = movingScroll ? easeStep(prev, target, 0.16, dt) : target;

      const p = displayRef.current;
      const timeSec = now * 0.001;
      const revealBlend = clamp01((p - 0.92) / 0.08);

      const ptr = pointerRef.current;
      stepPointerState(ptr, dt);

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, bw, bh);

      const sheetVisible = p < 0.996;

      if (sheetVisible) {
        const scrollHover: HoverWaveInput = {
          x: ptr.smoothX,
          alpha: ptr.alpha * (1 - revealBlend),
          velX: ptr.velX,
        };
        ctx.save();
        buildWavePolygon(ctx, bw, bh, dpr, origin, p, timeSec, 0.85, 0.7, scrollHover);
        ctx.clip();
        drawStreamLines(ctx, bw, bh, dpr, origin, timeSec, ptr);
        ctx.restore();

        // Subtelny świetlisty grzbiet fali na granicy odsłaniania
        if (p > 0.01) {
          traceWaveEdge(ctx, bw, bh, origin, p, timeSec, 0.85, 0.7, scrollHover);
          ctx.strokeStyle = "#4d94ff";
          ctx.lineWidth = 2.4 * dpr;
          ctx.stroke();
        }
      }

      // Dolny grzbiet strumieni Flow reagujący na kursor na odsłoniętym portrecie
      const hoverStrength = ptr.alpha * revealBlend;
      if (hoverStrength > 0.004) {
        ctx.save();
        traceBottomStreamCrest(ctx, bw, bh, origin, timeSec, ptr, hoverStrength);
        ctx.lineTo(bw + 2 * dpr, bh + 4 * dpr);
        ctx.lineTo(-2 * dpr, bh + 4 * dpr);
        ctx.closePath();
        ctx.clip();
        drawStreamLines(ctx, bw, bh, dpr, origin, timeSec, ptr);
        ctx.restore();

        traceBottomStreamCrest(ctx, bw, bh, origin, timeSec, ptr, hoverStrength);
        ctx.strokeStyle = "#4d94ff";
        ctx.lineWidth = 2.4 * dpr;
        ctx.stroke();
      }

      return (
        movingScroll ||
        (sweepOnMount && now - mountRef.current < 840) ||
        (visible && sheetVisible) ||
        ptr.active ||
        ptr.alpha > 0.004
      );
    },
  });

  return (
    <figure ref={figureRef} className="on-portrait on-tileFigure on-flowFigure" data-member={name}>
      {/* eslint-disable-next-line @next/next/no-img-element -- portrety lokalne 2:3 */}
      <img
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
        onPointerEnter={(e) => handleFlowPointerMove(e, pointerRef, wakeRef)}
        onPointerMove={(e) => handleFlowPointerMove(e, pointerRef, wakeRef)}
        onPointerLeave={(e) => handleFlowPointerLeave(e, pointerRef, wakeRef)}
        onPointerCancel={(e) => handleFlowPointerLeave(e, pointerRef, wakeRef)}
        aria-hidden="true"
      />
    </figure>
  );
}

export function FlowStreamPhoto({ replayKey = 0, ...rest }: FlowPhotoProps) {
  return <FlowStreamInner key={replayKey} sweepOnMount={replayKey > 0} {...rest} />;
}
