"use client";

import { useEffect, useRef } from "react";

const RAMP = ".,-~:;=!*#$@";
const LINE_H = 15; // px – wysokość wiersza (font 12/15)
const HOT_R = 12; // promień „gorącego punktu” w znakach
const FRAME_MS = 90; // ok. 11 klatek/s – jak w projekcie

/**
 * Tło z falujących znaków ASCII. Pod kursorem (lub palcem) pojawia się pomarańczowy „gorący punkt”;
 * po 2,5 s bez ruchu punkt sam wędruje po polu. Rysujemy dwie warstwy tekstu (szarą i pomarańczową),
 * aktualizując je bezpośrednio w DOM, bez przerysowywania Reacta.
 * Pauza, gdy sekcja jest poza ekranem lub karta jest ukryta; „ogranicz ruch” = jedna nieruchoma klatka.
 */
export function AsciiField({ baseColor = "#D3CFC5", hotColor = "#FF4D00" }: { baseColor?: string; hotColor?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const baseRef = useRef<HTMLPreElement>(null);
  const hotRef = useRef<HTMLPreElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current!;
    const basePre = baseRef.current!;
    const hotPre = hotRef.current!;
    const host = wrap.closest("section") ?? wrap;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let cols = 0;
    let rows = 0;
    let charW = 7.2;
    let t = 0;
    let mx = -99;
    let my = -99;
    let lastMove = 0;
    let visible = true;

    const measure = () => {
      const probe = document.createElement("span");
      probe.textContent = "M".repeat(100);
      probe.style.cssText = "position:absolute;visibility:hidden;white-space:pre;font:inherit";
      basePre.appendChild(probe);
      charW = probe.getBoundingClientRect().width / 100 || 7.2;
      probe.remove();
      cols = Math.ceil(wrap.clientWidth / charW) + 1;
      rows = Math.ceil(wrap.clientHeight / LINE_H) + 1;
    };

    const render = () => {
      let hx = mx;
      let hy = my;
      if (reduce) {
        hx = -99;
        hy = -99;
      } else if (Date.now() - lastMove > 2500) {
        hx = cols * (0.5 + 0.38 * Math.sin(t / 45));
        hy = rows * (0.5 + 0.32 * Math.sin(t / 31));
      }
      const base: string[] = [];
      const hot: string[] = [];
      for (let r = 0; r < rows; r++) {
        let b = "";
        let h = "";
        for (let c = 0; c < cols; c++) {
          const v =
            Math.sin(c * 0.075 + t * 0.11) + Math.sin(r * 0.19 - t * 0.07) + Math.sin((c + r * 2) * 0.04 + t * 0.05);
          const n = (v + 3) / 6;
          const dx = c - hx;
          const dy = (r - hy) * 2.1;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < HOT_R) {
            const k = 1 - d / HOT_R;
            h += RAMP[Math.min(11, Math.floor((n * 0.45 + k * 0.75) * 12))];
            b += " ";
          } else {
            b += n < 0.5 ? " " : RAMP[Math.min(11, Math.floor(((n - 0.5) / 0.5) * 12))];
            h += " ";
          }
        }
        base.push(b);
        hot.push(h);
      }
      basePre.textContent = base.join("\n");
      hotPre.textContent = hot.join("\n");
    };

    const onPointer = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      mx = (e.clientX - rect.left) / charW;
      my = (e.clientY - rect.top) / LINE_H;
      lastMove = Date.now();
    };
    host.addEventListener("pointermove", onPointer as EventListener);
    host.addEventListener("pointerdown", onPointer as EventListener);

    const ro = new ResizeObserver(() => {
      measure();
      render();
    });
    ro.observe(wrap);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    io.observe(wrap);

    measure();
    render();
    const timer = reduce
      ? 0
      : window.setInterval(() => {
          if (!visible || document.hidden) return;
          t += 1;
          render();
        }, FRAME_MS);

    return () => {
      window.clearInterval(timer);
      host.removeEventListener("pointermove", onPointer as EventListener);
      host.removeEventListener("pointerdown", onPointer as EventListener);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  const pre = "absolute inset-0 m-0 overflow-hidden whitespace-pre font-mono text-[12px] leading-[15px] pointer-events-none select-none";
  return (
    <div ref={wrapRef} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <pre ref={baseRef} className={`${pre} font-normal`} style={{ color: baseColor }} />
      <pre ref={hotRef} className={`${pre} font-bold`} style={{ color: hotColor }} />
    </div>
  );
}
