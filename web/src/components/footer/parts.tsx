"use client";

import Link from "next/link";
import { useSyncExternalStore, type MouseEvent, type ReactNode } from "react";
import { AgencyWordmark, MARK_PATH } from "@/components/iteracja4/Logo";
import { BUILD_YEAR, LEGAL_LINKS, SOCIAL_LINKS, type FooterLink } from "./data";

/**
 * Link do sekcji na tej samej stronie („/#opinie”) przenosi do niej też fokus – inaczej kolejny Tab wracałby do stopki.
 * Samo przewinięcie robi dalej Link. Sekcja nie dostaje ramki, a po wyjściu z niej wszystko wraca do poprzedniego stanu.
 */
function focusSection(e: MouseEvent<HTMLAnchorElement>, href: string) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // nowa karta albo okno
  const id = href.split("#")[1];
  const section = id ? document.getElementById(id) : null;
  if (!section) return;
  section.tabIndex = -1;
  section.style.outline = "none";
  section.focus({ preventScroll: true });
  section.addEventListener(
    "blur",
    () => {
      section.removeAttribute("tabindex");
      section.style.outline = "";
    },
    { once: true },
  );
}

/** Link tekstowy stopki – ta sama kreska od środka co w menu nagłówka. „#” = adres jeszcze nieustalony. */
export function FtLink({ href, label }: FooterLink) {
  if (href === "#") {
    return (
      <a href="#" className="ft-link" onClick={(e) => e.preventDefault()}>
        {label}
      </a>
    );
  }
  return href.startsWith("/") ? (
    <Link href={href} className="ft-link" onClick={(e) => focusSection(e, href)}>
      {label}
    </Link>
  ) : (
    <a href={href} className="ft-link">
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

/** Ikony profili – ta sama kreska co w menu mobilnym (MobileMenu.tsx). */
const SOCIAL_ICONS: Record<string, ReactNode> = {
  Facebook: <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />,
  Instagram: (
    <>
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4.2" />
      <path d="M17.4 6.6h.01" />
    </>
  ),
  LinkedIn: (
    <>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </>
  ),
};

/** Profile społecznościowe: same ikony, nazwa dla czytnika ekranu i w dymku. „#” = adres jeszcze nieustalony. */
export function SocialList() {
  return (
    <ul className="ft2-social">
      {SOCIAL_LINKS.map((s) => (
        <li key={s.label}>
          <a
            href={s.href}
            aria-label={s.label}
            title={s.label}
            onClick={(e) => {
              if (s.href === "#") e.preventDefault();
            }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {SOCIAL_ICONS[s.label]}
            </svg>
          </a>
        </li>
      ))}
    </ul>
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

const noSubscribe = () => () => {};

/** Bieżący rok z zegara odwiedzającego – stopki nie trzeba poprawiać co roku. */
function Copyright() {
  const year = useSyncExternalStore(noSubscribe, () => new Date().getFullYear(), () => BUILD_YEAR);
  return <span>© {year} K3Flow</span>;
}

export function LegalRow() {
  return (
    <div className="ft-legal">
      <Copyright />
      <LinkList links={LEGAL_LINKS} className="ft-inline" />
    </div>
  );
}
