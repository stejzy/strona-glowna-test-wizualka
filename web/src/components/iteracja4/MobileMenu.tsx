"use client";

import { useRef, type CSSProperties, type PointerEvent, type Ref } from "react";
import { CONTACT } from "@/components/kontakt/data";
import { CtaArrow, CtaButton } from "./CtaButton";
import type { MenuPanelId } from "./MenuPanel";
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

/** Ściągnięcie arkusza o tyle pikseli w dół zamyka go. */
const DRAG_CLOSE = 70;

/**
 * Menu mobilne (do 900 px): te same linki co w nagłówku, przycisk główny i telefon. Wygląd i ruch – wariant `panel`
 * (MenuPanel.tsx). Zawsze w DOM; zamknięte ma visibility: hidden, więc nie łapie fokusu ani dotyku.
 */
export function MobileMenu({
  panel, open, active, closeRef, onChoose, onClose,
}: {
  panel: MenuPanelId;
  open: boolean;
  active: string | null;
  /** Przycisk zamknięcia w arkuszu (pozostałe warianty zamyka przycisk w nagłówku). */
  closeRef: Ref<HTMLButtonElement>;
  /** Kliknięty link; `null` – przycisk albo telefon. */
  onChoose: (href: string | null) => void;
  onClose: () => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const dragFrom = useRef<number | null>(null);

  const drag = (event: PointerEvent) => {
    if (dragFrom.current === null || !box.current) return;
    box.current.style.translate = `0 ${Math.max(0, event.clientY - dragFrom.current)}px`;
  };
  const drop = (event: PointerEvent) => {
    if (dragFrom.current === null || !box.current) return;
    const moved = event.clientY - dragFrom.current;
    dragFrom.current = null;
    box.current.style.transition = "";
    box.current.style.translate = "";
    if (event.type === "pointerup" && moved > DRAG_CLOSE) onClose();
  };

  const tel = (
    <a className="i4-mmTel" href={CONTACT.phoneHref} aria-label={`Zadzwoń: ${CONTACT.phoneDisplay}`}>
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />
      </svg>
      {CONTACT.phoneDisplay}
    </a>
  );

  return (
    <>
      <div className="i4-mmScrim" data-panel={panel} data-open={open} aria-hidden="true" onClick={onClose} />
      <div id="i4-mobileMenu" ref={box} className="i4-mm" data-panel={panel} data-open={open}>
        {panel === "sheet" && (
          <div
            className="i4-mmGrip"
            onPointerDown={(event) => {
              if ((event.target as Element).closest("button")) return;
              dragFrom.current = event.clientY;
              event.currentTarget.setPointerCapture(event.pointerId);
              if (box.current) box.current.style.transition = "none";
            }}
            onPointerMove={drag}
            onPointerUp={drop}
            onPointerCancel={drop}
          >
            <span className="i4-mmTitle">Menu</span>
            <button type="button" className="i4-mmClose" ref={closeRef} aria-label="Zamknij menu" onClick={onClose}>
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                <path d="M4 4L16 16M4 16L16 4" />
              </svg>
            </button>
          </div>
        )}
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
                {panel === "full" && (
                  <span className="i4-mmNum" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                )}
                <span>{link.label}</span>
                <CtaArrow size={18} />
              </a>
            ))}
          </nav>
          {/* Blok Kontakt (2026-12-21) – tylko w wariancie „Pełny ekran”, nad przyciskiem: wiersze „podpis – wartość”. */}
          {panel === "full" && (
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
          )}
          <div
            className="i4-mmFoot"
            style={order(NAV.length)}
            onClick={(event) => {
              if ((event.target as Element).closest("a")) onChoose(null);
            }}
          >
            {/* W karcie telefon jest szóstym kafelkiem, więc stoi przed przyciskiem. */}
            {panel === "card" && tel}
            <CtaButton label="Umów rozmowę" size="page" />
            {panel !== "card" && panel !== "full" && tel}
          </div>
        </div>
      </div>
    </>
  );
}
