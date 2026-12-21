"use client";

import Link from "next/link";
import { useEffect, useRef, type CSSProperties } from "react";
import { AgencyWordmark, MARK_PATH, WORD } from "@/components/iteracja4/LogoVariant";
import { COPYRIGHT, LEGAL_LINKS, type FooterLink } from "./data";

/** Link tekstowy stopki – ta sama kreska od środka co w menu nagłówka. „#” = adres jeszcze nieustalony. */
export function FtLink({ href, label, className = "" }: FooterLink & { className?: string }) {
  const cls = `ft-link ${className}`;
  if (href === "#") {
    return (
      <a href="#" className={cls} onClick={(e) => e.preventDefault()}>
        {label}
      </a>
    );
  }
  return href.startsWith("/") ? (
    <Link href={href} className={cls}>
      {label}
    </Link>
  ) : (
    <a href={href} className={cls}>
      {label}
    </a>
  );
}

export function LinkList({ links, className = "" }: { links: readonly FooterLink[]; className?: string }) {
  return (
    <ul className={`ft-list ${className}`}>
      {links.map((l) => (
        <li key={l.label}>
          <FtLink href={l.href} label={l.label} />
        </li>
      ))}
    </ul>
  );
}

export function LinkColumn({ title, links }: { title: string; links: readonly FooterLink[] }) {
  return (
    <nav className="ft-col" aria-label={title}>
      <p className="ft-colTitle">{title}</p>
      <LinkList links={links} />
    </nav>
  );
}

/** Logo jak w nagłówku strony („Digital Agency”). */
export function FooterLogo() {
  return (
    <Link href="/" className="ft-logo" aria-label="K3Flow – strona główna">
      <svg viewBox="0 0 100 99.6" fill="currentColor" aria-hidden="true">
        <path d={MARK_PATH} />
      </svg>
      <AgencyWordmark className="ft-logoWord" />
    </Link>
  );
}

/** Wielki znak z napisem K3Flow; litery wjeżdżają po kolei, znak obraca się o 1/3 obrotu na hover. */
export function BigLogo() {
  return (
    <svg className="ft-bigLogo" viewBox="0 6.4 443 75.2" fill="currentColor" role="img" aria-label="K3Flow">
      <g className="ft-rise" style={{ "--i": 0 } as CSSProperties}>
        <g transform="translate(0 7) scale(0.7369)">
          <path className="ft-bigMark" d={MARK_PATH} />
        </g>
      </g>
      {WORD.map(([ch, x, d], i) => (
        <g key={ch} className="ft-rise" style={{ "--i": i + 1 } as CSSProperties}>
          <path d={d} transform={`translate(${x + 100} 0)`} />
        </g>
      ))}
    </svg>
  );
}

export function LegalRow({ children }: { children?: React.ReactNode }) {
  return (
    <div className="ft-legal">
      <span>{COPYRIGHT}</span>
      {children}
      <LinkList links={LEGAL_LINKS} className="ft-inline" />
    </div>
  );
}

/**
 * Jednorazowe wejście, gdy element pojawi się na ekranie: data-anim="wait" → "in" (style: footer.css, .ft-rise).
 * Bez JS i przy „Ogranicz ruch” elementy są od razu na miejscu.
 */
export function useReveal<T extends HTMLElement>(threshold = 0.25) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.dataset.anim = "wait";
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.dataset.anim = "in";
        io.disconnect();
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return ref;
}
