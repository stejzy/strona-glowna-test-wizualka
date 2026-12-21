"use client";

import { createContext, useContext, useEffect, useRef, type RefObject } from "react";
import { CtaArrow } from "@/components/iteracja4/CtaButton";
import { SECTION, projectHref, type Project } from "./data";

/** Nagłówek sekcji – jak w „Usługach” i „Jak działamy” (tytuł z lewej, wstęp z prawej, wejście „Odsłonięcie”). */
export function Head() {
  return (
    <header className="rz-head" data-head>
      <h2 id="rz-title" className="rz-title">
        {SECTION.title}
      </h2>
      <p className="rz-lead">{SECTION.lead}</p>
    </header>
  );
}

/** Rodzaj usługi jako mała etykieta. */
export function Chip({ project }: { project: Project }) {
  return <span className="rz-chip">{project.service}</span>;
}

/** Wynik: duża liczba i podpis. */
export function Result({ project }: { project: Project }) {
  return (
    <p className="rz-result">
      <strong>{project.result.value}</strong>
      <span>{project.result.label}</span>
    </p>
  );
}

/** Napis linków do realizacji (przycisk, kursor-pigułka, „Zobacz…” w kartach) – wybierany w podglądzie. */
export const MoreLabel = createContext<string>(SECTION.more);

/** Przejście między realizacjami w Scenie (2026-12-20): „mac” – Cmd+Tab w macOS, „win” – Alt+Tab w Windows 11. */
export type SwitchLook = "mac" | "win";
export const SwitchLookContext = createContext<SwitchLook>("mac");

/** Czy sekcja jest w podglądzie /realizacje – tylko tam pomoce do porównywania (np. notatka pomiaru w wariancie 6). */
export const PreviewContext = createContext(false);

/** Link ze strzałką (wzór .i4-arrowLink): napis stoi, strzałka przechyla się w ↗. */
export function More({ project, label }: { project: Project; label?: string }) {
  const chosen = useContext(MoreLabel);
  label ??= chosen;
  return (
    <a href={projectHref(project)} className="rz-more i4-arrowLink">
      {label}
      <CtaArrow size={16} />
    </a>
  );
}

/**
 * Kursor-podgląd: zapisuje pozycję wskaźnika nad `ref` w --rz-x / --rz-y (px względem elementu), z lekkim
 * opóźnieniem (podąża płynnie, nie skacze). Tylko dla myszy – na dotyku nic nie robi.
 */
export function useFollow(ref: RefObject<HTMLElement | null>, ease = 0.18) {
  const target = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let frame = 0;
    const now = { x: 0, y: 0 };
    let first = true;
    const tick = () => {
      now.x += (target.current.x - now.x) * ease;
      now.y += (target.current.y - now.y) * ease;
      el.style.setProperty("--rz-x", `${now.x.toFixed(1)}px`);
      el.style.setProperty("--rz-y", `${now.y.toFixed(1)}px`);
      frame = Math.abs(target.current.x - now.x) + Math.abs(target.current.y - now.y) > 0.3 ? requestAnimationFrame(tick) : 0;
    };
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      target.current = { x: e.clientX - r.left, y: e.clientY - r.top };
      if (first) {
        now.x = target.current.x;
        now.y = target.current.y;
        first = false;
      }
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const onLeave = () => {
      first = true;
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(frame);
    };
  }, [ref, ease]);
}
