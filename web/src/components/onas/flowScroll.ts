export type TileOrigin = "top-right" | "top-left";

export const REPLAY_SWEEP_MS = 720;

/** Kąt natarcia fali (~15° od poziomu) dla wariantów Flow 5A–5D. */
export const FLOW_TILT_TAN = Math.tan((15 * Math.PI) / 180);

export function clamp01(v: number) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export function easeStep(current: number, target: number, rateAt60Hz: number, dtMs: number) {
  const factor = 1 - Math.pow(1 - rateAt60Hz, Math.min(dtMs, 50) / 16.667);
  return current + (target - current) * factor;
}

/**
 * Oblicza postęp odsłaniania portretu (0 = zakryty na niebiesko, 1 = w pełni odsłonięty)
 * na podstawie pozycji kontenera w oknie – działa dwukierunkowo (w dół odkrywa, w górę zakrywa).
 */
export function computePhotoScrollProgress(
  figure: HTMLElement,
  index: number,
  sweepOnMount: boolean,
  mountTime: number,
  sweepMs: number = REPLAY_SWEEP_MS
): number {
  const rect = figure.getBoundingClientRect();
  const vh = window.innerHeight || 800;
  let enterY: number;
  let fullY: number;

  if (index === 0) {
    const docTop = rect.top + window.scrollY;
    enterY = Math.min(vh * 0.9, Math.max(docTop, 120));
    fullY = Math.max(40, enterY - Math.min(280, vh * 0.36));
  } else {
    enterY = vh * 0.92;
    fullY = vh * 0.28;
  }

  const baseProgress = clamp01((enterY - rect.top) / Math.max(1, enterY - fullY));
  if (!sweepOnMount) return baseProgress;

  const sweep = clamp01((performance.now() - mountTime) / sweepMs);
  return Math.min(baseProgress, sweep);
}
