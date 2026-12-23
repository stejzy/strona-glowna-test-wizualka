"use client";

import { useEffect } from "react";
import { KontaktSection } from "@/components/kontakt/Kontakt";
import { FooterSection } from "./Footer";

/** Podgląd /footer: nad stopką stoi prawdziwa sekcja Kontakt (żeby było widać przejście), a strona sama staje na stopce. */
export function FooterPreview() {
  useEffect(() => {
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });
  }, []);

  return (
    <>
      <main>
        <KontaktSection />
      </main>
      <FooterSection />
    </>
  );
}
