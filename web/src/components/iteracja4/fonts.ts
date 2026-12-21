import { Figtree, Geist, Inter, JetBrains_Mono, Onest } from "next/font/google";

/*
 * Czcionki strony (iteracja 4) – zadeklarowane raz, ładowane w głównym układzie (app/layout.tsx) jako zmienne CSS
 * na <html>, więc każda strona i sekcja ma je bez własnej deklaracji.
 * Onest – główna (nagłówki), Figtree – treść i interfejs (wybrane 2026-12-11); Geist Bold – tylko napis w logo.
 */
const onest = Onest({ subsets: ["latin", "latin-ext"], weight: "variable", variable: "--font-onest" });
const figtree = Figtree({ subsets: ["latin", "latin-ext"], weight: "variable", variable: "--font-figtree" });
const geist = Geist({ subsets: ["latin", "latin-ext"], weight: "700", variable: "--font-geist" });
/** Inter Regular – tylko podpis „DIGITAL AGENCY” w wariancie logo „Digital Agency” (LogoVariant.tsx, 2026-12-20). */
const inter = Inter({ subsets: ["latin", "latin-ext"], weight: "400", variable: "--font-inter" });

export const FONT_VARS = `${onest.variable} ${figtree.variable} ${geist.variable} ${inter.variable}`;

/** JetBrains Mono – tylko w części wariantów FAQ, Kontaktu i O nas (podglądy); dokładają ją te strony. */
const jetbrains = JetBrains_Mono({ subsets: ["latin", "latin-ext"], weight: ["400", "500", "700"], variable: "--font-jetbrains" });
export const MONO_VAR = jetbrains.variable;
