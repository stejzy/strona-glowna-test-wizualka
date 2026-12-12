"use client";

import { useEffect, useMemo, useState } from "react";
import { GlassTiles } from "./GlassTiles";
import type { GlassPalette, GlassSettings } from "./renderGlassTiles";
import "./plotno.css";

/**
 * Płótno: „szklane kostki” według przepisu z Figmy (5 kroków), w naszej biało-niebieskiej kolorystyce
 * z iteracji 3: biel, Sky Blue #72e1ea, kobalt #2f5bff, granat #0d214d. Panel chowa się klawiszem H.
 */
const PALETTES: ({ id: string; label: string } & GlassPalette)[] = [
  {
    id: "granat",
    label: "Na granacie (jak w przepisie)",
    bg: "#050a1a",
    stops: [
      [0, "#ffffff"],
      [0.22, "#e9fcfd"],
      [0.42, "#72e1ea"],
      [0.64, "#2f5bff"],
      [0.86, "#0d214d"],
      [1, "#050a1a"],
    ],
  },
  {
    id: "jasny",
    label: "Na bieli",
    bg: "#f7f9fc",
    shade: 0.35,
    stops: [
      [0, "#ffffff"],
      [0.2, "#c5f2f5"],
      [0.42, "#72e1ea"],
      [0.68, "#2f5bff"],
      [1, "#13308f"],
    ],
  },
];

const DEFAULTS: GlassSettings & { palette: string } = {
  palette: "granat",
  tile: 56,
  gap: 0,
  radius: 8,
  shapeBlur: 80,
  glassBlur: 30,
  mosaic: 0.45,
  rim: 0.35,
  glow: 0.25,
  shadow: 0.6,
  noise: 0.09,
};

type Settings = typeof DEFAULTS;

const SLIDERS: { key: keyof GlassSettings; label: string; min: number; max: number; step: number; unit?: string }[] = [
  { key: "tile", label: "Wielkość kafelka", min: 20, max: 140, step: 1, unit: "px" },
  { key: "gap", label: "Odstęp", min: 0, max: 12, step: 0.5, unit: "px" },
  { key: "radius", label: "Zaokrąglenie", min: 0, max: 28, step: 0.5, unit: "px" },
  { key: "shapeBlur", label: "Rozmycie kształtu", min: 0, max: 200, step: 1, unit: "px" },
  { key: "glassBlur", label: "Rozmycie szkła", min: 0, max: 80, step: 1, unit: "px" },
  { key: "mosaic", label: "Mozaika (stopnie koloru)", min: 0, max: 1, step: 0.01 },
  { key: "rim", label: "Krawędzie kafelków", min: 0, max: 1, step: 0.01 },
  { key: "glow", label: "Poświata w środku", min: 0, max: 1, step: 0.01 },
  { key: "shadow", label: "Cień", min: 0, max: 1, step: 0.01 },
  { key: "noise", label: "Ziarno", min: 0, max: 0.3, step: 0.01 },
];

const chip = (p: GlassPalette) =>
  `linear-gradient(225deg, ${p.stops.map(([pos, c]) => `${c} ${pos * 100}%`).join(", ")})`;

export function GlassTilesCanvas() {
  const [s, setS] = useState<Settings>(DEFAULTS);
  const [panel, setPanel] = useState(true);
  const palette = PALETTES.find((p) => p.id === s.palette) ?? PALETTES[0];
  // Ustawienia bez palety – nowy obiekt tylko przy zmianie suwaka, żeby nie przerysowywać bez potrzeby.
  const settings = useMemo<GlassSettings>(() => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { palette: _p, ...rest } = s;
    return rest;
  }, [s]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "h" && !e.ctrlKey && !e.metaKey && !e.altKey) setPanel((v) => !v);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <GlassTiles palette={palette} settings={settings} style={{ position: "fixed", inset: 0 }} />

      {panel ? (
        <section className="pl-panel" aria-label="Ustawienia wzoru">
          <div className="pl-head">
            <h1 className="pl-title">Szklane kostki</h1>
            <button type="button" className="pl-ghost" onClick={() => setPanel(false)}>
              Ukryj (H)
            </button>
          </div>

          <fieldset className="pl-group">
            <legend className="pl-legend">Kolorystyka</legend>
            <div className="pl-swatches">
              {PALETTES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="pl-swatch"
                  aria-pressed={p.id === s.palette}
                  onClick={() => setS({ ...s, palette: p.id })}
                >
                  <span className="pl-swatchChip" style={{ background: chip(p) }} />
                  {p.label}
                </button>
              ))}
            </div>
          </fieldset>

          {SLIDERS.map(({ key, label, min, max, step, unit }) => (
            <label key={key} className="pl-slider">
              <span className="pl-sliderRow">
                <span>{label}</span>
                <output className="pl-value">{unit ? `${s[key]} ${unit}` : `${Math.round(s[key] * 100)}%`}</output>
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
