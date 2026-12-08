"use client";

import { useState } from "react";
import { ArrowDot } from "./ArrowDot";
import { K3FlowMark } from "./K3FlowLogo";

const LINKS = [
  { href: "#uslugi", label: "Usługi" },
  { href: "#projekty", label: "Projekty" },
  { href: "#jak-dzialamy", label: "Jak działamy" },
  { href: "#o-nas", label: "O nas" },
];

/** Pływający nagłówek-pigułka: logo, nawigacja, CTA; na telefonie przycisk menu. */
export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="relative z-30 px-4 pt-5 min-[821px]:px-8">
      <div className="mx-auto grid max-w-[1240px] grid-cols-[1fr_auto] items-center gap-4 rounded-full border border-[#E2DED5] bg-card/90 py-2 pl-4 pr-2 shadow-[0_12px_32px_rgba(17,17,17,0.08)] backdrop-blur-md min-[821px]:grid-cols-[1fr_auto_1fr]">
        <a
          href="#"
          aria-label="K3Flow – strona główna"
          className="flex items-center gap-2 justify-self-start text-[28px] font-black uppercase leading-none text-orange-deep no-underline [font-stretch:70%]"
        >
          <span className="size-10 flex-none text-ink">
            <K3FlowMark className="size-full" />
          </span>
          <span className="k3-accent-text">K3Flow</span>
        </a>

        <nav aria-label="Główna" className="hidden gap-1 min-[821px]:flex">
          {LINKS.map((l, i) => (
            <a
              key={l.href}
              href={l.href}
              className={`rounded-full px-[18px] py-2.5 font-medium text-ink no-underline transition-colors hover:bg-paper-2 ${i === 0 ? "bg-paper-2" : ""}`}
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2 justify-self-end">
          <a
            href="#kontakt"
            className="group hidden items-center gap-3 rounded-full bg-ink py-[5px] pl-5 pr-[5px] text-[15px] font-semibold text-paper no-underline min-[821px]:flex"
          >
            Umów konsultację
            <ArrowDot size={38} />
          </a>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? "Zamknij menu" : "Otwórz menu"}
            className="flex size-12 items-center justify-center rounded-full bg-ink min-[821px]:hidden"
          >
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="#F4F2ED" strokeWidth="2" strokeLinecap="round">
              {open ? <path d="M4 4l10 10M14 4L4 14" /> : <path d="M3 6h12M3 12h12" />}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="menu-mobile"
          aria-label="Główna"
          className="absolute inset-x-4 top-[88px] flex flex-col gap-1 rounded-3xl bg-ink px-5 pb-6 pt-4 text-paper shadow-[0_20px_50px_rgba(0,0,0,0.3)] min-[821px]:hidden"
        >
          {[...LINKS, { href: "#kontakt", label: "Kontakt" }].map((l, i, all) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className={`text-[44px] font-black uppercase leading-[1.1] no-underline [font-stretch:62%] ${i === all.length - 1 ? "text-[var(--k3-accent-on-dark,var(--color-orange))]" : "text-paper"}`}
            >
              {l.label}
            </a>
          ))}
          <span className="mt-3 font-mono text-sm text-line">Pn–Pt, [9:00–17:00]</span>
        </nav>
      )}
    </header>
  );
}
