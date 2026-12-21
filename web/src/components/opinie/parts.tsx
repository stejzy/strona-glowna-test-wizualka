"use client";

import { useCallback, useEffect, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { ArrowNav } from "@/components/iteracja4/ArrowNav";
import { CtaArrow } from "@/components/iteracja4/CtaButton";
import { SECTION, initials, projectHref, type Opinion } from "./data";

/** Nagłówek sekcji – jak w „Usługach” i „Realizacjach” (tytuł z lewej, wstęp z prawej, wejście „Odsłonięcie”). */
export function Head() {
  return (
    <header className="op-head" data-head>
      <h2 id="op-title" className="op-title">
        {SECTION.title}
      </h2>
      <p className="op-lead">{SECTION.lead}</p>
    </header>
  );
}

/** Pięć gwiazdek (ocena). Czytnik ekranu słyszy „Ocena 5 na 5”. */
export function Stars({ size = 16 }: { size?: number }) {
  return (
    <span className="op-stars" role="img" aria-label="Ocena 5 na 5">
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} aria-hidden="true" width={size} height={size} viewBox="0 0 20 20" fill="currentColor">
          <path d="M10 1.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.6 7.7l5.8-.8z" />
        </svg>
      ))}
    </span>
  );
}

/** Kółko z inicjałami – zastępnik zdjęcia osoby (kolor z data.ts). */
export function Avatar({ o, size }: { o: Opinion; size?: number }) {
  return (
    <span
      className="op-avatar"
      aria-hidden="true"
      style={{ background: o.color, color: o.ink, ...(size ? { "--op-av": `${size}px` } : null) } as CSSProperties}
    >
      {initials(o.name)}
    </span>
  );
}

/** Kto mówi: zdjęcie, imię i nazwisko, rola i firma. `line` – bez zdjęcia, z kreską z lewej (karuzela). */
export function Person({ o, line = false, avatar = !line }: { o: Opinion; line?: boolean; avatar?: boolean }) {
  return (
    <div className="op-person" data-line={line || undefined}>
      {avatar && <Avatar o={o} />}
      <span className="op-who">
        <strong>{o.name}</strong>
        <span>
          {o.role}, {o.company}
        </span>
      </span>
    </div>
  );
}

/** Pigułka z nazwą firmy (w miejscu logo klienta – do podmiany na logo). */
export function Company({ o }: { o: Opinion }) {
  return <span className="op-company">{o.company}</span>;
}

/** Duży cudzysłów w kolorze akcentu. */
export function QuoteMark() {
  return (
    <svg className="op-mark" aria-hidden="true" viewBox="0 0 32 24" fill="currentColor">
      <path d="M0 24V14.4C0 6.6 4.3 1.8 12.2 0l1.4 3.4C9.4 4.8 7.3 7.4 7 11h6v13H0zm18.4 0V14.4C18.4 6.6 22.7 1.8 30.6 0L32 3.4c-4.2 1.4-6.3 4-6.6 7.6h6V24H18.4z" />
    </svg>
  );
}

/** Cytat w <blockquote>: tytuł (najważniejsze zdanie) i reszta. */
export function Quote({ o, text = true }: { o: Opinion; text?: boolean }) {
  return (
    <blockquote className="op-quote">
      <p className="op-qTitle">{o.title}</p>
      {text && <p className="op-qText">{o.text}</p>}
    </blockquote>
  );
}

/** Link do realizacji opinii (jeśli jest) – mała szara pigułka jak „Read story”. */
export function Story({ o }: { o: Opinion }) {
  const href = projectHref(o);
  if (!href) return <span className="op-story" data-empty aria-hidden="true" />;
  return (
    <a href={href} className="op-story i4-arrowLink">
      {SECTION.more}
      <CtaArrow size={15} />
    </a>
  );
}

/** Para strzałek (poprzednia / następna) – od 2026-12-21 wspólny ArrowNav (ten sam w FAQ); „light” → ton „soft”. */
export function Arrows({
  prev,
  next,
  canPrev,
  canNext,
  tone = "dark",
  label = "opinie",
}: {
  prev: () => void;
  next: () => void;
  canPrev: boolean;
  canNext: boolean;
  tone?: "dark" | "light";
  label?: string;
}) {
  return (
    <ArrowNav onPrev={prev} onNext={next} canPrev={canPrev} canNext={canNext} label={label} tone={tone === "light" ? "soft" : "ink"} />
  );
}

/**
 * Przewijana w bok taśma kart (zwykłe przewijanie przeglądarki + przyciąganie do kart): strzałki przesuwają
 * o jedną kartę, a stan „da się dalej / wcześniej” odświeża się przy każdym przewinięciu. Działa też gestem
 * na telefonie i gładzikiem.
 */
export function useTrack(ref: RefObject<HTMLElement | null>) {
  const [edges, setEdges] = useState({ start: true, end: false });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const max = el.scrollWidth - el.clientWidth;
      setEdges({ start: el.scrollLeft <= 2, end: el.scrollLeft >= max - 2 });
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, [ref]);

  const step = useCallback(
    (dir: 1 | -1) => {
      const el = ref.current;
      const card = el?.firstElementChild as HTMLElement | null;
      if (!el || !card) return;
      const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollBy({ left: dir * (card.offsetWidth + gap), behavior: reduce ? "auto" : "smooth" });
    },
    [ref],
  );

  return { prev: () => step(-1), next: () => step(1), canPrev: !edges.start, canNext: !edges.end };
}

/** Pas kart z własnym przewijaniem (tabindex – da się przewijać strzałkami klawiatury po kliknięciu Tab). */
export function Track({ trackRef, className, children }: { trackRef: RefObject<HTMLUListElement | null>; className: string; children: ReactNode }) {
  return (
    <ul ref={trackRef} className={`op-track ${className}`} tabIndex={0} aria-label="Opinie klientów – przewiń w bok">
      {children}
    </ul>
  );
}
