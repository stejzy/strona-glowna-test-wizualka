import type { CSSProperties } from "react";
import type { DemoVariant } from "@/components/demo/DemoBar";

/**
 * Kategoria „Kolor” w podglądzie: czym zastąpić pomarańcz (kolor akcentu) w całym hero.
 *
 * Kolory marki to zmienne CSS z globals.css (--color-orange, --color-orange-deep, --color-rust), więc wariant
 * nadpisuje je na elemencie .hero-fold (i loaderze) – wszystkie klasy bg-orange / text-orange-deep itd. łapią to same.
 * - --color-orange       wypełnienia (kółka ze strzałką w przyciskach, tło loadera)
 * - --color-orange-deep  tekst na jasnym tle (logo, rotujące słowo, pomarańczowy tytuł)
 * - --color-rust         ciemniejszy tekst (hover linku, słowo w loaderze)
 * - --k3-on-accent       strzałka na wypełnieniu (czarna na jasnym akcencie, jasna na ciemnym)
 * - --k3-accent-on-dark  akcent na czarnym tle (menu mobilne)
 * - --k3-wipe-a/b        gradient zasłon loadera
 * - --k3-accent-fill     gradient kółek (warianty G); --k3-text-bg / --k3-text-fill – napis-gradient (.k3-accent-text)
 * Warstwice chmurkowe w rogach mają własne kolory (SVG) – `topo` (undefined = oryginalne pomarańczowe).
 *
 * Lime jest za jasny na tekst na białym tle, więc tekst „akcentowy” jest wtedy czarny, a limonka zostaje
 * w wypełnieniach, podkreśleniu rotującego słowa i chmurkach.
 */
export type Accent = DemoVariant & {
  vars?: CSSProperties;
  topo?: { layers: [string, string][]; shadow: string };
  /** Ziarno na warstwicach (warianty-gradienty, jak druk w inspiracji). */
  grain?: boolean;
};

/** Warstwy od najjaśniejszej do rdzenia: mieszanka bieli z kolorem w rosnących proporcjach (dół odrobinę mocniej). */
const STEPS = [0.06, 0.12, 0.2, 0.29, 0.39, 0.5, 0.61, 0.72, 0.83, 0.93, 1];

function mix(hex: string, t: number) {
  const n = parseInt(hex.slice(1), 16);
  const ch = (shift: number) => Math.round(255 + (((n >> shift) & 255) - 255) * t);
  return `#${[16, 8, 0].map((s) => ch(s).toString(16).padStart(2, "0")).join("")}`;
}

function topo(hex: string, shadow: string): Accent["topo"] {
  return { layers: STEPS.map((t) => [mix(hex, t), mix(hex, Math.min(1, t * 1.08))]), shadow };
}

const vars = (v: Record<string, string>) => v as CSSProperties;

/** Płynne przejście między dwoma kolorami (t = 0 → a, t = 1 → b). */
function lerp(a: string, b: string, t: number) {
  const na = parseInt(a.slice(1), 16);
  const nb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((na >> s) & 255) + (((nb >> s) & 255) - ((na >> s) & 255)) * t);
  return `#${[16, 8, 0].map((s) => ch(s).toString(16).padStart(2, "0")).join("")}`;
}

/** Warstwice-gradient: zewnętrzne warstwy od bieli do koloru `a`, głębsze od `a` do rdzenia w kolorze `b`. */
function gradientTopo(a: string, b: string, shadow: string): Accent["topo"] {
  const at = (t: number) => (t <= 0.5 ? mix(a, t / 0.5) : lerp(a, b, (t - 0.5) / 0.5));
  return { layers: STEPS.map((t) => [at(t), at(Math.min(1, t * 1.06))]), shadow };
}

/**
 * Wariant-gradient. `a` → `b`: kolory warstwic (b w rogu). `text`: gradient napisów (logo, rotujące słowo,
 * pomarańczowy tytuł) – ciemniejszy niż a/b, żeby był czytelny na bieli. `fill`: wypełnienie kółek w przyciskach.
 */
function gradient(
  v: { id: string; name: string; note: string },
  c: { a: string; b: string; text: [string, string]; fill: string; on: string; onDark: string; shadow: string },
): Accent {
  return {
    ...v,
    grain: true,
    vars: vars({
      "--color-orange": c.b,
      "--color-orange-deep": c.text[0],
      "--color-rust": c.text[1],
      "--k3-accent-fill": c.fill,
      "--k3-text-bg": `linear-gradient(90deg, ${c.text[0]}, ${c.text[1]})`,
      "--k3-text-fill": "transparent",
      "--k3-on-accent": c.on,
      "--k3-accent-on-dark": c.onDark,
      "--k3-wipe-a": c.a,
      "--k3-wipe-b": c.b,
    }),
    topo: gradientTopo(c.a, c.b, c.shadow),
  };
}

export const ACCENTS: Accent[] = [
  {
    id: "O",
    name: "Pomarańczowy",
    note: "Oryginalny akcent K3Flow (#FF4D00): pomarańczowe chmurki w rogach, logo, rotujące słowo i kółka w przyciskach.",
  },
  {
    id: "N",
    name: "Navy",
    note: "Granat #0B1A5C („depth”) zamiast pomarańczu: granatowe chmurki, logo i rotujące słowo, granatowe kółka z jasną strzałką.",
    vars: vars({
      "--color-orange": "#0B1A5C",
      "--color-orange-deep": "#0B1A5C",
      "--color-rust": "#1E3A9E",
      "--k3-on-accent": "#F4F2ED",
      "--k3-accent-on-dark": "#8EA2FF",
      "--k3-wipe-a": "#0B1A5C",
      "--k3-wipe-b": "#1E3A9E",
    }),
    topo: topo("#0B1A5C", "#050B2A"),
  },
  {
    id: "R",
    name: "Royal",
    note: "Królewski niebieski #2F5BFF („primary”) zamiast pomarańczu: niebieskie chmurki, logo i rotujące słowo, niebieskie kółka z białą strzałką.",
    vars: vars({
      "--color-orange": "#2F5BFF",
      "--color-orange-deep": "#2F5BFF",
      "--color-rust": "#1F44D6",
      "--k3-on-accent": "#FFFFFF",
      "--k3-accent-on-dark": "#6F8CFF",
      "--k3-wipe-a": "#2F5BFF",
      "--k3-wipe-b": "#5B7FFF",
    }),
    topo: topo("#2F5BFF", "#0F2A99"),
  },
  {
    id: "A",
    name: "Bleu Abyssal",
    note: "Bardzo ciemny granat #061A3F zamiast pomarańczu: ciemnogranatowe chmurki, logo i rotujące słowo, granatowe kółka z jasną strzałką.",
    vars: vars({
      "--color-orange": "#061A3F",
      "--color-orange-deep": "#061A3F",
      "--color-rust": "#29398E",
      "--k3-on-accent": "#F4F2ED",
      "--k3-accent-on-dark": "#8C9BD9",
      "--k3-wipe-a": "#061A3F",
      "--k3-wipe-b": "#1A2F6B",
    }),
    topo: topo("#061A3F", "#020A1A"),
  },
  {
    id: "H",
    name: "Bleu Horizon",
    note: "Niebieski #29398E zamiast pomarańczu: niebieskie chmurki, logo i rotujące słowo, niebieskie kółka z jasną strzałką.",
    vars: vars({
      "--color-orange": "#29398E",
      "--color-orange-deep": "#29398E",
      "--color-rust": "#1C2866",
      "--k3-on-accent": "#F4F2ED",
      "--k3-accent-on-dark": "#8C9BE6",
      "--k3-wipe-a": "#29398E",
      "--k3-wipe-b": "#4357B8",
    }),
    topo: topo("#29398E", "#121B4D"),
  },
  {
    id: "L",
    name: "Lime",
    note: "Limonka #D4F53C („the accent”) zamiast pomarańczu: limonkowe chmurki, kółka w przyciskach i podkreślenie rotującego słowa. Na białym tle limonka jest nieczytelna jako tekst, więc logo i rotujące słowo są czarne.",
    vars: vars({
      "--color-orange": "#D4F53C",
      "--color-orange-deep": "#111111",
      "--color-rust": "#4D5C00",
      "--k3-on-accent": "#111111",
      "--k3-accent-on-dark": "#D4F53C",
      "--k3-wipe-a": "#C6EA2A",
      "--k3-wipe-b": "#E2FA6A",
    }),
    topo: topo("#D4F53C", "#5B6B00"),
  },
  // ── Gradienty (inspiracja: miękkie kule koloru z ziarnem / rastrem) ──
  gradient(
    {
      id: "G1",
      name: "Róż → pomarańcz",
      note: "Gradient: chmurki od różu (#F98BD6) do pomarańczowego rdzenia w rogu, z ziarnem. Logo, rotujące słowo i pomarańczowy tytuł to napis-gradient róż→pomarańcz, kółka w przyciskach też gradientem.",
    },
    { a: "#F98BD6", b: "#FF4D00", text: ["#E0408F", "#FF4D00"], fill: "linear-gradient(135deg, #F98BD6, #FF4D00)", on: "#111111", onDark: "#F98BD6", shadow: "#B3431A" },
  ),
  gradient(
    {
      id: "G2",
      name: "Pomarańcz → róż",
      note: "Odwrotnie niż G1: zewnętrzne warstwy pomarańczowe, a w rogu świeci różowy rdzeń (jak różowa kula na pomarańczu). Napisy-gradient pomarańcz→róż, kółka – różowa kula na pomarańczu.",
    },
    { a: "#FF4D00", b: "#F98BD6", text: ["#FF4D00", "#E0408F"], fill: "radial-gradient(circle, #F98BD6 25%, #FF4D00 80%)", on: "#111111", onDark: "#FF7A2E", shadow: "#B3431A" },
  ),
  gradient(
    {
      id: "G3",
      name: "Śliwka → niebieski",
      note: "Ciemna śliwka (#7A2149) przechodząca w intensywny niebieski rdzeń (#2F3BFF) – jak niebieska kula na bordowym tle. Napisy-gradient śliwka→niebieski, kółka – niebieska kula na śliwce z jasną strzałką.",
    },
    { a: "#7A2149", b: "#2F3BFF", text: ["#7A2149", "#2F3BFF"], fill: "radial-gradient(circle, #2F3BFF 30%, #7A2149 85%)", on: "#F4F2ED", onDark: "#8E95FF", shadow: "#2A0B19" },
  ),
  gradient(
    {
      id: "G4",
      name: "Niebieski → lawenda",
      note: "Intensywny niebieski (#2F3BFF) z jaśniejszym, lawendowym rdzeniem w rogu (#C3A6FF) – jak lawendowa kula na niebieskim. Napisy-gradient niebieski→fiolet, kółka – lawendowa kula na niebieskim z białą strzałką.",
    },
    { a: "#2F3BFF", b: "#C3A6FF", text: ["#2F3BFF", "#7B4DFF"], fill: "radial-gradient(circle, #C3A6FF 20%, #2F3BFF 80%)", on: "#FFFFFF", onDark: "#B4A2FF", shadow: "#101A8C" },
  ),
  gradient(
    {
      id: "G5",
      name: "Mgła → pomarańcz",
      note: "Chłodna, szaroniebieska mgła (#A9C3C9) z pomarańczowym rdzeniem w rogu (#FF4D00) – jak pomarańczowa kula na szaroniebieskim. Napisy-gradient morski szary→pomarańcz, kółka – pomarańczowa kula we mgle.",
    },
    { a: "#A9C3C9", b: "#FF4D00", text: ["#4F7A86", "#FF4D00"], fill: "radial-gradient(circle, #FF4D00 30%, #A9C3C9 85%)", on: "#111111", onDark: "#FF7A2E", shadow: "#4F6A70" },
  ),
];
