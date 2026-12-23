"use client";

import { useEffect, useRef, useState } from "react";

const KEY = "h";
const STORAGE_KEY = "k3flow-ukryj-warianty";

/**
 * Skrót H (2026-12-16): chowa i pokazuje wszystkie paski wariantów na stronach podglądu (hero, usługi, kontakt, FAQ…) –
 * żeby obejrzeć albo pokazać stronę bez narzędzi. Stan trzyma sessionStorage: zostaje przy przejściu na inną stronę
 * i po odświeżeniu, a nowa karta zaczyna z widocznymi paskami. Pasek ma atrybut data-variant-bar
 * (reguła w globals.css); gdy na stronie nie ma żadnego, skrót nic nie robi. Po każdym naciśnięciu na chwilę pojawia się podpowiedź.
 */
export function VariantsToggle() {
  const [hint, setHint] = useState<string | null>(null);
  const timer = useRef(0);

  useEffect(() => {
    const root = document.documentElement;
    try {
      if (sessionStorage.getItem(STORAGE_KEY) === "1") root.dataset.hideVariants = "";
    } catch {}

    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== KEY || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target instanceof Element && e.target.closest("input, textarea, select, [contenteditable]")) return;
      if (!document.querySelector("[data-variant-bar], .demo-bar")) return;
      const hide = !("hideVariants" in root.dataset);
      if (hide) root.dataset.hideVariants = "";
      else delete root.dataset.hideVariants;
      try {
        sessionStorage.setItem(STORAGE_KEY, hide ? "1" : "0");
      } catch {}
      setHint(hide ? "Warianty ukryte – naciśnij H, żeby je pokazać" : "Warianty widoczne – H chowa je ponownie");
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setHint(null), 2200);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(timer.current);
    };
  }, []);

  return (
    <div className="variants-hint" role="status" aria-live="polite" data-show={hint ? "" : undefined}>
      {hint}
    </div>
  );
}
