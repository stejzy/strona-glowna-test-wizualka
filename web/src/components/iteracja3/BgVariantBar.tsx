"use client";

import { useEffect, useRef } from "react";
import { BG_VARIANTS, TILES_MODES, setBgVariant, setTilesMode, useBgVariant, useTilesMode } from "./bgVariant";

/**
 * Pasek prototypu: wariant tła hero (inny niż 1 trafia na .i3-root jako data-bg, style w hero.css)
 * oraz plakietki wokół postaci (ze zdjęcia albo krążące – OrbitTiles).
 */
export function BgVariantBar() {
  const ref = useRef<HTMLDivElement>(null);
  const variant = useBgVariant();
  const tiles = useTilesMode();

  useEffect(() => {
    const root = ref.current?.closest<HTMLElement>(".i3-root");
    if (!root) return;
    if (variant === "1") delete root.dataset.bg;
    else root.dataset.bg = variant;
  }, [variant]);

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
      <div className="i3-bgBarGroup" role="group" aria-label="Plakietki">
        <span className="i3-bgBarTitle">Plakietki</span>
        {TILES_MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            className="i3-bgBarBtn"
            aria-pressed={tiles === m.id}
            onClick={() => setTilesMode(m.id)}
          >
            {m.label}
          </button>
        ))}
      </div>
    </div>
  );
}
