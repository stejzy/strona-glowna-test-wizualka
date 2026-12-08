"use client";

import gsap from "gsap";

/* ───────────────────────── Hero pod loaderem ───────────────────────── */

/** Elementy pierwszego ekranu, którymi sterują loadery. */
export function heroTargets() {
  const fold = document.querySelector<HTMLElement>(".hero-fold");
  if (!fold) return null;
  const header = fold.querySelector<HTMLElement>("header");
  const logo = fold.querySelector<HTMLElement>('header a[aria-label^="K3Flow"] > span');
  const title = fold.querySelector<HTMLElement>("h1");
  const badges = Array.from(fold.querySelectorAll<HTMLElement>("h1 ~ div > span"));
  const bottom = Array.from(fold.querySelectorAll<HTMLElement>(".hero-fit-gap > *"));
  // Warstwy plam tła (wariant N/O). Ich `d` zmienia się w animacji powiewu – my ruszamy tylko skalą.
  const layers = Array.from(fold.querySelectorAll<SVGPathElement>(":scope > div[aria-hidden] > svg path"));
  // Pole z kartami (K3Flow 9) – ich wejście (animacje CSS) ma ruszyć dopiero przy odsłonięciu hero.
  const deck = fold.querySelector<HTMLElement>("[data-showcase]");
  return { fold, header, logo, title, badges, bottom, layers, deck };
}

export type HeroTargets = NonNullable<ReturnType<typeof heroTargets>>;

/** Ukrywa treść hero przed loaderem (plakietki tylko przezroczystością – mają obrót z CSS). */
export function hideHero(t: HeroTargets, { header = false }: { header?: boolean } = {}) {
  gsap.set([t.title, ...t.bottom], { autoAlpha: 0, y: 40 });
  gsap.set(t.badges, { autoAlpha: 0 });
  if (t.logo) gsap.set(t.logo, { autoAlpha: 0 });
  if (header && t.header) gsap.set(t.header, { autoAlpha: 0 });
  if (t.deck) gsap.set(t.deck, { autoAlpha: 0 });
  // Warstwy plam: zaczynają od zera, rosną od rogu ekranu (rdzeń plamy jest w lewym górnym rogu jej układu).
  gsap.set(t.layers, { scale: 0, opacity: 0, svgOrigin: "-70 -60" });
}

/** Dokłada do osi czasu wyrastanie plam z rogów: najpierw rdzeń, potem kolejne warstwy na zewnątrz. */
export function growLayers(tl: gsap.core.Timeline, t: HeroTargets, at: gsap.Position, duration = 0.8) {
  tl.to(t.layers, { scale: 1, opacity: 1, duration, ease: "power2.out", stagger: { each: duration / 18, from: "end" } }, at);
}

/** Dokłada do osi czasu wejście treści hero (tytuł, opis, przyciski, plakietki). */
export function revealHero(tl: gsap.core.Timeline, t: HeroTargets, at: gsap.Position) {
  tl.to(t.title, { autoAlpha: 1, y: 0, duration: 0.7, ease: "power3.out" }, at);
  tl.to(t.bottom, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.08 }, "<0.12");
  tl.to(t.badges, { autoAlpha: 1, duration: 0.4, stagger: 0.07 }, "<0.1");
  if (t.header) tl.to(t.header, { autoAlpha: 1, duration: 0.5 }, at);
  if (t.deck) tl.add(() => dealDeck(t.deck!), "<0.2");
}

/** Pokazuje pole z kartami i odtwarza od początku ich animacje CSS (wejście, kołysanie). */
function dealDeck(deck: HTMLElement) {
  gsap.set(deck, { autoAlpha: 1 });
  deck.getAnimations({ subtree: true }).forEach((a) => {
    a.cancel();
    a.play();
  });
}

/** Przywraca wszystko do stanu z CSS (po zakończeniu lub przerwaniu loadera). */
export function restoreHero(t: HeroTargets) {
  const all = [t.title, ...t.bottom, ...t.badges, t.logo, t.header, t.deck].filter(Boolean) as HTMLElement[];
  gsap.set(all, { clearProps: "opacity,visibility,transform,translate,rotate,scale" });
  gsap.set(t.layers, { clearProps: "transform,opacity" });
}

/** Przesunięcie i skala elementu `from`, żeby wylądował na `to` (środek na środek). */
export function flyTo(from: Element, to: Element) {
  const a = from.getBoundingClientRect();
  const b = to.getBoundingClientRect();
  return {
    x: b.left + b.width / 2 - (a.left + a.width / 2),
    y: b.top + b.height / 2 - (a.top + a.height / 2),
    scale: b.width / a.width,
  };
}

/** Gotowość strony: fonty załadowane i minimalny czas trwania „ładowania”. */
export function whenReady(minMs: number) {
  return Promise.all([document.fonts?.ready ?? Promise.resolve(), new Promise((r) => setTimeout(r, minMs))]);
}
