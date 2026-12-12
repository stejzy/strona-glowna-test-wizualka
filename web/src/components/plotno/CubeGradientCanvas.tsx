"use client";

import { useEffect, useState } from "react";
import { CubeGradient } from "./CubeGradient";
import "./plotno.css";

/**
 * Płótno do dostrajania wzoru „cubic gradient”: wzór na cały ekran i mały panel z suwakami.
 * Panel chowa się przyciskiem albo klawiszem H.
 */

/** Tła pod kafelkami. Pierwsze odwzorowuje przykład ze screena (biel → lawenda → błękit). */
const PALETTES = [
  {
    id: "fiolet",
    label: "Lawenda → błękit",
    background:
      "radial-gradient(120% 60% at 85% 105%, #3f55f4 0%, rgba(63, 85, 244, 0) 60%)," +
      "linear-gradient(180deg, #fdfcff 0%, #f4f0fc 16%, #e2d8f6 34%, #c3b4f0 52%, #9a8fee 68%, #6d74f1 84%, #4d5ef3 100%)",
  },
  {
    id: "blekit",
    label: "Biel → błękit",
    background:
      "radial-gradient(120% 60% at 15% 105%, #1f63e6 0%, rgba(31, 99, 230, 0) 60%)," +
      "linear-gradient(180deg, #fbfdff 0%, #eef5fe 18%, #cfe2fb 38%, #9cc4f5 58%, #5f9cef 78%, #2f72e8 100%)",
  },
  {
    id: "brzoskwinia",
    label: "Brzoskwinia → fiolet",
    background:
      "radial-gradient(120% 60% at 80% 105%, #5b4be8 0%, rgba(91, 75, 232, 0) 60%)," +
      "linear-gradient(180deg, #fffcf8 0%, #fdf0e6 18%, #f7d6cf 38%, #dcb3df 58%, #9f8ae9 80%, #6450ea 100%)",
  },
] as const;

const DEFAULTS = { size: 48, gap: 3, radius: 7, face: 0.22, rim: 0.55, palette: "fiolet" as string };

type Settings = typeof DEFAULTS;

const SLIDERS: { key: keyof Omit<Settings, "palette">; label: string; min: number; max: number; step: number; unit?: string }[] = [
  { key: "size", label: "Wielkość kafelka", min: 16, max: 120, step: 1, unit: "px" },
  { key: "gap", label: "Odstęp", min: 0, max: 12, step: 0.5, unit: "px" },
  { key: "radius", label: "Zaokrąglenie", min: 0, max: 24, step: 0.5, unit: "px" },
  { key: "face", label: "Mleczność szkła", min: 0, max: 0.7, step: 0.01 },
  { key: "rim", label: "Krawędzie (światło i cień)", min: 0, max: 1, step: 0.01 },
];

export function CubeGradientCanvas() {
  const [s, setS] = useState<Settings>(DEFAULTS);
  const [panel, setPanel] = useState(true);
  const palette = PALETTES.find((p) => p.id === s.palette) ?? PALETTES[0];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "h" && !e.ctrlKey && !e.metaKey && !e.altKey) setPanel((v) => !v);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <CubeGradient
        style={{ position: "fixed", inset: 0 }}
        size={s.size}
        gap={s.gap}
        radius={s.radius}
        face={s.face}
        rim={s.rim}
        background={palette.background}
      />

      {panel ? (
        <section className="pl-panel" aria-label="Ustawienia wzoru">
          <div className="pl-head">
            <h1 className="pl-title">Cubic gradient</h1>
            <button type="button" className="pl-ghost" onClick={() => setPanel(false)}>
              Ukryj (H)
            </button>
          </div>

          <fieldset className="pl-group">
            <legend className="pl-legend">Kolory tła</legend>
            <div className="pl-swatches">
              {PALETTES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="pl-swatch"
                  aria-pressed={p.id === s.palette}
                  onClick={() => setS({ ...s, palette: p.id })}
                >
                  <span className="pl-swatchChip" style={{ background: p.background }} />
                  {p.label}
                </button>
              ))}
            </div>
          </fieldset>

          {SLIDERS.map(({ key, label, min, max, step, unit }) => (
            <label key={key} className="pl-slider">
              <span className="pl-sliderRow">
                <span>{label}</span>
                <output className="pl-value">
                  {unit ? `${s[key]} ${unit}` : `${Math.round(s[key] * 100)}%`}
                </output>
              </span>
              <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={s[key]}
                onChange={(e) => setS({ ...s, [key]: Number(e.target.value) })}
              />
            </label>
          ))}

          <button type="button" className="pl-ghost" onClick={() => setS(DEFAULTS)}>
            Przywróć domyślne
          </button>
        </section>
      ) : (
        <button type="button" className="pl-show" onClick={() => setPanel(true)}>
          Ustawienia (H)
        </button>
      )}
    </>
  );
}
