"use client";

import { useEffect } from "react";
import { Rozdzialy, RozdzialRozmowa } from "@/components/strona/Rozdzialy";

/** Podgląd /footer: nad stopką stoi prawdziwa sekcja Kontakt (żeby było widać przejście), a strona sama staje na stopce. */
export function FooterPreview() {
  useEffect(() => {
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });
  }, []);

  return (
    <Rozdzialy>
      <RozdzialRozmowa faq={false} />
    </Rozdzialy>
  );
}
