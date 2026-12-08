"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export type DemoVariant = { id: string; name: string; note: string };

/** Dodatkowa, niezależna kategoria wariantów (np. „Opis”) – osobny wiersz w pasku. */
export type DemoGroup = {
  label: string;
  variants: DemoVariant[];
  index: number;
  onChange: (i: number) => void;
};

/** Podglądy dostępne w projekcie – pasek pozwala między nimi skakać. */
const PAGES = [
  { href: "/hero", label: "Hero" },
  { href: "/", label: "Jak działamy" },
  { href: "/iteracja3", label: "Iteracja 3" },
];

/**
 * Pasek na dole ekranu: przełączanie wariantów (przyciski lub klawisze 1–9, ← →),
 * opis wariantu, przejście do innych podglądów i miejsce na dodatkowe akcje.
 * Można go zwinąć do małej zakładki przy prawej krawędzi, żeby nie zasłaniał strony.
 * `groups` dodaje kolejne, niezależne kategorie wariantów (każda w swoim wierszu, bez skrótów klawiszowych).
 */
export function DemoBar({
  variants,
  index,
  onChange,
  children,
  defaultCollapsed = false,
  label,
  groups = [],
}: {
  variants: DemoVariant[];
  index: number;
  onChange: (i: number) => void;
  children?: ReactNode;
  defaultCollapsed?: boolean;
  /** Nazwa głównej kategorii – pokazywana, gdy są też `groups`. */
  label?: string;
  groups?: DemoGroup[];
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const variant = variants[index];
  // Przy wielu wariantach opis idzie do osobnego wiersza, żeby przyciski się zmieściły.
  const many = variants.length > 6 || groups.length > 0;

  useEffect(() => {
    const n = variants.length;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      // 1–9 = warianty 1–9, 0 = wariant 10.
      const k = e.key === "0" ? 10 : Number(e.key);
      if (k >= 1 && k <= n) onChange(k - 1);
      if (e.key === "ArrowRight") onChange((index + 1) % n);
      if (e.key === "ArrowLeft") onChange((index - 1 + n) % n);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [variants.length, index, onChange]);

  if (collapsed) {
    return (
      <button
        type="button"
        onClick={() => setCollapsed(false)}
        aria-expanded={false}
        aria-label={`Pokaż pasek wariantów (teraz: ${variant.id} · ${variant.name})`}
        className="fixed right-0 top-1/2 z-50 flex -translate-y-1/2 flex-col items-center gap-2 rounded-l-xl bg-ink px-2 py-3 font-mono text-xs text-paper shadow-[0_10px_30px_rgba(0,0,0,0.25)]"
      >
        <span className="flex size-8 items-center justify-center rounded-lg bg-orange font-bold text-ink">{variant.id}</span>
        {groups.map((g) => (
          <span key={g.label} className="flex size-8 items-center justify-center rounded-lg bg-white/15 font-bold">
            {g.variants[g.index].id}
          </span>
        ))}
        <span className="[writing-mode:vertical-rl]">Warianty</span>
      </button>
    );
  }

  return (
    <div
      role="region"
      aria-label="Podgląd wariantów"
      className={`fixed inset-x-2 bottom-2 z-50 mx-auto flex max-w-[1080px] flex-wrap items-center gap-2 rounded-2xl bg-ink p-2 text-paper shadow-[0_10px_40px_rgba(0,0,0,0.3)] min-[821px]:inset-x-4 min-[821px]:bottom-4 ${many ? "" : "min-[821px]:flex-nowrap"}`}
    >
      <nav aria-label="Podglądy" className="flex gap-1 border-r border-white/15 pr-2">
        {PAGES.map((p) => (
          <Link
            key={p.href}
            href={p.href}
            aria-current={pathname === p.href ? "page" : undefined}
            className={`flex min-h-11 items-center rounded-xl px-3 font-mono text-xs no-underline transition-colors ${
              pathname === p.href ? "bg-paper text-ink" : "text-paper hover:bg-white/10"
            }`}
          >
            {p.label}
          </Link>
        ))}
      </nav>

      <div className="flex items-center gap-1" role="group" aria-label={label ?? "Wariant"}>
        {label && groups.length > 0 && <span className="mr-1 font-mono text-[11px] uppercase tracking-widest text-[#C9C4BA]">{label}</span>}
        {variants.map((v, i) => (
          <button
            key={v.id}
            type="button"
            onClick={() => onChange(i)}
            aria-pressed={i === index}
            title={`${v.id} · ${v.name}${i < 10 ? ` (klawisz ${(i + 1) % 10})` : ""}`}
            className={`flex min-h-11 min-w-11 items-center justify-center rounded-xl px-3 font-mono text-sm font-bold transition-colors ${
              i === index ? "bg-orange text-ink" : "bg-white/10 text-paper hover:bg-white/20"
            }`}
          >
            {v.id}
          </button>
        ))}
      </div>

      <p
        className={`order-last m-0 w-full px-2 pb-1 text-[13px] leading-snug text-[#C9C4BA] ${
          many ? "" : "min-[821px]:order-none min-[821px]:w-auto min-[821px]:flex-1 min-[821px]:pb-0"
        }`}
      >
        <strong className="font-semibold text-paper">
          {variant.id} · {variant.name}.
        </strong>{" "}
        <span className={many ? "" : "hidden min-[821px]:inline"}>{variant.note}</span>
      </p>

      {groups.map((g) => {
        const cur = g.variants[g.index];
        return (
          <div key={g.label} className="order-last flex w-full flex-wrap items-center gap-2 border-t border-white/10 pt-2">
            <div className="flex items-center gap-1" role="group" aria-label={g.label}>
              <span className="mr-1 font-mono text-[11px] uppercase tracking-widest text-[#C9C4BA]">{g.label}</span>
              {g.variants.map((v, i) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => g.onChange(i)}
                  aria-pressed={i === g.index}
                  title={`${g.label}: ${v.id} · ${v.name}`}
                  className={`flex min-h-11 min-w-11 items-center justify-center rounded-xl px-3 font-mono text-sm font-bold transition-colors ${
                    i === g.index ? "bg-paper text-ink" : "bg-white/10 text-paper hover:bg-white/20"
                  }`}
                >
                  {v.id}
                </button>
              ))}
            </div>
            <p className="m-0 min-w-[240px] flex-1 px-2 text-[13px] leading-snug text-[#C9C4BA]">
              <strong className="font-semibold text-paper">
                {cur.id} · {cur.name}.
              </strong>{" "}
              {cur.note}
            </p>
          </div>
        );
      })}

      <div className="ml-auto flex gap-1">
        {children}
        <button
          type="button"
          onClick={() => setCollapsed(true)}
          aria-expanded={true}
          aria-label="Zwiń pasek wariantów"
          title="Zwiń pasek"
          className={`${demoActionClass} min-w-11`}
        >
          ⇥
        </button>
      </div>
    </div>
  );
}

/** Wspólny wygląd przycisków akcji w pasku. */
export const demoActionClass = "min-h-11 rounded-xl bg-white/10 px-3 font-mono text-xs hover:bg-white/20";
