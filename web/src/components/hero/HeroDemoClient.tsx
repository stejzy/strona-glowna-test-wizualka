"use client";

import dynamic from "next/dynamic";

/**
 * Podgląd hero renderowany tylko w przeglądarce: zapamiętane warianty czytamy z localStorage
 * już przy pierwszym renderze, więc nie ma rozjazdu między wersją z serwera a przeglądarką.
 */
export const HeroDemoClient = dynamic(() => import("./HeroDemo").then((m) => m.HeroDemo), {
  ssr: false,
  loading: () => <div className="min-h-svh bg-paper" />,
});
