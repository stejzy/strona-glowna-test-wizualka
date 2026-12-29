"use client";

import { useEffect, useRef } from "react";
import { CtaButton } from "@/components/iteracja4/CtaButton";
import { STEPS } from "@/components/jak-dzialamy/steps";
import { glue } from "./glue";
import { Icon, type IconName } from "./icons";

const STEP_ICON: IconName[] = ["message", "talk", "doc", "layers", "rocket", "support"];
/** Na której wysokości ekranu jest czoło wstęgi (ułamek wysokości okna). */
const HEAD_AT = 0.62;
/** Dogonienie przewijania: część drogi na klatkę (60 Hz) – wstęga płynie, zamiast skakać z kółkiem myszy. */
const EASE = 0.14;

/**
 * „Jak działamy” w propozycji 2: wstęga z hero płynie w dół przez sześć etapów i prowadzi do rozmowy. Ścieżkę liczymy ze
 * zmierzonych położeń kółek, więc pasuje do każdej szerokości. Rysuje się w tempie przewijania; etap zapala się, gdy
 * wstęga do niego dopłynie. Bez JS i przy „Ogranicz ruch” wszystkie etapy są zapalone, a wstęga cała.
 */
export function Process() {
  const flow = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = flow.current;
    const svg = box?.querySelector<SVGSVGElement>(".p2-flow");
    if (!box || !svg) return;
    const base = svg.querySelector<SVGPathElement>(".p2-flowBase")!;
    const lines = Array.from(svg.querySelectorAll<SVGPathElement>(".p2-flowLine"));
    const tip = svg.querySelector<SVGGElement>(".p2-flowTip")!;
    const steps = Array.from(box.querySelectorAll<HTMLElement>(".p2-step"));
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    /** Długość ścieżki dla kolejnych wysokości – wstęga zakręca, więc długość nie rośnie równo z wysokością. */
    let table: { y: number; len: number }[] = [];
    let nodes: number[] = [];
    let total = 0;
    let now = -1;
    let goal = 0;
    let frame = 0;
    let before = 0;

    const paint = (y: number) => {
      let k = table.findIndex((t) => t.y >= y);
      if (k < 0) k = table.length - 1;
      const a = table[Math.max(0, k - 1)];
      const b = table[k];
      const part = b.y > a.y ? Math.min(1, Math.max(0, (y - a.y) / (b.y - a.y))) : 1;
      const len = a.len + (b.len - a.len) * part;
      for (const line of lines) line.style.strokeDashoffset = String(total - len);
      const point = base.getPointAtLength(len);
      tip.setAttribute("transform", `translate(${point.x.toFixed(1)} ${point.y.toFixed(1)})`);
      tip.style.opacity = len > 4 && len < total - 2 ? "1" : "0";
      steps.forEach((s, i) => s.toggleAttribute("data-on", y >= nodes[i] - 6));
    };

    const tick = (t: number) => {
      const dt = before ? Math.min(64, t - before) : 16;
      before = t;
      now += (goal - now) * (1 - Math.pow(1 - EASE, dt / 16.7));
      if (Math.abs(goal - now) < 0.5) now = goal;
      paint(now);
      frame = now === goal ? 0 : requestAnimationFrame(tick);
      if (!frame) before = 0;
    };

    const read = () => {
      if (!table.length) return;
      const first = table[0].y;
      const end = table[table.length - 1].y;
      const y = still.matches ? end : window.innerHeight * HEAD_AT - box.getBoundingClientRect().top;
      goal = Math.min(end, Math.max(first, y));
      if (now < 0 || still.matches) {
        now = goal;
        paint(now);
      } else if (!frame && now !== goal) frame = requestAnimationFrame(tick);
    };

    const measure = () => {
      const o = box.getBoundingClientRect();
      const at = steps.map((s) => {
        const r = s.querySelector(".p2-stepNode")!.getBoundingClientRect();
        return { x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2 };
      });
      if (at.length < 2) return;
      nodes = at.map((p) => p.y);
      svg.setAttribute("viewBox", `0 0 ${o.width} ${o.height}`);
      let d = `M${at[0].x} ${at[0].y}`;
      for (let i = 1; i < at.length; i++) {
        const a = at[i - 1];
        const b = at[i];
        const h = b.y - a.y;
        // Im dalej w bok leży następny etap, tym łagodniejszy łuk; zawsze wychodzi z kółka pionowo w dół.
        d += `C${a.x} ${a.y + h * 0.55} ${b.x} ${b.y - h * 0.55} ${b.x} ${b.y}`;
      }
      base.setAttribute("d", d);
      total = base.getTotalLength();
      for (const line of lines) {
        line.setAttribute("d", d);
        line.style.strokeDasharray = `${total} ${total}`;
      }
      table = Array.from({ length: 81 }, (_, i) => {
        const len = (total * i) / 80;
        return { y: base.getPointAtLength(len).y, len };
      });
      now = -1;
      box.dataset.live = "";
      read();
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    still.addEventListener("change", read);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
      still.removeEventListener("change", read);
    };
  }, []);

  return (
    <section id="jak-dzialamy" className="p2-pr" aria-labelledby="p2-pr-title">
      <div className="p2-prGrid i4-container">
        <div className="p2-prSide">
          <header className="p2-prHead" data-head>
            <h2 id="p2-pr-title" className="p2-title">
              Jak działamy
            </h2>
            <p className="p2-lead">Od pierwszej wiadomości do gotowej strony. Ty&nbsp;podejmujesz decyzje, resztą zajmujemy się my.</p>
          </header>
          <CtaButton size="page" className="p2-prCta" />
        </div>
        <div ref={flow} className="p2-prFlow">
          <svg className="p2-flow" aria-hidden="true" focusable="false">
            <defs>
              <linearGradient id="p2-flowInk" x1="0" y1="0" x2="0" y2="1">
                <stop stopColor="#72e1ea" />
                <stop offset="0.35" stopColor="#2f8fff" />
                <stop offset="1" stopColor="#0a6aff" />
              </linearGradient>
            </defs>
            <path className="p2-flowBase" />
            <path className="p2-flowLine" stroke="url(#p2-flowInk)" />
            {/* Dwa cienkie włókna, jak na wstędze w hero. */}
            <path className="p2-flowLine p2-flowFibre" transform="translate(-3 0)" />
            <path className="p2-flowLine p2-flowFibre" transform="translate(3 0)" />
            <g className="p2-flowTip">
              <circle r="15" />
              <circle r="6" />
            </g>
          </svg>
          <ol className="p2-steps">
            {STEPS.map((s, i) => (
              <li key={s.title} className="p2-step" data-on="">
                <span className="p2-stepNode">
                  <Icon name={STEP_ICON[i] ?? "check"} size="50%" className="p2-draw" />
                </span>
                <div className="p2-stepText">
                  <h3>{s.title}</h3>
                  <p>{glue(s.text)}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
