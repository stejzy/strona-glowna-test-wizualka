"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type RefObject,
} from "react";
import type { FaqBgId } from "./data";

export type FaqLogoConfig = {
  x: number;
  y: number;
  size: number;
  rotate: number;
  opacity: number;
};

const FAQ_LOGO_PRESETS: { id: string; label: string; cfg: FaqLogoConfig }[] = [
  { id: "best", label: "Jak /kontakt (4)", cfg: { x: 82, y: 30, size: 620, rotate: 80, opacity: 7 } },
  { id: "bl", label: "Lewy dół", cfg: { x: 10, y: 84, size: 500, rotate: 12, opacity: 6 } },
  { id: "tl", label: "Za tytułem", cfg: { x: 14, y: 26, size: 460, rotate: 340, opacity: 5.5 } },
  { id: "br", label: "Prawy dół", cfg: { x: 90, y: 86, size: 540, rotate: 45, opacity: 6 } },
];

const DEFAULT_FAQ_LOGO = FAQ_LOGO_PRESETS[0].cfg;
const FAQ_LOGO_KEY = "k3flow-faq-logo";
const FAQ_LOGO_EVENT = "k3flow-faq-logo-change";
const DEFAULT_FAQ_RAW = JSON.stringify(DEFAULT_FAQ_LOGO);

function readFaqLogo(): string {
  try {
    const raw = localStorage.getItem(FAQ_LOGO_KEY);
    if (!raw) return DEFAULT_FAQ_RAW;
    const p = JSON.parse(raw) as Partial<FaqLogoConfig>;
    return JSON.stringify({
      x: typeof p.x === "number" ? p.x : DEFAULT_FAQ_LOGO.x,
      y: typeof p.y === "number" ? p.y : DEFAULT_FAQ_LOGO.y,
      size: typeof p.size === "number" ? p.size : DEFAULT_FAQ_LOGO.size,
      rotate: typeof p.rotate === "number" ? p.rotate : DEFAULT_FAQ_LOGO.rotate,
      opacity: typeof p.opacity === "number" ? p.opacity : DEFAULT_FAQ_LOGO.opacity,
    });
  } catch {
    return DEFAULT_FAQ_RAW;
  }
}

function subscribeFaqLogo(onStoreChange: () => void) {
  window.addEventListener(FAQ_LOGO_EVENT, onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener(FAQ_LOGO_EVENT, onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

function sameLogo(a: FaqLogoConfig, b: FaqLogoConfig) {
  return a.x === b.x && a.y === b.y && a.size === b.size && a.rotate === b.rotate && a.opacity === b.opacity;
}

export function useFaqLogoConfig() {
  const raw = useSyncExternalStore(subscribeFaqLogo, readFaqLogo, () => DEFAULT_FAQ_RAW);
  const cfg = JSON.parse(raw) as FaqLogoConfig;

  const save = useCallback((next: FaqLogoConfig) => {
    try {
      localStorage.setItem(FAQ_LOGO_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
    window.dispatchEvent(new Event(FAQ_LOGO_EVENT));
  }, []);

  const patch = useCallback((part: Partial<FaqLogoConfig>) => save({ ...cfg, ...part }), [cfg, save]);

  return { cfg, save, patch };
}

/* ---------- B · Znak K3Flow z paralaksą ---------- */

function FaqLogoBackdrop({
  hostRef,
  cfg,
  dark,
}: {
  hostRef: RefObject<HTMLDivElement | null>;
  cfg: FaqLogoConfig;
  dark: boolean;
}) {
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    const svg = svgRef.current;
    if (!host || !svg) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let tx = 0;
    let ty = 0;
    let tr = 0;
    let cx = 0;
    let cy = 0;
    let cr = 0;
    let raf = 0;

    const tick = () => {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      cr += (tr - cr) * 0.08;
      svg.style.setProperty("--fq-px", `${cx.toFixed(2)}px`);
      svg.style.setProperty("--fq-py", `${cy.toFixed(2)}px`);
      svg.style.setProperty("--fq-pr", `${cr.toFixed(2)}deg`);
      if (Math.abs(tx - cx) > 0.05 || Math.abs(ty - cy) > 0.05 || Math.abs(tr - cr) > 0.05) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = 0;
      }
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      tx = nx * 22;
      ty = ny * 18;
      tr = nx * 7;
      schedule();
    };

    const onLeave = () => {
      tx = 0;
      ty = 0;
      tr = 0;
      schedule();
    };

    host.addEventListener("pointermove", onMove, { passive: true });
    host.addEventListener("pointerleave", onLeave);
    return () => {
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [hostRef]);

  const style: CSSProperties = {
    left: `${cfg.x}%`,
    top: `${cfg.y}%`,
    width: `${cfg.size}px`,
    opacity: cfg.opacity / 100,
    ["--fq-rot" as string]: `${cfg.rotate}deg`,
  };

  return (
    <svg
      ref={svgRef}
      className={`fq-bgLogo ${dark ? "is-dark" : ""}`}
      style={style}
      viewBox="0 0 100 99.6"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M9.17 86.6A46.63 46.63 0 0 1 90.83 86.6L68.31 99.6L54.83 76.25A5.58 5.58 0 0 0 45.17 76.25L31.69 99.6ZM40.83 0A46.63 46.63 0 0 1 0 70.71L0 44.72L26.96 44.72A5.58 5.58 0 0 0 31.79 36.35L18.31 13ZM100 70.71A46.63 46.63 0 0 1 59.17 0L81.69 13L68.21 36.35A5.58 5.58 0 0 0 73.04 44.72L100 44.72Z" />
    </svg>
  );
}

/* ---------- C · Architektoniczne impulsy na liniach ---------- */

function FaqPulseLines({ dark }: { dark: boolean }) {
  return (
    <div className={`fq-bgPulseLayer ${dark ? "is-dark" : ""}`} aria-hidden="true">
      <span className="fq-bgLineH fq-bgLineH1">
        <span className="fq-bgPulseH" />
      </span>
      <span className="fq-bgLineH fq-bgLineH2">
        <span className="fq-bgPulseH fq-bgPulseH2" />
      </span>
      <span className="fq-bgLineV fq-bgLineV1">
        <span className="fq-bgPulseV" />
      </span>
      <span className="fq-bgLineV fq-bgLineV2">
        <span className="fq-bgPulseV fq-bgPulseV2" />
      </span>
      <span className="fq-bgCross fq-bgCross1" />
      <span className="fq-bgCross fq-bgCross2" />
    </div>
  );
}

/* ---------- D · Kinetyczne linie Flow (canvas 2D) ---------- */

function FaqFlowCanvas({
  hostRef,
  dark,
}: {
  hostRef: RefObject<HTMLDivElement | null>;
  dark: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let raf = 0;
    let visible = true;
    const startTime = performance.now();
    const pointer = { tx: 0.5, ty: 0.5, x: 0.5, y: 0.5, active: 0, targetActive: 0 };

    const draw = (now: number) => {
      const t = reduced ? 1.5 : (now - startTime) * 0.0005;
      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;
      pointer.active += (pointer.targetActive - pointer.active) * 0.06;

      ctx.clearRect(0, 0, width, height);

      const lineCount = 7;
      const steps = 64;

      for (let i = 0; i < lineCount; i++) {
        const k = i / (lineCount - 1);
        const offset = (k - 0.5) * 105;
        const baseAlpha = dark ? 0.07 + Math.sin(k * Math.PI) * 0.14 : 0.045 + Math.sin(k * Math.PI) * 0.09;
        ctx.strokeStyle = dark
          ? `rgba(77, 148, 255, ${baseAlpha.toFixed(3)})`
          : `rgba(10, 106, 255, ${baseAlpha.toFixed(3)})`;
        ctx.lineWidth = i === 3 ? 1.6 : 1.05;

        ctx.beginPath();
        for (let s = 0; s <= steps; s++) {
          const u = s / steps;
          const x = -24 + u * (width + 48);
          const diagY = height * (0.88 - u * 0.54) + offset;
          const w1 = Math.sin(u * 4.0 - t * 1.4 + k * 0.85) * (18 + k * 14);
          const w2 = Math.cos(u * 2.2 + t * 0.9 - k * 1.2) * 11;

          const dx = u - pointer.x;
          const dy = diagY / Math.max(1, height) - pointer.y;
          const pull = Math.exp(-(dx * dx + dy * dy) * 14) * pointer.active * 28 * (dy >= 0 ? 1 : -1);

          const y = diagY + w1 + w2 + pull;
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    };

    const resize = () => {
      const rect = host.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(performance.now());
    };

    const loop = (now: number) => {
      if (!visible || document.hidden || reduced) {
        raf = 0;
        return;
      }
      draw(now);
      raf = requestAnimationFrame(loop);
    };

    const startLoop = () => {
      if (!reduced && visible && !document.hidden && !raf) raf = requestAnimationFrame(loop);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(host);
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
        if (visible) startLoop();
      },
      { threshold: 0.02 }
    );
    io.observe(host);

    const onMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointer.tx = (e.clientX - rect.left) / rect.width;
      pointer.ty = (e.clientY - rect.top) / rect.height;
      pointer.targetActive = 1;
    };
    const onLeave = () => {
      pointer.targetActive = 0;
    };
    const onVis = () => {
      if (!document.hidden) startLoop();
    };

    host.addEventListener("pointermove", onMove, { passive: true });
    host.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVis);

    resize();
    startLoop();

    return () => {
      ro.disconnect();
      io.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVis);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [hostRef, dark]);

  return <canvas ref={canvasRef} className="fq-bgCanvas" aria-hidden="true" />;
}

/* ---------- E · Interaktywna siatka kropek/krzyżyków (Kinetic Technical Grid) ---------- */

function FaqDotGridCanvas({
  hostRef,
  dark,
}: {
  hostRef: RefObject<HTMLDivElement | null>;
  dark: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let raf = 0;
    const pointer = { tx: -999, ty: -999, x: -999, y: -999, active: 0, targetActive: 0 };

    const draw = () => {
      pointer.x += (pointer.tx - pointer.x) * 0.14;
      pointer.y += (pointer.ty - pointer.y) * 0.14;
      pointer.active += (pointer.targetActive - pointer.active) * 0.1;

      ctx.clearRect(0, 0, width, height);

      const gap = 34;
      const radius = 190;
      const r2 = radius * radius;
      const ox = (width % gap) / 2;
      const oy = (height % gap) / 2;

      for (let y = oy + gap * 0.5; y < height; y += gap) {
        for (let x = ox + gap * 0.5; x < width; x += gap) {
          let boost = 0;
          if (!reduced && pointer.active > 0.01) {
            const dx = x - pointer.x;
            const dy = y - pointer.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < r2) {
              boost = (1 - Math.sqrt(d2) / radius) * pointer.active;
            }
          }

          if (boost > 0.18) {
            // Blisko kursora: drobny niebieski krzyżyk +
            const arm = 2.2 + boost * 3.0;
            const alpha = (dark ? 0.22 : 0.18) + boost * 0.52;
            ctx.strokeStyle = dark
              ? `rgba(77, 148, 255, ${alpha.toFixed(3)})`
              : `rgba(10, 106, 255, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(x - arm, y);
            ctx.lineTo(x + arm, y);
            ctx.moveTo(x, y - arm);
            ctx.lineTo(x, y + arm);
            ctx.stroke();
          } else {
            // W spoczynku: precyzyjna mikrokropka
            ctx.fillStyle = dark ? "rgba(255, 255, 255, 0.09)" : "rgba(11, 15, 25, 0.085)";
            ctx.fillRect(x - 0.75, y - 0.75, 1.5, 1.5);
          }
        }
      }

      if (
        !reduced &&
        (Math.abs(pointer.tx - pointer.x) > 0.4 ||
          Math.abs(pointer.ty - pointer.y) > 0.4 ||
          Math.abs(pointer.targetActive - pointer.active) > 0.01)
      ) {
        raf = requestAnimationFrame(draw);
      } else {
        raf = 0;
      }
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };

    const resize = () => {
      const rect = host.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(host);

    const onMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      pointer.tx = e.clientX - rect.left;
      pointer.ty = e.clientY - rect.top;
      if (pointer.x < -500) {
        pointer.x = pointer.tx;
        pointer.y = pointer.ty;
      }
      pointer.targetActive = 1;
      schedule();
    };
    const onLeave = () => {
      pointer.targetActive = 0;
      schedule();
    };

    host.addEventListener("pointermove", onMove, { passive: true });
    host.addEventListener("pointerleave", onLeave);
    resize();

    return () => {
      ro.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [hostRef, dark]);

  return <canvas ref={canvasRef} className="fq-bgCanvas" aria-hidden="true" />;
}

/** Uniwersalna warstwa tła / animacji dla dowolnego z 5 układów FAQ. */
export function FaqBackgroundLayer({
  bg,
  hostRef,
  logoCfg,
  dark,
}: {
  bg: FaqBgId;
  hostRef: RefObject<HTMLDivElement | null>;
  logoCfg: FaqLogoConfig;
  dark: boolean;
}) {
  if (bg === "a") return null;
  if (bg === "b") return <FaqLogoBackdrop hostRef={hostRef} cfg={logoCfg} dark={dark} />;
  if (bg === "c") return <FaqPulseLines dark={dark} />;
  if (bg === "d") return <FaqFlowCanvas hostRef={hostRef} dark={dark} />;
  return <FaqDotGridCanvas hostRef={hostRef} dark={dark} />;
}

/** Zwijany panel strojenia logo w tle dla warstwy B · Znak K3Flow. */
export function FaqLogoTuner({
  cfg,
  save,
  patch,
  dark,
}: {
  cfg: FaqLogoConfig;
  save: (next: FaqLogoConfig) => void;
  patch: (part: Partial<FaqLogoConfig>) => void;
  dark: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(t);
  }, [copied]);

  const copySettings = async () => {
    const txt = `Logo w tle (/faq): X=${cfg.x}%, Y=${cfg.y}%, wielkość=${cfg.size}px, obrót=${cfg.rotate}°, widoczność=${cfg.opacity}%`;
    try {
      await navigator.clipboard.writeText(txt);
      setCopied(true);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="i4-container fq-tunerWrap">
      <div className={`fq-tuner ${dark ? "is-dark" : ""}`}>
        <div className="fq-tunerHead">
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            className="fq-tunerToggle"
          >
            <span className="fq-tunerTitle">Logo w tle</span>
            <span className="fq-tunerReadout">
              X {cfg.x}% · Y {cfg.y}% · {cfg.size}px · {cfg.rotate}° · {cfg.opacity}%
            </span>
            <span className="fq-tunerChevron">{open ? "Zwiń" : "Dostrój"}</span>
          </button>

          {open && (
            <div className="fq-tunerActions">
              <button type="button" onClick={copySettings} className="fq-tunerBtn">
                {copied ? "Skopiowano!" : "Kopiuj parametry"}
              </button>
              <button
                type="button"
                onClick={() => save(DEFAULT_FAQ_LOGO)}
                className="fq-tunerBtn"
                disabled={sameLogo(cfg, DEFAULT_FAQ_LOGO)}
              >
                Reset
              </button>
            </div>
          )}
        </div>

        {open && (
          <div className="fq-tunerBody">
            <div className="fq-tunerPresets" role="group" aria-label="Gotowe ustawienia logo">
              {FAQ_LOGO_PRESETS.map((preset) => {
                const active = sameLogo(cfg, preset.cfg);
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => save(preset.cfg)}
                    className={`fq-tunerPreset ${active ? "is-active" : ""}`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            <div className="fq-tunerSliders">
              <label className="fq-slider">
                <span className="fq-sliderHead">
                  <span>Pozycja X</span>
                  <strong>{cfg.x}%</strong>
                </span>
                <input
                  type="range"
                  min={-15}
                  max={115}
                  step={1}
                  value={cfg.x}
                  onChange={(e) => patch({ x: Number(e.target.value) })}
                  className="fq-range"
                />
              </label>
              <label className="fq-slider">
                <span className="fq-sliderHead">
                  <span>Pozycja Y</span>
                  <strong>{cfg.y}%</strong>
                </span>
                <input
                  type="range"
                  min={-15}
                  max={115}
                  step={1}
                  value={cfg.y}
                  onChange={(e) => patch({ y: Number(e.target.value) })}
                  className="fq-range"
                />
              </label>
              <label className="fq-slider">
                <span className="fq-sliderHead">
                  <span>Wielkość</span>
                  <strong>{cfg.size}px</strong>
                </span>
                <input
                  type="range"
                  min={160}
                  max={1000}
                  step={10}
                  value={cfg.size}
                  onChange={(e) => patch({ size: Number(e.target.value) })}
                  className="fq-range"
                />
              </label>
              <label className="fq-slider">
                <span className="fq-sliderHead">
                  <span>Obrót</span>
                  <strong>{cfg.rotate}°</strong>
                </span>
                <input
                  type="range"
                  min={0}
                  max={360}
                  step={1}
                  value={cfg.rotate}
                  onChange={(e) => patch({ rotate: Number(e.target.value) })}
                  className="fq-range"
                />
              </label>
              <label className="fq-slider">
                <span className="fq-sliderHead">
                  <span>Widoczność</span>
                  <strong>{cfg.opacity}%</strong>
                </span>
                <input
                  type="range"
                  min={1}
                  max={16}
                  step={0.5}
                  value={cfg.opacity}
                  onChange={(e) => patch({ opacity: Number(e.target.value) })}
                  className="fq-range"
                />
              </label>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
