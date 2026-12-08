import { smoothstep, type AsciiFrame, type AsciiProgram } from "./engine";

const CHAR_W = 7.2; // px – szerokość znaku (12px JetBrains Mono)
const CHAR_H = 15; // px – wysokość wiersza

const rand = (a: number, b: number, k: number) => {
  const s = Math.sin(a * 12.9898 + b * 78.233 + k * 37.719) * 43758.5453;
  return s - Math.floor(s);
};

/** 0 w środku ekranu (tytuł), 1 przy krawędziach. */
const edgeWeight = (c: number, r: number, cols: number, rows: number) => {
  const x = (c / cols - 0.5) / 0.5;
  const y = (r / rows - 0.46) / 0.46;
  return smoothstep(0.35, 1.0, Math.sqrt(x * x * 0.9 + y * y));
};

/* ───────────────────────── G · Fala ASCII 2.0 ───────────────────────── */

const WAVE_RAMP = ".,-~:;=!*#$@";
const SPOT_R = 20; // promień „reflektora” pod kursorem (w znakach)

/**
 * Ta sama fala co w A, ale rzadsza: znaki zostają głównie przy krawędziach, środek jest czysty.
 * Pod kursorem szerszy, pomarańczowy „reflektor”; bez ruchu myszy reflektor sam wędruje.
 */
export const sparseWaveProgram: AsciiProgram = {
  fps: 12,
  draw(f: AsciiFrame) {
    const { cols, rows, pointer } = f;
    const T = f.time * 11; // to samo tempo fali co w A (11 kroków/s)
    const fresh = pointer.at >= 0 && f.time - pointer.at < 2.5;
    const hx = fresh ? pointer.x : cols * (0.5 + 0.4 * Math.sin(T / 45));
    const hy = fresh ? pointer.y : rows * (0.5 + 0.34 * Math.sin(T / 31));
    for (let r = 0; r < rows; r++) {
      let b = "";
      let h = "";
      for (let c = 0; c < cols; c++) {
        const v = Math.sin(c * 0.075 + T * 0.11) + Math.sin(r * 0.19 - T * 0.07) + Math.sin((c + r * 2) * 0.04 + T * 0.05);
        const n = (v + 3) / 6;
        const dx = c - hx;
        const dy = (r - hy) * 2.1;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < SPOT_R) {
          const k = 1 - d / SPOT_R;
          b += " ";
          h += n * 0.4 + k * 0.85 > 0.35 ? WAVE_RAMP[Math.min(11, Math.floor((n * 0.4 + k * 0.85) * 12))] : " ";
          continue;
        }
        const s = n * (0.3 + 0.8 * edgeWeight(c, r, cols, rows));
        b += s < 0.45 ? " " : WAVE_RAMP[Math.min(11, Math.floor(((s - 0.45) / 0.55) * 12))];
        h += " ";
      }
      f.base[r] = b;
      f.hot[r] = h;
    }
    f.base.length = rows;
    f.hot.length = rows;
  },
};

/* ───────────────────────── E · Chmurka (dawny znak Cumo) w ASCII ───────────────────────── */

// Geometria dawnego znaku Cumo (te same liczby co w logo, układ 200×200).
const BODY = { cx: 104, cy: 96, rx: 64, ry: 50 };
const PUFFS: [number, number, number][] = [
  [84, 52, 30], [124, 50, 31], [54, 70, 28], [154, 70, 28], [44, 100, 28],
  [164, 100, 28], [58, 128, 28], [150, 128, 28], [88, 138, 28], [120, 138, 28],
];
const EYES: [number, number][] = [[80, 90], [128, 90]];
const FRECKLES: [number, number][] = [[58, 106], [66, 112], [56, 116], [150, 106], [142, 112], [152, 116]];
const SMILE = Array.from({ length: 16 }, (_, i) => {
  const s = i / 15;
  return [(1 - s) ** 2 * 88 + 2 * (1 - s) * s * 104 + s * s * 120, (1 - s) ** 2 * 108 + 2 * (1 - s) * s * 124 + s * s * 108];
});
const LOGO_W = 176; // szerokość chmurki w układzie logo
const CLOUD_RAMP = " .:-=+*#%@";

/** Głębokość punktu w chmurce: >0 w środku, 0 na brzegu. Zwraca też, czy to oko/uśmiech (puste) albo pieg. */
function cumoSample(x: number, y: number): { depth: number; face: "none" | "blank" | "freckle" } {
  let depth = 1 - Math.hypot((x - BODY.cx) / BODY.rx, (y - BODY.cy) / BODY.ry);
  for (const [cx, cy, r] of PUFFS) depth = Math.max(depth, 1 - Math.hypot(x - cx, y - cy) / r);
  if (depth <= 0) return { depth, face: "none" };
  for (const [ex, ey] of EYES) if (Math.hypot((x - ex) / 8.5, (y - ey) / 12) < 1) return { depth, face: "blank" };
  for (const [sx, sy] of SMILE) if (Math.hypot(x - sx, y - sy) < 3.6) return { depth, face: "blank" };
  for (const [fx, fy] of FRECKLES) if (Math.hypot(x - fx, y - fy) < 4.5) return { depth, face: "freckle" };
  return { depth, face: "none" };
}

/**
 * Duża chmurka (dawny znak Cumo) ze znaków przy prawej krawędzi (częściowo za ekranem) i mała w lewym górnym rogu.
 * Chmurki „oddychają” i lekko unoszą się; brzeg i piegi są pomarańczowe; kursor rozwiewa znaki.
 */
export const cumoCloudProgram: AsciiProgram = {
  fps: 12,
  draw(f) {
    const { cols, rows, pointer, time: t } = f;
    const W = cols * CHAR_W;
    const H = rows * CHAR_H;
    const breathe = 1 + 0.025 * Math.sin(t * 0.9);
    const big = {
      cx: W * 0.83,
      cy: H * 0.6 + Math.sin(t * 0.5) * 6,
      s: Math.min((W * 0.56) / LOGO_W, (H * 0.9) / 146) * breathe,
    };
    const small = { cx: W * 0.1, cy: H * 0.24 + Math.sin(t * 0.6 + 1) * 4, s: big.s * 0.4 };
    const fresh = pointer.at >= 0 && t - pointer.at < 2.5;
    const px = pointer.x * CHAR_W;
    const py = pointer.y * CHAR_H;
    const tick = Math.floor(t * 8);

    for (let r = 0; r < rows; r++) {
      let b = "";
      let h = "";
      for (let c = 0; c < cols; c++) {
        const x = c * CHAR_W;
        const y = r * CHAR_H;
        let hit = { depth: 0, face: "none" as "none" | "blank" | "freckle" };
        for (const cl of [big, small]) {
          const smp = cumoSample((x - cl.cx) / cl.s + 104, (y - cl.cy) / cl.s + 93);
          if (smp.depth > hit.depth) hit = smp;
        }
        let out = " ";
        let hot = false;
        if (hit.depth > 0 && hit.face !== "blank") {
          if (hit.face === "freckle") {
            out = "*";
            hot = true;
          } else {
            out = CLOUD_RAMP[Math.max(1, Math.min(9, Math.floor(Math.min(1, hit.depth * 1.5) * 9)))];
            hot = hit.depth < 0.07; // pomarańczowy obrys
          }
          // Kursor rozwiewa znaki – im bliżej, tym więcej znika (migocząco).
          if (fresh) {
            const d = Math.hypot(x - px, y - py);
            if (d < 110 && rand(c, r, tick) < (1 - d / 110) * 0.95) out = " ";
          }
        }
        b += hot ? " " : out;
        h += hot ? out : " ";
      }
      f.base[r] = b;
      f.hot[r] = h;
    }
    f.base.length = rows;
    f.hot.length = rows;
  },
};
