"use client";

import { useEffect, useRef, useState } from "react";

type Box = { x: number; y: number; w: number; h: number };

const INK = "rgba(17,17,17,0.45)";
const DIM = "#C93C00"; // kolor linii wymiarowych i opisów
const ARROW = 7;

/** Grot strzałki na końcu linii wymiarowej. */
function Arrow({ x, y, dir }: { x: number; y: number; dir: "left" | "right" | "up" | "down" }) {
  const a = ARROW;
  const pts = {
    left: `${x},${y} ${x + a},${y - a / 2} ${x + a},${y + a / 2}`,
    right: `${x},${y} ${x - a},${y - a / 2} ${x - a},${y + a / 2}`,
    up: `${x},${y} ${x - a / 2},${y + a} ${x + a / 2},${y + a}`,
    down: `${x},${y} ${x - a / 2},${y - a} ${x + a / 2},${y - a}`,
  }[dir];
  return <polygon points={pts} fill={DIM} />;
}

/** Opis na linii wymiarowej – mono, na tle papieru, żeby przerywał linię. */
function Label({ x, y, text, rotate = false }: { x: number; y: number; text: string; rotate?: boolean }) {
  const w = text.length * 7.4 + 14;
  return (
    <g transform={`translate(${x} ${y})${rotate ? " rotate(-90)" : ""}`}>
      <rect x={-w / 2} y={-10} width={w} height={20} fill="#F4F2ED" />
      <text x={0} y={4} textAnchor="middle" fontFamily="var(--font-jetbrains), monospace" fontSize="12" fontWeight="500" fill={DIM}>
        {text}
      </text>
    </g>
  );
}

/**
 * B · Kreślarski arkusz: papier milimetrowy, linie wymiarowe mierzące prawdziwy rozmiar tytułu,
 * znaczniki narożników, a pod kursorem krzyżyk celownika z odczytem współrzędnych.
 */
export function BlueprintBackdrop() {
  const rootRef = useRef<HTMLDivElement>(null);
  const crossRef = useRef<SVGGElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [box, setBox] = useState<Box | null>(null);

  // Mierzymy tekst tytułu (zakres tekstu, a nie całą szerokość bloku) względem pierwszego ekranu.
  useEffect(() => {
    const root = rootRef.current!;
    const fold = (root.closest(".hero-fold") as HTMLElement | null) ?? root.parentElement!;
    const measure = () => {
      const fr = fold.getBoundingClientRect();
      setSize({ w: fr.width, h: fr.height });
      const h1 = fold.querySelector("h1");
      if (!h1) return;
      const range = document.createRange();
      range.selectNodeContents(h1);
      const r = range.getBoundingClientRect();
      setBox({ x: r.left - fr.left, y: r.top - fr.top, w: r.width, h: r.height });
    };
    const ro = new ResizeObserver(measure);
    ro.observe(fold);
    document.fonts?.ready.then(measure);
    measure();

    // Celownik: aktualizacja bezpośrednio w DOM (bez renderu Reacta przy każdym ruchu).
    const cross = crossRef.current!;
    const [hLine, vLine, tag, tagText] = [
      cross.querySelector<SVGLineElement>("[data-h]")!,
      cross.querySelector<SVGLineElement>("[data-v]")!,
      cross.querySelector<SVGGElement>("[data-tag]")!,
      cross.querySelector<SVGTextElement>("[data-tag] text")!,
    ];
    let hideTimer = 0;
    const onMove = (e: PointerEvent) => {
      const fr = fold.getBoundingClientRect();
      const x = Math.round(e.clientX - fr.left);
      const y = Math.round(e.clientY - fr.top);
      hLine.setAttribute("y1", String(y));
      hLine.setAttribute("y2", String(y));
      vLine.setAttribute("x1", String(x));
      vLine.setAttribute("x2", String(x));
      tag.setAttribute("transform", `translate(${x + 14} ${y + 14})`);
      tagText.textContent = `x ${x} · y ${y}`;
      cross.style.opacity = "1";
      window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(() => (cross.style.opacity = "0"), 2500);
    };
    const onLeave = () => (cross.style.opacity = "0");
    fold.addEventListener("pointermove", onMove);
    fold.addEventListener("pointerleave", onLeave);
    return () => {
      ro.disconnect();
      window.clearTimeout(hideTimer);
      fold.removeEventListener("pointermove", onMove);
      fold.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const grid =
    "linear-gradient(rgba(17,17,17,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(17,17,17,0.05) 1px, transparent 1px), linear-gradient(rgba(17,17,17,0.09) 1px, transparent 1px), linear-gradient(90deg, rgba(17,17,17,0.09) 1px, transparent 1px)";

  return (
    <div ref={rootRef} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <style>{`@keyframes bp-draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}@keyframes bp-fade{from{opacity:0}to{opacity:1}}
.bp-draw{stroke-dasharray:1;stroke-dashoffset:1;animation:bp-draw 1.1s cubic-bezier(.6,0,.2,1) .2s forwards}
.bp-fade{opacity:0;animation:bp-fade .5s ease 1.1s forwards}
@media (prefers-reduced-motion:reduce){.bp-draw{animation:none;stroke-dashoffset:0}.bp-fade{animation:none;opacity:1}}`}</style>

      {/* Papier milimetrowy: drobna siatka co 16 px, gruba co 80 px. */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: grid,
          backgroundSize: "16px 16px, 16px 16px, 80px 80px, 80px 80px",
          backgroundPosition: "-1px -1px",
        }}
      />

      {/* SVG jest zawsze w DOM – celownik podpinamy przy montowaniu, zanim znamy rozmiar. */}
      {
        <svg width={size.w} height={size.h} className="absolute left-0 top-0 overflow-visible">
          {box && (
            <g key={`${Math.round(box.w)}x${Math.round(box.h)}`}>
              {/* Szerokość tytułu – nad tytułem. */}
              {(() => {
                const y = box.y - 30;
                const x1 = box.x;
                const x2 = box.x + box.w;
                return (
                  <g>
                    <line className="bp-draw" pathLength={1} x1={x1} y1={box.y - 6} x2={x1} y2={y - 8} stroke={INK} />
                    <line className="bp-draw" pathLength={1} x1={x2} y1={box.y - 6} x2={x2} y2={y - 8} stroke={INK} />
                    <line className="bp-draw" pathLength={1} x1={x1} y1={y} x2={x2} y2={y} stroke={DIM} strokeWidth={1.2} />
                    <g className="bp-fade">
                      <Arrow x={x1} y={y} dir="left" />
                      <Arrow x={x2} y={y} dir="right" />
                      <Label x={(x1 + x2) / 2} y={y} text={`${Math.round(box.w)} px`} />
                    </g>
                  </g>
                );
              })()}
              {/* Wysokość tytułu – z lewej. */}
              {(() => {
                const x = box.x - 34;
                const y1 = box.y;
                const y2 = box.y + box.h;
                return (
                  <g>
                    <line className="bp-draw" pathLength={1} x1={box.x - 6} y1={y1} x2={x - 8} y2={y1} stroke={INK} />
                    <line className="bp-draw" pathLength={1} x1={box.x - 6} y1={y2} x2={x - 8} y2={y2} stroke={INK} />
                    <line className="bp-draw" pathLength={1} x1={x} y1={y1} x2={x} y2={y2} stroke={DIM} strokeWidth={1.2} />
                    <g className="bp-fade">
                      <Arrow x={x} y={y1} dir="up" />
                      <Arrow x={x} y={y2} dir="down" />
                      <Label x={x} y={(y1 + y2) / 2} text={`${Math.round(box.h)} px`} rotate />
                    </g>
                  </g>
                );
              })()}
              {/* Znaczniki narożników tytułu. */}
              <g className="bp-fade" stroke={INK} strokeWidth={1.2} fill="none">
                {[
                  [box.x + box.w + 10, box.y - 10, -1, 1],
                  [box.x + box.w + 10, box.y + box.h + 10, -1, -1],
                  [box.x - 10, box.y + box.h + 10, 1, -1],
                ].map(([x, y, sx, sy], i) => (
                  <path key={i} d={`M${x + sx * 18} ${y} H${x} V${y + sy * 18}`} />
                ))}
              </g>
              {/* Oś symetrii i środek tytułu. */}
              <g className="bp-fade">
                <line
                  x1={box.x + box.w / 2}
                  y1={box.y - 54}
                  x2={box.x + box.w / 2}
                  y2={box.y + box.h + 30}
                  stroke={DIM}
                  strokeOpacity={0.5}
                  strokeDasharray="10 4 2 4"
                />
                <circle cx={box.x + box.w / 2} cy={box.y + box.h / 2} r={7} fill="none" stroke={DIM} strokeWidth={1.2} />
              </g>
            </g>
          )}

          {/* Celownik pod kursorem. */}
          <g ref={crossRef} style={{ opacity: 0, transition: "opacity .25s" }}>
            <line data-h x1={0} x2={size.w} y1={-10} y2={-10} stroke={DIM} strokeOpacity={0.55} strokeDasharray="4 4" />
            <line data-v y1={0} y2={size.h} x1={-10} x2={-10} stroke={DIM} strokeOpacity={0.55} strokeDasharray="4 4" />
            <g data-tag>
              <rect x={0} y={0} width={124} height={24} fill="#111111" />
              <text x={10} y={16} fontFamily="var(--font-jetbrains), monospace" fontSize="12" fill="#F4F2ED">
                x 0 · y 0
              </text>
            </g>
          </g>
        </svg>
      }
    </div>
  );
}
