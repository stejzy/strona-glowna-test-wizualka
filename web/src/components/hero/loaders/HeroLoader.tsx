"use client";

import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { CumoMark } from "../CumoLogo";
import { flyTo, growLayers, heroTargets, hideHero, restoreHero, revealHero, whenReady } from "./parts";

const MIN_LOADING_MS = 1100; // minimalny czas „ładowania” – nawet gdy strona jest gotowa od razu
const WORDS = ["strony internetowe", "sklepy internetowe", "systemy rezerwacji", "asystentów AI", "automatyzacje"];

/**
 * Loader pierwszego ekranu (intro marki) – „Przypływ z chmurką” (dawniej wariant 4, teraz jedyny).
 * Działa nad gotowym hero: ukrywa jego treść, warstwice tła rosną z rogów, w środku „Tworzymy …”
 * ze zmieniającymi się słowami. Po załadowaniu pomarańczowy chlust z rogów, pojawia się chmurka
 * (dawny znak Cumo), rozgląda się i leci na miejsce logo w nagłówku, gdzie podmienia się na znak K3Flow;
 * chlust cofa się, a treść hero wchodzi. Kliknięcie lub dowolny klawisz pomija animację.
 * Przy „ogranicz ruch” od razu się kończy.
 */
export function HeroLoader({ onDone }: { onDone: () => void }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [word, setWord] = useState(0);

  // useLayoutEffect: hero chowamy przed pierwszym malowaniem, żeby nie mignęło po odświeżeniu strony.
  useLayoutEffect(() => {
    const root = rootRef.current!;
    const t = heroTargets();
    if (!t || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onDone();
      return;
    }
    const q = <T extends Element = HTMLElement>(s: string) => Array.from(root.querySelectorAll<T>(s));
    const one = <T extends Element = HTMLElement>(s: string) => root.querySelector<T>(s)!;
    let cancelled = false;

    const loading = gsap.timeline(); // faza „ładowania”
    const outro = gsap.timeline({ paused: true, onComplete: () => !cancelled && onDone() });

    hideHero(t, { header: true });
    growLayers(loading, t, 0, MIN_LOADING_MS / 1000);
    const wordTimer = window.setInterval(() => setWord((w) => (w + 1) % WORDS.length), 260);
    const splashes = q("[data-splash]");
    const cloud = one("[data-cloud]");
    const face = cloud.querySelector("[data-face]");
    const cheeks = cloud.querySelector("[data-cheeks]");
    gsap.set(cloud, { autoAlpha: 0, scale: 0.6 });
    // Cel lotu liczony w chwili startu lotu (wartości-funkcje) – nagłówek mógł się przesunąć.
    const fly = () => (t.logo ? flyTo(cloud, t.logo) : { x: 0, y: 0, scale: 1 });

    outro
      .to(one("[data-text]"), { autoAlpha: 0, duration: 0.2 })
      .to(splashes, { clipPath: (i: number) => `circle(150% at ${i ? "100% 100%" : "0% 0%"})`, duration: 0.55, ease: "power2.in" }, "<")
      .to(cloud, { autoAlpha: 1, scale: 1, duration: 0.4, ease: "back.out(2.2)" }, "-=0.1")
      // Rozglądanie się: buzia (oczy + uśmiech) w lewo, w prawo i na środek; piegi idą lekko za nią.
      .to(face, { x: -11, duration: 0.32, ease: "power2.inOut" }, "+=0.1")
      .to(cheeks, { x: -4, duration: 0.32, ease: "power2.inOut" }, "<")
      .to(face, { x: 11, duration: 0.45, ease: "power2.inOut" }, "+=0.2")
      .to(cheeks, { x: 4, duration: 0.45, ease: "power2.inOut" }, "<")
      .to([face, cheeks], { x: 0, duration: 0.3, ease: "power2.inOut" }, "+=0.18");
    // Lot na miejsce logo – chmurka ląduje dokładnie w jego rozmiarze, potem podmieniamy ją na prawdziwe logo.
    const flightAt = outro.duration() + 0.05;
    const FLIGHT = 0.85;
    outro
      .to(cloud, { x: () => fly().x, y: () => fly().y, scale: () => fly().scale, duration: FLIGHT, ease: "power3.inOut" }, flightAt)
      .to(splashes, { clipPath: (i: number) => `circle(0% at ${i ? "100% 100%" : "0% 0%"})`, duration: 0.75, ease: "power2.inOut" }, flightAt);
    revealHero(outro, t, flightAt + 0.25);
    outro.set(t.logo ?? {}, { autoAlpha: 1 }, flightAt + FLIGHT).set(cloud, { autoAlpha: 0 }, flightAt + FLIGHT);

    // Gdy strona gotowa (fonty + minimalny czas) – odgrywamy zakończenie.
    whenReady(MIN_LOADING_MS).then(() => {
      if (cancelled) return;
      window.clearInterval(wordTimer);
      outro.play();
    });

    // Pominięcie: klik lub klawisz.
    const skip = () => {
      window.clearInterval(wordTimer);
      loading.progress(1).kill();
      outro.progress(1);
    };
    root.addEventListener("pointerdown", skip);
    window.addEventListener("keydown", skip);

    return () => {
      cancelled = true;
      window.clearInterval(wordTimer);
      root.removeEventListener("pointerdown", skip);
      window.removeEventListener("keydown", skip);
      loading.kill();
      outro.kill();
      restoreHero(t);
    };
  }, [onDone]);

  return (
    <div ref={rootRef} role="presentation" className="fixed inset-0 z-40 cursor-pointer select-none">
      <div
        data-splash
        className="absolute inset-0 bg-orange"
        style={{ clipPath: "circle(0% at 0% 0%)", background: "linear-gradient(135deg,var(--k3-wipe-a,#E9552F),var(--k3-wipe-b,#FF7A2E))" }}
      />
      <div
        data-splash
        className="absolute inset-0 bg-orange"
        style={{ clipPath: "circle(0% at 100% 100%)", background: "linear-gradient(315deg,var(--k3-wipe-a,#E9552F),var(--k3-wipe-b,#FF7A2E))" }}
      />
      <div className="absolute inset-0 flex items-center justify-center">
        <p data-text className="m-0 font-mono text-sm text-muted">
          Tworzymy <span className="text-rust">{WORDS[word]}</span>…
        </p>
        {/* Chmurka z dawnego logo Cumo (bez gałek ocznych) – po lądowaniu podmienia się na znak K3Flow. */}
        <div data-cloud className="absolute size-[140px] text-ink">
          <CumoMark className="size-full" />
        </div>
      </div>
    </div>
  );
}
