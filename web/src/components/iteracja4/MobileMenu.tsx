"use client";

import type { CSSProperties } from "react";
import { CONTACT } from "@/components/kontakt/data";
import { CtaArrow, CtaButton } from "./CtaButton";
import { NAV } from "./NavLinks";
import "./mobile-menu.css";

const order = (n: number) => ({ "--n": n }) as CSSProperties;

/* TODO: przed publikacją podmień "#" na adresy profili (na razie linki nigdzie nie prowadzą, jak w stopce). */
const SOCIALS = [
  { label: "Facebook", href: "#", icon: <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" /> },
  {
    label: "Instagram",
    href: "#",
    icon: (
      <>
        <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
        <circle cx="12" cy="12" r="4.2" />
        <path d="M17.4 6.6h.01" />
      </>
    ),
  },
  {
    label: "TikTok",
    href: "#",
    icon: <path d="M21 7.917v4.034a9.948 9.948 0 0 1-5-1.951v4.5a6.5 6.5 0 1 1-8-6.326v4.326a2.5 2.5 0 1 0 4 2V3h4.083A6.005 6.005 0 0 0 21 7.917z" />,
  },
];

/**
 * Menu mobilne (do 900 px, „Pełny ekran” – wybrane 2026-12-21): kurtyna z góry, te same linki co w nagłówku, duże
 * i numerowane, odsłaniają się linia po linii jak hasło w hero; pod nimi kontakt i przycisk główny. Zamyka je przycisk
 * w nagłówku. Zawsze w DOM; zamknięte ma visibility: hidden, więc nie łapie fokusu ani dotyku.
 */
export function MobileMenu({
  open, active, onChoose,
}: {
  open: boolean;
  active: string | null;
  /** Kliknięty link; `null` – przycisk albo kontakt. */
  onChoose: (href: string | null) => void;
}) {
  return (
      <div id="i4-mobileMenu" className="i4-mm" data-open={open}>
        <div className="i4-mmBody">
          <nav aria-label="Główna" className="i4-mmNav">
            {NAV.map((link, i) => (
              <a
                key={link.href}
                href={link.href}
                style={order(i)}
                aria-current={active === link.href ? "true" : undefined}
                onClick={() => onChoose(link.href)}
              >
                <span className="i4-mmNum" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <span>{link.label}</span>
                <CtaArrow size={18} />
              </a>
            ))}
          </nav>
          {/* Blok Kontakt (2026-12-21) nad przyciskiem: wiersze „podpis – wartość”. */}
            <section className="i4-mmContact" aria-label="Kontakt">
              <a className="i4-mmRow" href={CONTACT.emailHref} onClick={() => onChoose(null)}>
                <span className="i4-mmRowLabel">E-mail</span>
                <span className="i4-mmRowValue">{CONTACT.email}</span>
              </a>
              <a className="i4-mmRow" href={CONTACT.phoneHref} onClick={() => onChoose(null)}>
                <span className="i4-mmRowLabel">Telefon</span>
                <span className="i4-mmRowValue">{CONTACT.phoneDisplay}</span>
              </a>
              <div className="i4-mmRow">
                <span className="i4-mmRowLabel">Social media</span>
                <span className="i4-mmSocials">
                  {SOCIALS.map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      aria-label={s.label}
                      onClick={(event) => {
                        if (s.href === "#") event.preventDefault();
                      }}
                    >
                      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        {s.icon}
                      </svg>
                    </a>
                  ))}
                </span>
              </div>
            </section>
          <div
            className="i4-mmFoot"
            style={order(NAV.length)}
            onClick={(event) => {
              if ((event.target as Element).closest("a")) onChoose(null);
            }}
          >
            <CtaButton label="Umów rozmowę" size="page" />
          </div>
        </div>
      </div>
  );
}
