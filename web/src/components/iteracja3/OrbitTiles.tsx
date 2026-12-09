"use client";

import { useEffect, useRef } from "react";
import { useOrbitAllowed, useTilesMode } from "./bgVariant";
import { ORBIT_HOVER_SPEED, ORBIT_ICON_PATHS, ORBIT_REVOLUTION_S, ORBIT_TILES as TILES } from "./orbitData";

/**
 * Plakietki krążące wokół postaci – wersja CSS (prototyp, porównanie z OrbitTiles3D). Każda plakietka to element HTML (jednolite tło, cienka
 * ramka – bez szkła i poświaty). Warstwa .i3-orbit leży obok pudełka zdjęcia, z tą samą geometrią, ale bez przycinania (hero.css), więc
 * plakietki mogą wyjść poza jego brzegi. Pozycje liczy pętla rAF: plakietki jadą po pochylonej elipsie (widok lekko z góry),
 * z tyłu są mniejsze i bledsze, z przodu większe. Zdjęcie ma przezroczyste tło i z-index 1 (hero.css), więc plakietka
 * z tyłu (z-index 0) chowa się za postacią, a z przodu (z-index 2) przechodzi przed nią.
 * Po najechaniu na zdjęcie ruch zwalnia; przy prefers-reduced-motion plakietki stoją. Pętla śpi poza ekranem.
 */

export function OrbitTiles() {
  const allowed = useOrbitAllowed();
  const tilesMode = useTilesMode();
  const mode = allowed ? tilesMode : "photo";
  const wrapRef = useRef<HTMLDivElement>(null);
  const tileRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const box = wrap?.parentElement?.querySelector<HTMLElement>(".i3-imageBox"); // zdjęcie – zwalnianie po najechaniu
    if (!wrap || !box || mode !== "css") return;
    const tiles = tileRefs.current;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let angle = 0; // obrót całej orbity (rad)
    let speed = 1;
    let hover = false;
    const onEnter = () => (hover = true);
    const onLeave = () => (hover = false);
    box.addEventListener("pointerenter", onEnter);
    box.addEventListener("pointerleave", onLeave);

    const place = () => {
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      // Środek orbity na wysokości twarzy; elipsa szeroka i płaska (pochylenie), przód nieco niżej niż tył.
      const cx = w * 0.5;
      const cy = h * 0.46;
      const rx = w * 0.38;
      const ry = h * 0.07;
      tiles.forEach((el, i) => {
        if (!el) return;
        const a = angle + (i / TILES.length) * Math.PI * 2;
        const depth = Math.cos(a); // 1 – najbliżej, −1 – najdalej
        const front = (depth + 1) / 2;
        const x = cx + rx * Math.sin(a);
        const y = cy + TILES[i].h * h + ry * depth;
        const scale = 0.74 + 0.3 * front;
        const turn = -Math.sin(a) * 32; // plakietka lekko obraca się w stronę ruchu
        el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%) perspective(600px) rotateY(${turn.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
        el.style.opacity = (0.4 + 0.6 * front).toFixed(3);
        el.style.zIndex = depth > 0 ? "2" : "0";
      });
    };

    let onScreen = true;
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
    });
    io.observe(wrap);

    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (!onScreen || document.hidden) return;
      speed += ((hover ? ORBIT_HOVER_SPEED : 1) - speed) * Math.min(1, dt * 4); // płynne zwalnianie / przyspieszanie
      angle += ((Math.PI * 2) / ORBIT_REVOLUTION_S) * speed * dt;
      place();
    };

    place();
    const ro = new ResizeObserver(place);
    ro.observe(wrap);
    if (!reduceMotion) raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      box.removeEventListener("pointerenter", onEnter);
      box.removeEventListener("pointerleave", onLeave);
    };
  }, [mode]);

  if (mode !== "css") return null;
  return (
    <div ref={wrapRef} className="i3-orbit" aria-hidden="true">
      {TILES.map((t, i) => (
        <span
          key={t.label}
          ref={(el) => {
            tileRefs.current[i] = el;
          }}
          className={`i3-orbitTile${t.dark ? " i3-orbitTileDark" : ""}`}
        >
          <span className="i3-orbitIcon">
            <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d={ORBIT_ICON_PATHS[t.icon]} />
            </svg>
          </span>
          {t.label}
        </span>
      ))}
    </div>
  );
}
