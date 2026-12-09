"use client";

import { useEffect, useRef } from "react";
import {
  BG_VARIANTS,
  PHOTO_MODES,
  TILES_MODES,
  setBgVariant,
  setPhotoMode,
  setTilesMode,
  useBgVariant,
  useOrbitAllowed,
  usePhotoMode,
  useTilesMode,
} from "./bgVariant";

/**
 * Pasek prototypu: wariant tła hero (trafia na .i3-root jako data-bg, style w hero.css), zdjęcie (nowe albo
 * poprzednie – data-photo-mode) oraz plakietki wokół postaci (ze zdjęcia albo krążące – OrbitTiles).
 */
export function BgVariantBar() {
  const ref = useRef<HTMLDivElement>(null);
  const variant = useBgVariant();
  const tiles = useTilesMode();
  const photo = usePhotoMode();
  const orbitAllowed = useOrbitAllowed();

  useEffect(() => {
    const root = ref.current?.closest<HTMLElement>(".i3-root");
    if (!root) return;
    root.dataset.bg = variant;
    root.dataset.photoMode = photo;
  }, [variant, photo]);

  return (
    <div ref={ref} className="i3-bgBar">
      <div className="i3-bgBarGroup" role="group" aria-label="Wariant tła">
        <span className="i3-bgBarTitle">Tło</span>
        {BG_VARIANTS.map((v) => (
          <button
            key={v.id}
            type="button"
            className="i3-bgBarBtn"
            aria-pressed={variant === v.id}
            onClick={() => setBgVariant(v.id)}
          >
            {v.id} · {v.label}
          </button>
        ))}
      </div>
      <div className="i3-bgBarGroup" role="group" aria-label="Zdjęcie">
        <span className="i3-bgBarTitle">Zdjęcie</span>
        {PHOTO_MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            className="i3-bgBarBtn"
            aria-pressed={photo === m.id}
            onClick={() => setPhotoMode(m.id)}
          >
            {m.label}
          </button>
        ))}
      </div>
      <div className="i3-bgBarGroup" role="group" aria-label="Plakietki">
        <span className="i3-bgBarTitle">Plakietki</span>
        {TILES_MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            className="i3-bgBarBtn"
            aria-pressed={tiles === m.id}
            // Krążące plakietki tylko przy obecnym zdjęciu, tłach 2–4 i na komputerze (useOrbitAllowed).
            disabled={m.id !== "photo" && !orbitAllowed}
            onClick={() => setTilesMode(m.id)}
          >
            {m.label}
          </button>
        ))}
      </div>
    </div>
  );
}
