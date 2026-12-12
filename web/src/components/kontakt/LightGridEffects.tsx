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

/* =========================================================
   2A · Znak K3Flow w tle (lekka paralaksa pod kursorem + zwijany panel strojenia)
   ========================================================= */

export type LightLogoConfig = {
  x: number;
  y: number;
  size: number;
  rotate: number;
  opacity: number;
};

const LIGHT_LOGO_PRESETS: { id: string; label: string; cfg: LightLogoConfig }[] = [
  { id: "tr", label: "Prawa góra", cfg: { x: 89, y: 18, size: 360, rotate: 18, opacity: 5 } },
  { id: "bl", label: "Lewy dół", cfg: { x: 8, y: 92, size: 380, rotate: 0, opacity: 4.5 } },
  { id: "br", label: "Prawy dół", cfg: { x: 92, y: 88, size: 420, rotate: 32, opacity: 4.5 } },
  { id: "center", label: "Gigant środek", cfg: { x: 48, y: 56, size: 780, rotate: 14, opacity: 3 } },
];

const DEFAULT_LIGHT_LOGO = LIGHT_LOGO_PRESETS[0].cfg;
const LIGHT_LOGO_KEY = "k3flow-kontakt-v2-logo";
const LIGHT_LOGO_EVENT = "k3flow-kontakt-v2-logo-change";
const DEFAULT_LIGHT_RAW = JSON.stringify(DEFAULT_LIGHT_LOGO);

function readLightLogo(): string {
  try {
    const raw = localStorage.getItem(LIGHT_LOGO_KEY);
    if (!raw) return DEFAULT_LIGHT_RAW;
    const p = JSON.parse(raw) as Partial<LightLogoConfig>;
    return JSON.stringify({
      x: typeof p.x === "number" ? p.x : DEFAULT_LIGHT_LOGO.x,
      y: typeof p.y === "number" ? p.y : DEFAULT_LIGHT_LOGO.y,
      size: typeof p.size === "number" ? p.size : DEFAULT_LIGHT_LOGO.size,
      rotate: typeof p.rotate === "number" ? p.rotate : DEFAULT_LIGHT_LOGO.rotate,
      opacity: typeof p.opacity === "number" ? p.opacity : DEFAULT_LIGHT_LOGO.opacity,
    });
  } catch {
    return DEFAULT_LIGHT_RAW;
  }
}

function subscribeLightLogo(onStoreChange: () => void) {
  window.addEventListener(LIGHT_LOGO_EVENT, onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener(LIGHT_LOGO_EVENT, onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

function sameLogo(a: LightLogoConfig, b: LightLogoConfig) {
  return a.x === b.x && a.y === b.y && a.size === b.size && a.rotate === b.rotate && a.opacity === b.opacity;
}

export function useLightLogoConfig() {
  const raw = useSyncExternalStore(subscribeLightLogo, readLightLogo, () => DEFAULT_LIGHT_RAW);
  const cfg = JSON.parse(raw) as LightLogoConfig;

  const save = useCallback((next: LightLogoConfig) => {
    try {
      localStorage.setItem(LIGHT_LOGO_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
    window.dispatchEvent(new Event(LIGHT_LOGO_EVENT));
  }, []);

  const patch = useCallback((part: Partial<LightLogoConfig>) => save({ ...cfg, ...part }), [cfg, save]);

  return { cfg, save, patch };
}

/** Duży znak K3Flow w tle jasnej siatki – subtelnie podąża za kursorem (z wyłączeniem przy reduced-motion). */
export function LightLogoBackdrop({
  hostRef,
  cfg,
}: {
  hostRef: RefObject<HTMLDivElement | null>;
  cfg: LightLogoConfig;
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
      svg.style.setProperty("--k4-px", `${cx.toFixed(2)}px`);
      svg.style.setProperty("--k4-py", `${cy.toFixed(2)}px`);
      svg.style.setProperty("--k4-pr", `${cr.toFixed(2)}deg`);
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
    ["--k4-rot" as string]: `${cfg.rotate}deg`,
  };

  return (
    <svg
      ref={svgRef}
      className="k4-v2LogoMark"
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

/** Zwijany pasek strojenia logo w tle dla 2A (domyślnie zwinięty, żeby nie zakłócać czystego układu). */
export function LightLogoTuner({
  cfg,
  save,
  patch,
}: {
  cfg: LightLogoConfig;
  save: (next: LightLogoConfig) => void;
  patch: (part: Partial<LightLogoConfig>) => void;
}) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(t);
  }, [copied]);

  const copySettings = async () => {
    const txt = `Logo w tle (2A): X=${cfg.x}%, Y=${cfg.y}%, wielkość=${cfg.size}px, obrót=${cfg.rotate}°, widoczność=${cfg.opacity}%`;
    try {
      await navigator.clipboard.writeText(txt);
      setCopied(true);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="k4-v2TunerWrap">
      <div className={`k4-v2Tuner ${open ? "is-open" : ""}`}>
        <div className="k4-v2TunerHead">
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            className="k4-v2TunerToggle"
          >
            <span className="k4-v2TunerTitle">Logo w tle</span>
            <span className="k4-v2TunerReadout">
              X {cfg.x}% · Y {cfg.y}% · {cfg.size}px · {cfg.rotate}° · {cfg.opacity}%
            </span>
            <span className="k4-v2TunerChevron">{open ? "Zwiń" : "Dostrój"}</span>
          </button>

          {open && (
            <div className="k4-v2TunerActions">
              <button type="button" onClick={copySettings} className="k4-v2TunerBtn">
                {copied ? "Skopiowano!" : "Kopiuj parametry"}
              </button>
              <button
                type="button"
                onClick={() => save(DEFAULT_LIGHT_LOGO)}
                className="k4-v2TunerBtn"
                disabled={sameLogo(cfg, DEFAULT_LIGHT_LOGO)}
              >
                Reset
              </button>
            </div>
          )}
        </div>

        {open && (
          <div className="k4-v2TunerBody">
            <div className="k4-logoPresets" role="group" aria-label="Gotowe pozycje logo w tle">
              {LIGHT_LOGO_PRESETS.map((preset) => {
                const active = sameLogo(cfg, preset.cfg);
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => save(preset.cfg)}
                    className={`k4-v2PresetBtn ${active ? "is-active" : ""}`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            <div className="k4-logoSliders">
              <label className="k4-v2SliderField">
                <span className="k4-v2SliderHead">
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
                  className="k4-range"
                />
              </label>
              <label className="k4-v2SliderField">
                <span className="k4-v2SliderHead">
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
                  className="k4-range"
                />
              </label>
              <label className="k4-v2SliderField">
                <span className="k4-v2SliderHead">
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
                  className="k4-range"
                />
              </label>
              <label className="k4-v2SliderField">
                <span className="k4-v2SliderHead">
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
                  className="k4-range"
                />
              </label>
              <label className="k4-v2SliderField">
                <span className="k4-v2SliderHead">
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
                  className="k4-range"
                />
              </label>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* =========================================================
   2C · Lekkie kinetyczne linie przepływu (canvas 2D – echo wstęgi z hero)
   ========================================================= */

export function FlowLinesCanvas({ hostRef }: { hostRef: RefObject<HTMLDivElement | null> }) {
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
    let startTime = performance.now();

    // Pozycja kursora w [0..1] z płynnym wygaszaniem
    const pointer = { tx: 0.65, ty: 0.55, x: 0.65, y: 0.55, active: 0, targetActive: 0 };

    const resize = () => {
      const rect = host.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawFrame(performance.now());
    };

    const drawFrame = (now: number) => {
      const t = reduced ? 1.8 : (now - startTime) * 0.00055;
      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;
      pointer.active += (pointer.targetActive - pointer.active) * 0.06;

      ctx.clearRect(0, 0, width, height);

      const lineCount = 7;
      const steps = 64;

      for (let i = 0; i < lineCount; i++) {
        const k = i / (lineCount - 1); // 0..1
        // Delikatny wachlarz linii płynących od lewego dołu ku prawej górze (echo wstęgi hero)
        const baseOffset = (k - 0.5) * 92;
        const alpha = 0.045 + Math.sin(k * Math.PI) * 0.085;
        ctx.strokeStyle = `rgba(10, 106, 255, ${alpha.toFixed(3)})`;
        ctx.lineWidth = i === 3 ? 1.6 : 1.1;

        ctx.beginPath();
        for (let s = 0; s <= steps; s++) {
          const u = s / steps;
          const x = -24 + u * (width + 48);

          // Przekątny tor przepływu + płynna fala sinusoidalna
          const diagY = height * (0.94 - u * 0.66) + baseOffset;
          const wave1 = Math.sin(u * 4.2 - t * 1.45 + k * 0.9) * (18 + k * 14);
          const wave2 = Math.cos(u * 2.1 + t * 0.95 - k * 1.3) * 12;

          // Miękkie ugięcie w stronę/od kursora
          const dx = u - pointer.x;
          const dy = diagY / height - pointer.y;
          const dist2 = dx * dx + dy * dy;
          const pull = Math.exp(-dist2 * 14) * pointer.active * 28 * (dy >= 0 ? 1 : -1);

          const y = diagY + wave1 + wave2 + pull;
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    };

    const loop = (now: number) => {
      if (!visible || document.hidden || reduced) {
        raf = 0;
        return;
      }
      drawFrame(now);
      raf = requestAnimationFrame(loop);
    };

    const startLoop = () => {
      if (!reduced && visible && !document.hidden && !raf) {
        raf = requestAnimationFrame(loop);
      }
    };

    const ro = new ResizeObserver(resize);
    ro.observe(host);

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
        if (visible) {
          startTime = performance.now() - 2000;
          startLoop();
        }
      },
      { threshold: 0.05 }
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
  }, [hostRef]);

  return <canvas ref={canvasRef} className="k4-v2FlowCanvas" aria-hidden="true" />;
}
