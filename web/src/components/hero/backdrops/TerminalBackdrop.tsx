"use client";

import { useEffect, useRef, useState } from "react";

type Part = { t: string; hot?: boolean };
type Line = { id: number; parts: Part[] };

const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const int = (a: number, b: number) => Math.floor(a + Math.random() * (b - a + 1));
const hex = () => Math.random().toString(16).slice(2, 8);
const pl = (n: number, digits = 1) => n.toFixed(digits).replace(".", ",");

/** Szablony linii – to, co faktycznie dzieje się u klientów: wdrożenia, rezerwacje, sklep, AI, automatyzacje. */
const TEMPLATES: (() => Part[])[] = [
  () => [{ t: `deploy k3flow-web@${hex()} ` }, { t: "✓", hot: true }, { t: ` ${int(28, 64)} s` }],
  () => [{ t: `GET /api/rezerwacje 200 ` }, { t: `${int(9, 40)} ms`, hot: true }],
  () => [{ t: `rezerwacja #${int(1200, 1999)} potwierdzona → SMS wysłany ` }, { t: "✓", hot: true }],
  () => [{ t: "uptime " }, { t: `${pl(99.9 + Math.random() * 0.09, 2)} %`, hot: true }, { t: " · 30 dni" }],
  () => [{ t: "asystent AI: odpowiedź w " }, { t: `${pl(0.8 + Math.random())} s`, hot: true }, { t: " (bez człowieka)" }],
  () => [{ t: "lighthouse " }, { t: `${int(95, 100)}/100`, hot: true }, { t: ` · LCP ${pl(0.9 + Math.random() * 0.6)} s` }],
  () => [{ t: `automatyzacja: FV/${int(1, 99)}/12/2026 → księgowość ` }, { t: "✓", hot: true }],
  () => [{ t: `sklep: zamówienie #${int(5000, 5999)} opłacone · kurier zamówiony` }],
  () => [{ t: `backup ok · ${pl(1.8 + Math.random())} GB · 03:00` }],
  () => {
    const n = int(120, 140);
    return [{ t: "testy e2e " }, { t: `${n}/${n}`, hot: true }, { t: " ✓" }];
  },
  () => [{ t: `POST /api/czat 200 ${int(300, 900)} ms · ${int(1, 9)} wiad.` }],
  () => [{ t: `cache hit ${int(92, 99)} % · CDN waw-1` }],
];

const ROWS = 64; // ile linii trzymamy w kolumnie (więcej niż widać – kolumna jest przycięta)

/** Jedna kolumna logów: co chwilę dopisuje linię na dole, najstarsza znika u góry. */
function LogColumn({ side, interval }: { side: "left" | "right"; interval: number }) {
  const [lines, setLines] = useState<Line[]>([]);
  const nextId = useRef(0);

  useEffect(() => {
    const now = Date.now();
    const make = (offsetSec: number): Line => {
      const d = new Date(now + offsetSec * 1000);
      const ts = d.toTimeString().slice(0, 8);
      return { id: nextId.current++, parts: [{ t: `[${ts}] ` }, ...pick(TEMPLATES)()] };
    };
    // Startowy zapas linii, potem dopisywanie w tle.
    const initial = Array.from({ length: ROWS }, (_, i) => make(i - ROWS));
    const frame = requestAnimationFrame(() => setLines(initial));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => cancelAnimationFrame(frame);
    let sec = 0;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      sec += interval / 1000;
      setLines((prev) => [...prev.slice(1), make(sec)]);
    }, interval);
    return () => {
      cancelAnimationFrame(frame);
      window.clearInterval(timer);
    };
  }, [interval]);

  // Wygaszanie: ku środkowi ekranu i ku górze/dołowi.
  const mask =
    side === "left"
      ? "linear-gradient(to right, #000 45%, transparent 95%), linear-gradient(to bottom, transparent, #000 18%, #000 82%, transparent)"
      : "linear-gradient(to left, #000 45%, transparent 95%), linear-gradient(to bottom, transparent, #000 18%, #000 82%, transparent)";

  return (
    <div
      className={`absolute inset-y-0 flex w-[27%] flex-col justify-end overflow-hidden font-mono text-[12px] leading-[19px] ${
        side === "left" ? "left-[1.5%]" : "right-[1.5%] text-right"
      }`}
      style={{ maskImage: mask, WebkitMaskImage: mask, maskComposite: "intersect", WebkitMaskComposite: "source-in" }}
    >
      {lines.map((l, i) => (
        <div
          key={l.id}
          className={`whitespace-nowrap text-ink/30 ${i === lines.length - 1 ? "animate-[term-in_.5s_ease-out]" : ""}`}
        >
          {l.parts.map((p, j) => (
            <span key={j} className={p.hot ? "font-bold text-orange" : undefined}>
              {p.t}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

/** C · Terminal na marginesach: przewijające się logi z „życia” wdrożeń, gasnące ku środkowi. */
export function TerminalBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 select-none overflow-hidden">
      <style>{`@keyframes term-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}`}</style>
      <LogColumn side="left" interval={900} />
      <LogColumn side="right" interval={1150} />
    </div>
  );
}
