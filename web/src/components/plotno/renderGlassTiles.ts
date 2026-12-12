/**
 * „Cubic gradients pattern” narysowany w canvasie 2D – te same kroki co w przepisie z Figmy:
 *  1. wielokąt z wielostopniowym gradientem liniowym (od prawego górnego rogu w dół w lewo),
 *  2. rozmycie kształtu (Blur 80),
 *  3. siatka kafelków bez odstępów, wyśrodkowana,
 *  4. „szkło” na każdym kafelku: rozmycie tła pod kafelkiem (BG Blur 30), cień zewnętrzny (0, 1, 8, 2),
 *     miękka poświata w środku (0, 0, 8) i dwa cienkie fazowania krawędzi (±2, ±2, 0,5) – jasne u góry z lewej,
 *     ciemne u dołu z prawej; do tego „mozaika”: kafelek przybiera trochę swojego średniego koloru, więc gradient
 *     układa się w wyraźne stopnie,
 *  5. ziarno szumu na wierzchu (krycie 0,09). Szum generujemy sami – bez pobierania tekstury.
 *
 * Rysujemy raz (i po zmianie rozmiaru albo ustawień), więc na stronie to zwykły statyczny obraz – nie ma kosztu
 * setek elementów z backdrop-filter. Ciężkie rozmycia całego obrazu są w pamięci podręcznej i liczą się od nowa
 * tylko wtedy, gdy zmieni się coś, od czego zależą.
 */

export type GlassPalette = {
  /** Tło pod kształtem. */
  bg: string;
  /** Kolory gradientu kształtu: [pozycja 0–1, kolor], od prawego górnego rogu. */
  stops: readonly (readonly [number, string])[];
  /** Mnożnik ciemnych elementów (cień, ciemne fazowanie): na jasnym tle mniejszy, żeby siatka nie wyglądała na brudną. */
  shade?: number;
};

export type GlassSettings = {
  /** Bok kafelka (px). */
  tile: number;
  /** Odstęp między kafelkami (px) – w przepisie 0. */
  gap: number;
  /** Zaokrąglenie rogów (px). */
  radius: number;
  /** Rozmycie kształtu (px) – krok 2. */
  shapeBlur: number;
  /** Rozmycie tła pod kafelkami (px) – BG Blur z kroku 4. */
  glassBlur: number;
  /** Ile średniego koloru kafelka (0–1): 0 – płynny gradient, 1 – każdy kafelek jednolity. */
  mosaic: number;
  /** Siła fazowania krawędzi (0–1). */
  rim: number;
  /** Siła poświaty w środku kafelka (0–1). */
  glow: number;
  /** Siła cienia zewnętrznego (0–1). */
  shadow: number;
  /** Krycie szumu (0–1) – w przepisie 0,09. */
  noise: number;
};

/** Kształt z kroku 1 we współrzędnych 0–1 obszaru: ukośny pas od prawego górnego rogu do lewego dolnego. */
const SHAPE: readonly (readonly [number, number])[] = [
  [0.62, 0],
  [1, 0],
  [1, 0.7],
  [0.74, 1],
  [0.04, 1],
  [0.26, 0.42],
];

/** Przesunięcie, którym rysujemy kształty poza obszarem, żeby został tylko ich cień (sztuczka z shadowOffset). */
const FAR = 100000;

function makeCanvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, w);
  c.height = Math.max(1, h);
  return c;
}

function ctx2d(c: HTMLCanvasElement) {
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("Brak canvas 2D");
  return ctx;
}

/** Rysuje src na dst z rozmyciem (px urządzenia). Bez ctx.filter (stare Safari) – rozmycie przez pomniejszenie. */
function drawBlurred(dst: CanvasRenderingContext2D, src: HTMLCanvasElement, blur: number) {
  if (blur <= 0) {
    dst.drawImage(src, 0, 0);
    return;
  }
  if (typeof dst.filter === "string") {
    dst.save();
    dst.filter = `blur(${blur}px)`;
    dst.drawImage(src, 0, 0);
    dst.restore();
    return;
  }
  const f = Math.max(1, blur / 3);
  const small = makeCanvas(Math.ceil(src.width / f), Math.ceil(src.height / f));
  const s = ctx2d(small);
  s.imageSmoothingQuality = "high";
  s.drawImage(src, 0, 0, small.width, small.height);
  dst.save();
  dst.imageSmoothingQuality = "high";
  dst.drawImage(small, 0, 0, src.width, src.height);
  dst.restore();
}

/** Ziarno: losowa szarość na każdym pikselu. Raz na całą stronę, więc nie mieni się przy zmianie ustawień. */
let noiseTile: HTMLCanvasElement | null = null;
function getNoise() {
  if (noiseTile) return noiseTile;
  const size = 192;
  noiseTile = makeCanvas(size, size);
  const ctx = ctx2d(noiseTile);
  const img = ctx.createImageData(size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.random() * 255;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return noiseTile;
}

/**
 * Cień do wnętrza kafelka: wokół kafelka kształt z „dziurą” w miejscu kafelka, przycięty do kafelka – widać tylko
 * cień, który rzuca do środka. Kształt rysujemy daleko poza obszarem, a cień przesuwamy z powrotem o FAR.
 */
function innerShadow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  r: number,
  color: string,
  blur: number,
  dx: number,
  dy: number,
) {
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = blur;
  ctx.shadowOffsetX = dx + FAR;
  ctx.shadowOffsetY = dy;
  ctx.beginPath();
  ctx.rect(x - FAR - t, y - t, t * 3, t * 3);
  ctx.roundRect(x - FAR, y, t, t, r);
  ctx.fill("evenodd");
  ctx.restore();
}

type Cache = { key: string; base: HTMLCanvasElement; glass: HTMLCanvasElement; avg: ImageData; avgScale: number };

/**
 * Rysownik z pamięcią podręczną. Rysunek w pikselach urządzenia (w × h); dpr – ile pikseli urządzenia na piksel CSS
 * (wszystkie wymiary z ustawień są w px CSS).
 */
export function createGlassRenderer() {
  let cache: Cache | null = null;

  return function render(
    canvas: HTMLCanvasElement,
    cssW: number,
    cssH: number,
    dpr: number,
    palette: GlassPalette,
    s: GlassSettings,
  ) {
    const w = Math.max(1, Math.round(cssW * dpr));
    const h = Math.max(1, Math.round(cssH * dpr));
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    const ctx = ctx2d(canvas);

    // Kroki 1–2 oraz rozmyte tło pod szkłem – zależą tylko od rozmiaru, kolorów i rozmyć.
    const key = [w, h, palette.bg, palette.stops.join(), s.shapeBlur, s.glassBlur].join("|");
    if (cache?.key !== key) {
      const shape = makeCanvas(w, h);
      const sc = ctx2d(shape);
      const grad = sc.createLinearGradient(w, 0, w * 0.18, h);
      for (const [pos, color] of palette.stops) grad.addColorStop(pos, color);
      sc.beginPath();
      SHAPE.forEach(([px, py], i) => (i ? sc.lineTo(px * w, py * h) : sc.moveTo(px * w, py * h)));
      sc.closePath();
      sc.fillStyle = grad;
      sc.fill();

      const base = makeCanvas(w, h);
      const bc = ctx2d(base);
      bc.fillStyle = palette.bg;
      bc.fillRect(0, 0, w, h);
      drawBlurred(bc, shape, s.shapeBlur * dpr);

      const glass = makeCanvas(w, h);
      const gc = ctx2d(glass);
      gc.fillStyle = palette.bg;
      gc.fillRect(0, 0, w, h);
      drawBlurred(gc, base, s.glassBlur * dpr);

      // Średnie kolory: rozmyte tło pomniejszone 8× – i tak jest bardzo gładkie, więc próbka ze środka kafelka
      // wystarcza za średnią.
      const avgScale = 8;
      const small = makeCanvas(Math.ceil(w / avgScale), Math.ceil(h / avgScale));
      const smc = ctx2d(small);
      smc.imageSmoothingQuality = "high";
      smc.drawImage(glass, 0, 0, small.width, small.height);
      const avg = smc.getImageData(0, 0, small.width, small.height);

      cache = { key, base, glass, avg, avgScale };
    }
    const { base, glass, avg, avgScale } = cache;

    // Szczeliny i to, co poza kafelkami: rozmyty kształt bez szkła (jak w Figmie pod ramkami).
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.drawImage(base, 0, 0);

    // Krok 3: siatka wyśrodkowana – środek ekranu wypada w środku kafelka.
    const t = s.tile * dpr;
    const gap = s.gap * dpr;
    const cell = t + gap;
    const r = Math.min(s.radius * dpr, t / 2);
    const ox = w / 2 - cell / 2 - Math.ceil(w / 2 / cell) * cell + gap / 2;
    const oy = h / 2 - cell / 2 - Math.ceil(h / 2 / cell) * cell + gap / 2;
    const tiles: [number, number][] = [];
    for (let y = oy; y < h; y += cell) for (let x = ox; x < w; x += cell) tiles.push([x, y]);

    // Krok 4a: cień zewnętrzny (0, 1, 8, 2) – najpierw wszystkie, żeby kafelki przykryły cienie sąsiadów
    // i zostało go tylko w rogach i szczelinach.
    const shade = palette.shade ?? 1;
    if (s.shadow > 0) {
      const spread = 2 * dpr;
      ctx.save();
      ctx.shadowColor = `rgba(3, 8, 28, ${0.55 * s.shadow * shade})`;
      ctx.shadowBlur = 8 * dpr;
      ctx.shadowOffsetX = FAR;
      ctx.shadowOffsetY = 1 * dpr;
      ctx.fillStyle = "#000";
      ctx.beginPath();
      for (const [x, y] of tiles) ctx.roundRect(x - FAR - spread, y - spread, t + spread * 2, t + spread * 2, r + spread);
      ctx.fill();
      ctx.restore();
    }

    const sampleAvg = (x: number, y: number) => {
      const sx = Math.min(avg.width - 1, Math.max(0, Math.round((x + t / 2) / avgScale)));
      const sy = Math.min(avg.height - 1, Math.max(0, Math.round((y + t / 2) / avgScale)));
      const i = (sy * avg.width + sx) * 4;
      return `rgb(${avg.data[i]}, ${avg.data[i + 1]}, ${avg.data[i + 2]})`;
    };

    for (const [x, y] of tiles) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x, y, t, t, r);
      ctx.clip();

      // Krok 4b: tło pod szkłem rozmyte (BG Blur) + średni kolor kafelka (mozaika).
      ctx.drawImage(glass, 0, 0);
      if (s.mosaic > 0) {
        ctx.globalAlpha = s.mosaic;
        ctx.fillStyle = sampleAvg(x, y);
        ctx.fillRect(x, y, t, t);
        ctx.globalAlpha = 1;
      }

      // Krok 4c: poświata (0, 0, 8) i fazowania (2, 2, 0,5) / (−2, −2, 0,5).
      if (s.glow > 0) innerShadow(ctx, x, y, t, r, `rgba(255, 255, 255, ${0.5 * s.glow})`, 8 * dpr, 0, 0);
      if (s.rim > 0) {
        innerShadow(ctx, x, y, t, r, `rgba(255, 255, 255, ${0.6 * s.rim})`, 0.5 * dpr, 1.5 * dpr, 1.5 * dpr);
        innerShadow(ctx, x, y, t, r, `rgba(3, 8, 28, ${0.45 * s.rim * shade})`, 0.5 * dpr, -1.5 * dpr, -1.5 * dpr);
      }
      ctx.restore();
    }

    // Krok 5: ziarno na całości; jedno ziarenko = 1 px CSS.
    if (s.noise > 0) {
      const pattern = ctx.createPattern(getNoise(), "repeat");
      if (pattern) {
        pattern.setTransform(new DOMMatrix().scale(Math.max(1, dpr)));
        ctx.save();
        ctx.globalAlpha = s.noise;
        ctx.fillStyle = pattern;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }
    }
  };
}
