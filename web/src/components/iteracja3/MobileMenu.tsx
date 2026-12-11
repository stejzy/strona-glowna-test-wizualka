"use client";

import { useRef, useState } from "react";
import { Logo } from "./Logo";

const LINKS = [
  { href: "#uslugi", label: "Usługi" },
  { href: "#projekty", label: "Projekty" },
  { href: "#o-nas", label: "O nas" },
  { href: "#wycena", label: "Wycena" },
];

/**
 * Menu na telefonie (≤ 860 px): burger w nagłówku otwiera natywny <dialog> (showModal) – fokus zostaje w menu,
 * Esc i przycisk „Zamknij” zamykają, tło jest nieaktywne. Kliknięcie linku zamyka menu i przewija do sekcji.
 */
export function MobileMenu() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  const show = () => {
    dialogRef.current?.showModal();
    setOpen(true);
  };
  const close = () => dialogRef.current?.close();

  return (
    <>
      <button
        type="button"
        aria-label="Otwórz menu"
        aria-expanded={open}
        aria-controls="i3-menu"
        className="i3-burger"
        onClick={show}
      >
        <svg
          aria-hidden="true"
          width="22"
          height="22"
          viewBox="0 0 22 22"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M3 8h16M3 14h16" />
        </svg>
      </button>
      <dialog id="i3-menu" ref={dialogRef} className="i3-menu" aria-label="Menu" onClose={() => setOpen(false)}>
        <div className="i3-menuHead">
          <span className="i3-menuLogo">
            <Logo className="i3-logoMark" />
          </span>
          <button type="button" aria-label="Zamknij menu" className="i3-menuClose" onClick={close}>
            <svg
              aria-hidden="true"
              width="22"
              height="22"
              viewBox="0 0 22 22"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M5 5l12 12M17 5L5 17" />
            </svg>
          </button>
        </div>
        <nav aria-label="Główna (menu)" className="i3-menuNav">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="i3-menuLink" onClick={close}>
              {l.label}
            </a>
          ))}
        </nav>
        <a href="#kontakt" className="i3-button i3-menuCta" onClick={close}>
          Bezpłatna konsultacja
          <span className="i3-arrowBox" aria-hidden="true">
            <svg
              width="18"
              height="18"
              viewBox="0 0 18 18"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="square"
            >
              <path d="M3.5 9h11M10.5 5l4 4-4 4" />
            </svg>
          </span>
        </a>
      </dialog>
    </>
  );
}
