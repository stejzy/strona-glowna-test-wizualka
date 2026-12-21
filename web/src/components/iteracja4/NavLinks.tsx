"use client";

import { useEffect, useState } from "react";
import { NavHoverBar, useNavHover } from "./NavHover";

/**
 * Linki menu nagłówka (2026-12-12). Hover: cienka kreska pod napisem rozchodzi się od środka (iteracja4.css,
 * „Linki menu”). Aktywny link (aria-current) ma kreskę stale widoczną, w kolorze akcentu. Przy zmianie aktywnego
 * linku kreska poprzedniego zwija się do środka, a nowa – już widoczna od najechania – zmienia kolor na niebieski.
 * Aktywny = kliknięty albo wskazany w adresie (#uslugi…); zmiana adresu (np. przycisk Wstecz) też go przestawia.
 * Od 2026-12-20 drugi wariant do porównania (NavHover.tsx, pasek na /hero): bez kreski, napis robi się niebieski.
 * Od 2026-12-21 te same linki (NAV) i ten sam aktywny link ma menu mobilne (MobileMenu.tsx); do 900 px te są ukryte.
 */
export const NAV = [
  { href: "#uslugi", label: "Usługi" },
  { href: "#realizacje", label: "Realizacje" },
  { href: "#wycena", label: "Wycena" },
  { href: "#o-nas", label: "O nas" },
  { href: "#kontakt", label: "Kontakt" },
] as const;

export function useActiveNav() {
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

  return [active, setActive] as const;
}

export function NavLinks({ active, onChoose }: { active: string | null; onChoose: (href: string) => void }) {
  const hover = useNavHover();

  return (
    <>
      <nav id="i4-nav" aria-label="Główna" className="i4-nav" data-hover={hover}>
        {NAV.map((l) => (
          <a
            key={l.href}
            href={l.href}
            aria-current={active === l.href ? "true" : undefined}
            onClick={() => onChoose(l.href)}
          >
            {l.label}
          </a>
        ))}
      </nav>
      <NavHoverBar />
    </>
  );
}
