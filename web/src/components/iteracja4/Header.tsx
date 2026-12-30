"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { NavLinks, useActiveNav } from "./NavLinks";
import { CtaButton } from "./CtaButton";
import { AgencyWordmark, MARK_PATH } from "./Logo";
import { MobileMenu } from "./MobileMenu";
import { useHeaderScroll } from "./useHeaderScroll";
import { useHeaderTone } from "./useHeaderTone";
import "./naglowek.css";

/** Do tej szerokości zamiast linków jest przycisk Menu (ta sama granica w iteracja4.css i mobile-menu.css). */
const MOBILE = "(max-width: 900px)";

/**
 * Nagłówek iteracji 4 (wariant 1 „Klasyczny”, wybrany 2026-12-12): logo z iteracji 3 z lewej, menu na środku,
 * z prawej przycisk główny strony w mniejszym rozmiarze (CtaButton, od 2026-12-17 ten sam co w hero; krótszy napis
 * „Umów rozmowę”, bo w nagłówku jest mało miejsca). Do 900 px (od 2026-12-21, wcześniej 760) tylko logo i przycisk menu.
 * Przy przewijaniu w dół nagłówek się chowa, przy ruchu w górę wraca nad treść (useHeaderScroll.ts). Miejsce w układzie
 * trzyma .i4-headerSlot, więc nic nie skacze. Menu mobilne stoi obok <header>, a nie w nim: przesuwany nagłówek
 * stałby się dla niego układem odniesienia i panel ustawiałby się względem paska, a nie ekranu.
 */
export function Header() {
  const [open, setOpen] = useState(false);
  const slot = useRef<HTMLDivElement>(null);
  const header = useRef<HTMLElement>(null);
  const menu = useRef<HTMLButtonElement>(null);
  const [active, setActive] = useActiveNav();
  const [state, reveal] = useHeaderScroll(slot, header, open);
  useHeaderTone(header);

  /** Zamknięcie bez wyboru (krzyżyk, Escape, dotknięcie obok) – fokus wraca na przycisk Menu. */
  const returnFocus = useRef(false);
  const dismiss = useCallback(() => {
    returnFocus.current = true;
    setOpen(false);
  }, []);
  const choose = (href: string | null) => {
    if (href) setActive(href);
    setOpen(false);
  };

  /* Otwarte menu: strona się nie przewija i nie łapie fokusu (inert). */
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const menuButton = menu.current;
    // Szerokość znikającego paska przewijania – o tyle odsuwamy treść, żeby nic nie drgnęło (mobile-menu.css).
    root.style.setProperty("--i4-scrollbar", `${window.innerWidth - root.clientWidth}px`);
    root.dataset.i4Menu = "";
    const muted: Element[] = [];
    for (let el: Element | null = slot.current; el && el !== document.body; el = el.parentElement) {
      for (const other of el.parentElement?.children ?? []) {
        if (other === el || other.hasAttribute("inert") || other.matches("script, style")) continue;
        other.setAttribute("inert", "");
        muted.push(other);
      }
    }

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismiss();
    };
    const mobile = window.matchMedia(MOBILE);
    const onWide = () => {
      if (!mobile.matches) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    mobile.addEventListener("change", onWide);
    return () => {
      delete root.dataset.i4Menu;
      root.style.removeProperty("--i4-scrollbar");
      for (const el of muted) el.removeAttribute("inert");
      document.removeEventListener("keydown", onKey);
      mobile.removeEventListener("change", onWide);
      if (returnFocus.current) menuButton?.focus({ preventScroll: true });
      returnFocus.current = false;
    };
  }, [open, dismiss]);

  return (
    <div className="i4-headerSlot" ref={slot}>
    <header className="i4-header" ref={header} data-state={state} data-open={open}
      onFocus={event => {
        if (event.target.matches(":focus-visible")) reveal();
      }}
    >
      <div className="i4-bar i4-container">
        <Link href="/" className="i4-logo" aria-label="K3Flow – strona główna" onClick={() => setOpen(false)}>
          {/* Znak (2026-12-12): trzy łukowe ramiona co 120° z zaokrąglonym wcięciem, w kolorze tekstu (currentColor);
              ten sam kształt w /iteracja4/logo-znak.svg. Obok „K3Flow” i pod nim DIGITAL AGENCY (Logo.tsx). */}
          <svg className="i4-logoMark" viewBox="0 0 100 99.6" fill="currentColor" aria-hidden="true" focusable="false">
            <path d={MARK_PATH} />
          </svg>
          <AgencyWordmark className="i4-logoAgency" />
        </Link>
        {/* Na telefonie (wzór 2026-12-12): napis „Menu” i dwie kreski, bez obramowania. */}
        <button type="button" className="i4-menu" ref={menu}
          aria-label={open ? "Zamknij menu" : "Menu"} aria-expanded={open} aria-controls="i4-mobileMenu" onClick={() => {
            if (open) return dismiss();
            reveal();
            setOpen(true);
          }}>
          {/* Oba napisy w jednym polu: jeden wyjeżdża górą, drugi wjeżdża od dołu; kreski ikony składają się w krzyżyk. */}
          <span className="i4-menuLabel" aria-hidden="true">
            <span>Menu</span>
            <span>Zamknij</span>
          </span>
          <svg className="i4-menuIcon" aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
            <path d="M3 7.5h14" />
            <path d="M3 12.5h14" />
          </svg>
        </button>
        <NavLinks active={active} onChoose={choose} />
        <CtaButton label="Umów rozmowę" size="header" className="i4-hcta" />
      </div>
    </header>
    <MobileMenu open={open} active={active} onChoose={choose} />
    </div>
  );
}
