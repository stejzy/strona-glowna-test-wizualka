import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { RevealStyle } from "./variants/types";

type Options = {
  viewBox: { w: number; h: number };
  /** "xy" – najbliższy punkt na ścieżce, "y" – tylko po wysokości (ścieżka pionowa na mobile). */
  axis: "xy" | "y";
  start: string;
  end: string;
  style: RevealStyle;
};

type Marker = {
  el: HTMLElement;
  tl: gsap.core.Timeline;
  at: number;
  on: boolean;
};

const SAMPLES = 800;

/** Opóźnienie szlaku za scrollem (s). Mniej = szlak i etapy nadążają przy szybkim przewijaniu. */
const SCRUB = 0.55;
/** O ile wcześniej (ułamek ścieżki) etap startuje, zanim szlak do niego dojdzie – pinezka zdąży spaść. */
const LEAD = 0.015;
/** Tempo animacji pojawiania się etapu (1 = bazowe). */
const PLAY_SPEED = 1.2;

/**
 * Animacja jednego układu (desktop albo mobile):
 * - ścieżka wypełnia się kolorem wraz ze scrollem (scrub),
 * - kiedy wypełnienie dojdzie do etapu, pojawia się znacznik i opis,
 * - na końcu ścieżki odpala się meta.
 * Zwraca funkcję sprzątającą.
 */
export function animateLayout(layout: HTMLElement, opts: Options) {
  const stage = layout.querySelector<HTMLElement>("[data-stage]")!;
  const base = layout.querySelector<SVGPathElement>("[data-base]")!;
  const trails = Array.from(layout.querySelectorAll<SVGPathElement>("[data-trail]"));
  const head = layout.querySelector<HTMLElement>("[data-head]");

  // Próbki ścieżki w jednostkach viewBox – nie zależą od rozmiaru ekranu.
  const total = base.getTotalLength();
  const samples = Array.from({ length: SAMPLES + 1 }, (_, i) => {
    const p = base.getPointAtLength((total * i) / SAMPLES);
    return { t: i / SAMPLES, x: p.x, y: p.y };
  });

  const nearestT = (x: number, y: number) => {
    let best = 0;
    let bestD = Infinity;
    for (const s of samples) {
      const d = opts.axis === "y" ? Math.abs(s.y - y) : (s.x - x) ** 2 + (s.y - y) ** 2;
      if (d < bestD) {
        bestD = d;
        best = s.t;
      }
    }
    return best;
  };

  const markers: Marker[] = Array.from(layout.querySelectorAll<HTMLElement>("[data-marker]")).map((el) => ({
    el,
    tl: buildReveal(el, opts.style),
    at: el.hasAttribute("data-end") ? 0.985 : 0,
    on: false,
  }));

  // Ścieżka ma `vector-effect: non-scaling-stroke`, więc przerywanie obrysu liczy się
  // w pikselach ekranu, a nie w jednostkach viewBox. Dlatego mierzymy jej długość na ekranie.
  let screenLen = 0;
  const proxy = { p: 0 };

  const paintTrail = () => {
    for (const t of trails) {
      t.style.strokeDasharray = `${screenLen + 2} ${screenLen + 2}`;
      t.style.strokeDashoffset = `${screenLen * (1 - proxy.p)}`;
    }
  };

  // Gdzie na ścieżce leży każdy etap – liczone z położenia punktu zaczepienia znacznika.
  const measure = () => {
    const box = stage.getBoundingClientRect();
    const sx = box.width / opts.viewBox.w;
    const sy = box.height / opts.viewBox.h;
    screenLen = 0;
    for (let i = 1; i < samples.length; i++) {
      screenLen += Math.hypot((samples[i].x - samples[i - 1].x) * sx, (samples[i].y - samples[i - 1].y) * sy);
    }
    paintTrail();

    for (const m of markers) {
      if (m.el.hasAttribute("data-end")) continue;
      const tip = m.el.querySelector<HTMLElement>("[data-tip]");
      if (!tip) continue;
      const r = tip.getBoundingClientRect();
      const x = ((r.left + r.width / 2 - box.left) / box.width) * opts.viewBox.w;
      const y = ((r.top + r.height / 2 - box.top) / box.height) * opts.viewBox.h;
      m.at = nearestT(x, y);
    }
  };

  let lastP = -1;
  const update = () => {
    const p = proxy.p;
    if (p === lastP) return;
    lastP = p;
    paintTrail();

    if (head) {
      const pt = base.getPointAtLength(total * p);
      gsap.set(head, {
        left: `${(pt.x / opts.viewBox.w) * 100}%`,
        top: `${(pt.y / opts.viewBox.h) * 100}%`,
        autoAlpha: p > 0.003 && p < 0.985 ? 1 : 0,
      });
    }

    for (const m of markers) {
      const isEnd = m.el.hasAttribute("data-end");
      const on = p >= (isEnd ? m.at : Math.max(0.001, m.at - LEAD));
      if (on === m.on) continue;
      m.on = on;
      if (on) m.tl.timeScale(PLAY_SPEED).play();
      else m.tl.timeScale(1.8).reverse();
    }
  };

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: stage,
      start: opts.start,
      end: opts.end,
      scrub: SCRUB,
      invalidateOnRefresh: true,
    },
  });
  tl.fromTo(proxy, { p: 0 }, { p: 1, ease: "none", duration: 1 });

  // Stan sprawdzamy co klatkę, a nie w onUpdate osi czasu: ScrollTrigger.refresh() (zmiana wariantu,
  // załadowanie strony, zmiana rozmiaru) przestawia postęp bez wywołania onUpdate i etapy rozjeżdżały się ze szlakiem.
  const onRefresh = () => {
    measure();
    lastP = -1;
  };
  measure();
  update();
  gsap.ticker.add(update);  ScrollTrigger.addEventListener("refresh", onRefresh);

  return () => {
    gsap.ticker.remove(update);
    ScrollTrigger.removeEventListener("refresh", onRefresh);
    for (const m of markers) m.tl.kill();
    for (const t of trails) {
      t.style.strokeDasharray = "";
      t.style.strokeDashoffset = "";
    }
  };
}

/** Pokazuje wszystko od razu – dla osób z włączonym „ogranicz ruch”. */
export function showStatic(layout: HTMLElement) {
  gsap.set(
    layout.querySelectorAll(
      "[data-ripple], [data-burst], [data-head], [data-coin], [data-sparkle], [data-confetti]",
    ),
    { autoAlpha: 0 },
  );
  layout.querySelectorAll<HTMLElement>("[data-tilt]").forEach((b) => {
    gsap.set(b, { rotate: Number(b.dataset.tilt ?? 0) });
  });
}

/* ───────────────────────── Pojawianie się etapu / mety ───────────────────────── */

type Q = {
  one: <T extends Element = HTMLElement>(s: string) => T | null;
  all: (s: string) => Element[];
};

/** Kiedy (w sekundach od startu) znacznik „uderza” w ścieżkę – wtedy idzie fala i tekst. */
const IMPACT: Record<RevealStyle, number> = { pin: 0.3, stamp: 0.28, trail: 0.25, neon: 0.08 };

function buildReveal(el: HTMLElement, style: RevealStyle) {
  const q: Q = {
    one: <T extends Element = HTMLElement>(s: string) => el.querySelector<T>(s),
    all: (s) => Array.from(el.querySelectorAll(s)),
  };
  const tl = gsap.timeline({ paused: true });

  addMarker(tl, q);
  addFinish(tl, q);
  addEffects(tl, q, IMPACT[style]);
  addText(tl, q, style);

  return tl;
}

/** Znaczniki etapów – jeden z czterech typów, zależnie od tego, co wariant narysował. */
function addMarker(tl: gsap.core.Timeline, q: Q) {
  const pin = q.one("[data-pin]");
  if (pin) {
    // Pinezka spada i wbija się z odbiciem.
    tl.fromTo(pin, { y: -80, rotate: -22, autoAlpha: 0 }, { y: 0, rotate: 0, autoAlpha: 1, duration: 0.55, ease: "bounce.out" }, 0);
  }

  const mark = q.one("[data-mark]");
  if (mark) {
    // Celownik „przybity” z góry jak pieczątka: duży i obrócony → na miejsce.
    tl.fromTo(mark, { scale: 2.6, rotate: 45, autoAlpha: 0 }, { scale: 1, rotate: 0, autoAlpha: 1, duration: 0.3, ease: "power4.in" }, 0);
    tl.to(mark, { keyframes: { x: [0, -3, 3, -1, 0] }, duration: 0.25, ease: "none" }, 0.3);
  }

  const flagpole = q.one("[data-flagpole]");
  const flagcloth = q.one("[data-flagcloth]");
  if (flagpole) {
    gsap.set(flagpole, { transformOrigin: "50% 100%" });
    tl.fromTo(flagpole, { scaleY: 0 }, { scaleY: 1, duration: 0.3, ease: "power3.out" }, 0);
  }
  if (flagcloth) {
    gsap.set(flagcloth, { transformOrigin: "0% 50%" });
    tl.fromTo(flagcloth, { scaleX: 0, autoAlpha: 0 }, { scaleX: 1, autoAlpha: 1, duration: 0.6, ease: "elastic.out(1, 0.45)" }, 0.22);
  }
  // Ślad wbicia w ziemię – pojawia się dopiero, gdy drzewce dotknie ścieżki.
  const hole = q.one("[data-hole]");
  if (hole) {
    tl.fromTo(hole, { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.25, ease: "power2.out" }, 0.18);
  }

  const ring = q.one("[data-ring]");
  if (ring) {
    tl.fromTo(ring, { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.8, ease: "elastic.out(1, 0.4)" }, 0);
  }
}

/** Elementy mety – każdy wariant używa innych. */
function addFinish(tl: gsap.core.Timeline, q: Q) {
  // Flaga w szachownicę: drzewce rośnie, płótno się rozwija.
  const pole = q.one("[data-pole]");
  const cloth = q.one("[data-cloth]");
  if (pole) {
    gsap.set(pole, { transformOrigin: "50% 100%" });
    tl.fromTo(pole, { scaleY: 0 }, { scaleY: 1, duration: 0.4, ease: "power3.out" }, 0);
  }
  if (cloth) {
    gsap.set(cloth, { transformOrigin: "0% 50%" });
    tl.fromTo(cloth, { scaleX: 0, autoAlpha: 0 }, { scaleX: 1, autoAlpha: 1, duration: 0.55, ease: "back.out(2.4)" }, 0.32);
  }

  // Pieczątka „GOTOWE”: spada z dużej skali i przybija.
  const stamp = q.one<HTMLElement>("[data-stamp]");
  if (stamp) {
    const tilt = Number(stamp.dataset.tilt ?? 0);
    tl.fromTo(
      stamp,
      { scale: 3, rotate: tilt - 25, autoAlpha: 0 },
      { scale: 1, rotate: tilt, autoAlpha: 1, duration: 0.35, ease: "power4.in" },
      0,
    );
    tl.to(stamp, { keyframes: { scale: [1, 1.06, 1] }, duration: 0.25, ease: "power1.out" }, 0.35);
  }

  // Skrzynia skarbów: wieko się otwiera, świeci, wyskakują monety i iskry.
  const lid = q.one("[data-lid]");
  if (lid) {
    gsap.set(lid, { transformOrigin: "0% 100%" });
    tl.fromTo(lid, { rotate: 0 }, { rotate: -38, duration: 0.6, ease: "back.out(3)" }, 0.15);
    tl.to(lid, { keyframes: { rotate: [-38, -32, -38] }, duration: 0.4, ease: "sine.inOut" }, 0.75);
  }
  const glow = q.one("[data-glow]");
  if (glow) {
    tl.fromTo(glow, { scale: 0.3, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.7, ease: "power2.out" }, 0.25);
  }
  q.all("[data-coin]").forEach((coin, i) => {
    const x = (i - 1) * 28;
    tl.fromTo(
      coin,
      { x: 0, y: 0, autoAlpha: 0, rotate: 0 },
      {
        keyframes: [
          { x: x * 0.6, y: -70 - (i % 2) * 18, autoAlpha: 1, rotate: x, duration: 0.35, ease: "power2.out" },
          { x, y: -40 - (i % 2) * 10, duration: 0.4, ease: "bounce.out" },
        ],
      },
      0.3 + i * 0.06,
    );
  });
  q.all("[data-sparkle]").forEach((s, i) => {
    tl.fromTo(
      s,
      { scale: 0, autoAlpha: 0, rotate: 0 },
      { keyframes: { scale: [0, 1.2, 0], autoAlpha: [0, 1, 0], rotate: [0, 90] }, duration: 0.8, ease: "power1.inOut" },
      0.4 + i * 0.09,
    );
  });

  // Puchar: wyskakuje sprężyście, potem konfetti.
  const trophy = q.one("[data-trophy]");
  if (trophy) {
    tl.fromTo(trophy, { scale: 0, y: 40, autoAlpha: 0 }, { scale: 1, y: 0, autoAlpha: 1, duration: 0.9, ease: "elastic.out(1, 0.5)" }, 0);
  }
  q.all("[data-confetti]").forEach((c, i) => {
    const angle = (i / 18) * Math.PI * 2 + (i % 3) * 0.3;
    const dist = 110 + (i % 4) * 30;
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist * 0.7 - 60;
    tl.fromTo(
      c,
      { x: 0, y: 0, rotate: 0, autoAlpha: 0 },
      {
        keyframes: [
          { x: dx, y: dy, rotate: 180 + i * 40, autoAlpha: 1, duration: 0.6, ease: "power3.out" },
          { y: dy + 90, rotate: 360 + i * 40, autoAlpha: 0, duration: 0.9, ease: "power1.in" },
        ],
      },
      0.25 + (i % 5) * 0.02,
    );
  });
}

/** Fala w miejscu „uderzenia” i rozbłysk. */
function addEffects(tl: gsap.core.Timeline, q: Q, impact: number) {
  const ripple = q.one("[data-ripple]");
  if (ripple) {
    gsap.set(ripple, { autoAlpha: 0, scale: 0 });
    tl.to(ripple, { keyframes: { scale: [0, 3.2], autoAlpha: [1, 0] }, duration: 0.7, ease: "power2.out" }, impact);
  }
  const burst = q.one("[data-burst]");
  if (burst) {
    gsap.set(burst, { autoAlpha: 0, scale: 0.2 });
    tl.to(burst, { keyframes: { scale: [0.2, 1.15], autoAlpha: [0, 1, 1, 0] }, duration: 1, ease: "power2.out" }, impact + 0.05);
  }
}

/** Nazwa etapu i opis – cztery charaktery ruchu. */
function addText(tl: gsap.core.Timeline, q: Q, style: RevealStyle) {
  const eyebrow = q.one("[data-eyebrow]");
  const title = q.one("[data-title]");
  const bubble = q.one<HTMLElement>("[data-bubble]");
  const tilt = Number(bubble?.dataset.tilt ?? 0);

  switch (style) {
    case "pin":
      if (eyebrow) tl.fromTo(eyebrow, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: "power2.out" }, 0.2);
      if (title) tl.fromTo(title, { yPercent: 110 }, { yPercent: 0, duration: 0.65, ease: "power4.out" }, 0.25);
      if (bubble)
        tl.fromTo(bubble, { autoAlpha: 0, scale: 0.6, rotate: 0 }, { autoAlpha: 1, scale: 1, rotate: tilt, duration: 0.55, ease: "back.out(2)" }, 0.45);
      break;

    case "stamp":
      // Rysunek techniczny: tekst „wycinany” od lewej, opis wsuwa się po linii.
      if (eyebrow) tl.fromTo(eyebrow, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2, ease: "none" }, 0.3);
      if (title)
        tl.fromTo(
          title,
          { clipPath: "inset(0% 100% 0% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 0.55, ease: "power3.inOut" },
          0.32,
        );
      if (bubble)
        tl.fromTo(bubble, { autoAlpha: 0, y: 18, rotate: tilt }, { autoAlpha: 1, y: 0, rotate: tilt, duration: 0.45, ease: "power3.out" }, 0.55);
      break;

    case "trail":
      // Szlak: napis wjeżdża z lekkim przechyłem, karteczka „przyklejana” z obrotem.
      if (eyebrow) tl.fromTo(eyebrow, { autoAlpha: 0, x: -12 }, { autoAlpha: 1, x: 0, duration: 0.35, ease: "power2.out" }, 0.2);
      // Bez obrotu: obrócony tytuł wystawałby rogiem spod maski, zanim się pojawi.
      if (title) tl.fromTo(title, { yPercent: 115 }, { yPercent: 0, duration: 0.7, ease: "back.out(1.6)" }, 0.25);
      if (bubble)
        tl.fromTo(
          bubble,
          { autoAlpha: 0, y: -40, rotate: tilt - 14, scale: 1.08 },
          { autoAlpha: 1, y: 0, rotate: tilt, scale: 1, duration: 0.6, ease: "back.out(2.5)" },
          0.45,
        );
      break;

    case "neon":
      // Neon: napis zapala się z rozmycia, podpis mruga jak świetlówka.
      if (eyebrow)
        tl.fromTo(eyebrow, { autoAlpha: 0 }, { keyframes: { autoAlpha: [0, 1, 0.2, 1, 0.4, 1] }, duration: 0.5, ease: "none" }, 0.1);
      if (title)
        tl.fromTo(
          title,
          { autoAlpha: 0, filter: "blur(14px)", scale: 1.08 },
          { autoAlpha: 1, filter: "blur(0px)", scale: 1, duration: 0.7, ease: "power2.out" },
          0.15,
        );
      if (bubble)
        tl.fromTo(bubble, { autoAlpha: 0, y: 14, rotate: tilt }, { autoAlpha: 1, y: 0, rotate: tilt, duration: 0.5, ease: "power2.out" }, 0.4);
      break;
  }
}
