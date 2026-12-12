"use client";

import { useEffect, useState } from "react";

/**
 * Linki menu nagłówka (2026-12-12). Hover: cienka kreska pod napisem rozchodzi się od środka (iteracja4.css,
 * „Linki menu”). Aktywny link (aria-current) ma kreskę stale widoczną, w kolorze akcentu. Przy zmianie aktywnego
 * linku kreska poprzedniego zwija się do środka, a nowa – już widoczna od najechania – zmienia kolor na niebieski.
 * Aktywny = kliknięty albo wskazany w adresie (#uslugi…); zmiana adresu (np. przycisk Wstecz) też go przestawia.
 */
const NAV = [
  { href: "#uslugi", label: "Usługi" },
  { href: "#realizacje", label: "Realizacje" },
  { href: "#wycena", label: "Wycena" },
  { href: "#o-nas", label: "O nas" },
  { href: "#kontakt", label: "Kontakt" },
] as const;

export function NavLinks({ onChoose }: { onChoose: () => void }) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => {
      const hash = window.location.hash;
      setActive(NAV.some((l) => l.href === hash) ? hash : null);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  return (
    <nav id="i4-nav" aria-label="Główna" className="i4-nav">
      {NAV.map((l) => (
        <a
          key={l.href}
          href={l.href}
          aria-current={active === l.href ? "true" : undefined}
          onClick={() => { setActive(l.href); onChoose(); }}
        >
          {l.label}
        </a>
      ))}
    </nav>
  );
}
