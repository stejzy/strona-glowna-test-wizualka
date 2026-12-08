"use client";

import { useEffect, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DemoBar, demoActionClass } from "@/components/demo/DemoBar";
import { useSmoothScroll } from "@/components/demo/useSmoothScroll";
import { ProcessSection } from "@/components/process/ProcessSection";
import { VARIANTS } from "@/components/process/variants";

gsap.registerPlugin(ScrollTrigger);

/** Sekcja „Jak działamy” + pasek do przełączania wariantów, płynnego scrolla i powtórki. */
export function ProcessDemo() {
  const [index, setIndex] = useState(0);
  const [smooth, setSmooth] = useState(true);
  const lenisRef = useSmoothScroll(smooth);
  const variant = VARIANTS[index];

  useEffect(() => {
    // Po zmianie wariantu przeliczamy pozycje wyzwalaczy, gdy DOM już się ułoży.
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, [index]);

  const replay = () => {
    const section = document.getElementById("jak-dzialamy");
    if (!section) return;
    const y = section.getBoundingClientRect().top + window.scrollY - 40;
    if (lenisRef.current) lenisRef.current.scrollTo(y, { duration: 1.2 });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  return (
    <>
      {/* key: każdy wariant dostaje świeże elementy – sprzątanie starego nie nadpisze stanów nowego. */}
      <ProcessSection key={variant.id} variant={variant} />

      <DemoBar variants={VARIANTS} index={index} onChange={setIndex}>
        <button type="button" onClick={replay} className={demoActionClass}>
          ↑ od początku
        </button>
        <button
          type="button"
          onClick={() => setSmooth((s) => !s)}
          aria-pressed={smooth}
          className={`flex items-center gap-2 ${demoActionClass}`}
        >
          Płynny scroll
          <span className={`rounded-md px-1.5 py-0.5 font-bold ${smooth ? "bg-orange text-ink" : "bg-white/15"}`}>
            {smooth ? "WŁ" : "WYŁ"}
          </span>
        </button>
      </DemoBar>
    </>
  );
}
