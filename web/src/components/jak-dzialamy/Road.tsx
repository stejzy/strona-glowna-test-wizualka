"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Scene } from "./Scene";
import { StepText } from "./StepText";
import { STEPS } from "./steps";

type Point = { x: number; y: number };
/** Odcinek ścieżki; `stops` wiążą wysokość w sekcji (y) z długością odcinka, do której ma dojść wypełnienie. */
type Segment = { path: string; stops: { y: number; len: number }[] };
type Geometry = { width: number; height: number; segments: Segment[] };
type Box = { left: number; right: number; top: number; bottom: number };
type Item = Box & { scene: Box };

/** Gdzie na ekranie jest koniec wypełnienia (część wysokości okna). */
const MARK = 0.62;

const n = (v: number) => v.toFixed(1);
const move = (p: Point) => `M ${n(p.x)} ${n(p.y)}`;
const curve = (a: Point, b: Point, c: Point) => ` C ${n(a.x)} ${n(a.y)}, ${n(b.x)} ${n(b.y)}, ${n(c.x)} ${n(c.y)}`;
const at = (x: number, y: number): Point => ({ x, y });

function pathLength(d: string) {
  const probe = document.createElementNS("http://www.w3.org/2000/svg", "path");
  probe.setAttribute("d", d);
  return probe.getTotalLength();
}

/**
 * Kształty śladu – każdy odstęp ma inny. `p(u, v, dx, dy)` to punkt na drodze od początku (0, 0) do końca (1, 1),
 * przesunięty o piksele; `dx` liczy się w kierunku marszu, więc ten sam kształt działa w lewo i w prawo.
 */
type Place = (u: number, v: number, dx?: number, dy?: number) => Point;

/** Pętla w punkcie (u, v): `up` = 1 nad śladem, −1 pod nim; `size` – wielkość. */
const loop = (p: Place, u: number, v: number, up: 1 | -1, size = 1) =>
  curve(p(u, v, 88 * size, -47 * size * up), p(u, v, -88 * size, -47 * size * up), p(u, v));

const SHAPES: ((p: Place) => string)[] = [
  // jedna pętla w górę, pośrodku
  p => curve(p(0, 0.5), p(0.5, 0.65, -60, 32), p(0.5, 0.65)) + loop(p, 0.5, 0.65, 1) + curve(p(0.5, 0.65, 60, 32), p(1, 0.55), p(1, 1)),
  // łagodna fala
  p =>
    curve(p(0, 0.55), p(0.1, 0.85), p(0.28, 0.85)) +
    curve(p(0.48, 0.85), p(0.46, 0.32), p(0.66, 0.32)) +
    curve(p(0.88, 0.32), p(1, 0.55), p(1, 1)),
  // jedna pętla zwisająca w dół, bliżej początku
  p => curve(p(0, 0.35), p(0.4, 0.45, -50, -27), p(0.4, 0.45)) + loop(p, 0.4, 0.45, -1) + curve(p(0.4, 0.45, 60, -32), p(1, 0.35), p(1, 1)),
  // dwie małe pętle
  p =>
    curve(p(0, 0.5), p(0.33, 0.7, -38, 20), p(0.33, 0.7)) +
    loop(p, 0.33, 0.7, 1, 0.7) +
    curve(p(0.33, 0.7, 34, 18), p(0.67, 0.6, -34, 18), p(0.67, 0.6)) +
    loop(p, 0.67, 0.6, 1, 0.7) +
    curve(p(0.67, 0.6, 38, 20), p(1, 0.5), p(1, 1)),
  // spokojny, długi łuk bez pętli i fal
  p => curve(p(0, 0.42), p(0.16, 0.5), p(0.5, 0.52)) + curve(p(0.84, 0.54), p(1, 0.62), p(1, 1)),
];

/**
 * Ślad biegnie tylko w odstępach między etapami, na zmianę w lewo i w prawo. Telefon: spod obrazka nad następny tytuł.
 * Tablet (obrazek obok tekstu, raz z prawej, raz z lewej): od obrazka do obrazka.
 */
function dots(items: Item[], width: number): Segment[] {
  return items.slice(0, -1).map((it, i) => {
    const next = items[i + 1];
    const beside = it.scene.right - it.scene.left < width * 0.9;
    const toLeft = i % 2 === 0;
    const center = (b: Box) => (b.left + b.right) / 2;
    const from = at(beside ? center(it.scene) : width * (toLeft ? 0.76 : 0.24), it.scene.bottom - 10);
    const end = beside ? at(center(next.scene), next.scene.top + 10) : at(toLeft ? 9 : width - 9, next.top - 12);
    const dir = Math.sign(end.x - from.x);
    const place: Place = (u, v, dx = 0, dy = 0) =>
      at(from.x + (end.x - from.x) * u + dir * dx, from.y + (end.y - from.y) * v + dy);
    const path = move(from) + SHAPES[i % SHAPES.length](place);
    return { path, stops: [{ y: from.y, len: 0 }, { y: end.y, len: pathLength(path) }] };
  });
}

function buildRoad(box: HTMLElement): Geometry | null {
  const frame = box.getBoundingClientRect();
  if (!frame.height) return null; // ukryte na desktopie
  const inBox = (el: Element): Box => {
    const r = el.getBoundingClientRect();
    return { left: r.left - frame.left, right: r.right - frame.left, top: r.top - frame.top, bottom: r.bottom - frame.top };
  };
  const items = Array.from(box.querySelectorAll("li"), li => ({ ...inBox(li), scene: inBox(li.querySelector(".jd-mScene")!) }));
  const { width, height } = frame;
  return { width, height, segments: dots(items, width) };
}

/** Długość odcinka, do której sięga wypełnienie na wysokości y. */
function lengthAt({ stops }: Segment, y: number) {
  if (y <= stops[0].y) return 0;
  const i = stops.findIndex(s => s.y >= y);
  if (i < 0) return stops[stops.length - 1].len;
  const [a, b] = [stops[i - 1], stops[i]];
  return a.len + ((b.len - a.len) * (y - a.y)) / (b.y - a.y);
}

/**
 * Etapy na telefonie i tablecie (wariant „Kropki”, wybrany 2026-12-22): numer, tytuł, krótszy opis (`short`) i scenka,
 * a w odstępach kropkowany ślad (za każdym razem inny, raz w lewo, raz w prawo), który przy przewijaniu wypełnia się na niebiesko. Na desktopie ukrywa je CSS.
 */
export function Road() {
  const boxRef = useRef<HTMLDivElement>(null);
  const [road, setRoad] = useState<Geometry | null>(null);

  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    let last = "";
    const build = () => {
      const next = buildRoad(box);
      const key = next ? next.segments.map(s => s.path).join() : "";
      if (!next || key === last) return;
      last = key;
      setRoad(next);
    };
    build();
    const observer = new ResizeObserver(build);
    observer.observe(box);
    for (const li of box.querySelectorAll("li")) observer.observe(li);
    return () => observer.disconnect();
  }, []);

  /** Wysokość, do której sięga teraz wypełnienie; zostaje między przeliczeniami ścieżki. */
  const shown = useRef<number | null>(null);

  useEffect(() => {
    const box = boxRef.current;
    if (!road || !box) return;
    const fills = box.querySelectorAll<SVGPathElement>("[data-fill]");

    const apply = (y: number) => {
      shown.current = y;
      road.segments.forEach((segment, i) => {
        const len = lengthAt(segment, y);
        fills[i].style.strokeDasharray = `${len} 99999`;
        fills[i].style.visibility = len > 0 ? "visible" : "hidden"; // zaokrąglony koniec rysowałby kropkę już przy 0
      });
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      apply(road.height);
      return;
    }

    const goal = () =>
      Math.min(Math.max(window.innerHeight * MARK - box.getBoundingClientRect().top, 0), road.height);
    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      const target = goal();
      const from = shown.current ?? target;
      const k = 1 - Math.pow(0.86, Math.min(Math.max(now - last, 1), 64) / 16.7); // łagodne doganianie przewijania
      last = now;
      const near = Math.abs(target - from) < 0.5;
      apply(near ? target : from + (target - from) * k);
      frame = near ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    apply(shown.current ?? goal());
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);
    wake();
    return () => {
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
      cancelAnimationFrame(frame);
    };
  }, [road]);

  return (
    <div ref={boxRef} className="jd-road">
      {road && (
        <svg className="jd-roadSvg" width={road.width} height={road.height} aria-hidden="true">
          {road.segments.map(({ path }, i) => (
            // Kropki to też kreskowanie, więc wypełnienie odsłania maska.
            <g key={i}>
              <mask id={`jd-road-${i}`} maskUnits="userSpaceOnUse" x="0" y="0" width={road.width} height={road.height}>
                <path d={path} data-fill="" stroke="#fff" strokeWidth="10" />
              </mask>
              <path d={path} className="jd-roadBase" />
              <path d={path} className="jd-roadFill" mask={`url(#jd-road-${i})`} />
            </g>
          ))}
        </svg>
      )}
      <ol>
        {STEPS.map((step, i) => (
          <li key={step.title}>
            <StepText index={i} />
            <div className="jd-mScene">
              <Scene index={i} />
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
