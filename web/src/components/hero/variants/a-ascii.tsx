import { AsciiField } from "../AsciiField";
import { HeroSection } from "../HeroSection";

/** A · Fala ASCII – hero z iteracji 2 (kierunek 1): falujące znaki, gorący punkt pod kursorem, plakietki z twardym cieniem. */
export function AsciiHero() {
  return <HeroSection background={<AsciiField />} textBackdrop />;
}
