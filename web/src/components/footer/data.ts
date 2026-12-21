import { CONTACT } from "@/components/kontakt/data";
import { LIVE_SERVICES, serviceHref } from "@/components/uslugi/data";

export { CONTACT };

export type FooterLink = { label: string; href: string };

/** Usługi, które mają już podstronę – nowa usługa w uslugi/data.ts sama pojawi się w stopce. */
export const SERVICE_LINKS: FooterLink[] = LIVE_SERVICES.map((s) => ({ label: s.name, href: serviceHref(s) }));

/** Sekcje strony głównej, z jednym zdaniem o tym, co się tam znajdzie (opisy – tylko wariant 5 · Spis treści). */
export const PAGE_LINKS: (FooterLink & { desc: string })[] = [
  { label: "Usługi", href: "/#uslugi", desc: "Strony, sklepy i aplikacje dla firm" },
  { label: "Jak działamy", href: "/#jak-dzialamy", desc: "Co się dzieje od rozmowy do startu strony" },
  { label: "Realizacje", href: "/#realizacje", desc: "Projekty, które już działają" },
  { label: "Opinie", href: "/#opinie", desc: "Co mówią o nas klienci" },
  { label: "O nas", href: "/#o-nas", desc: "Kto zajmie się Twoim projektem" },
  { label: "FAQ", href: "/#faq", desc: "Odpowiedzi na częste pytania" },
];

/** Te same linki bez „Usług” – do układów, w których usługi mają własną kolumnę. */
export const COMPANY_LINKS: FooterLink[] = PAGE_LINKS.slice(1);

/* TODO: przed publikacją podmień "#" na adresy profili i podstron (na razie linki nigdzie nie prowadzą). */
export const SOCIAL_LINKS: FooterLink[] = [
  { label: "Facebook", href: "#" },
  { label: "Instagram", href: "#" },
  { label: "LinkedIn", href: "#" },
];
export const LEGAL_LINKS: FooterLink[] = [
  { label: "Polityka prywatności", href: "#" },
  { label: "Pliki cookie", href: "#" },
];

export const COPYRIGHT = "© 2026 K3Flow";
/** Godziny z sekcji Kontakt (pon.–pt.) – z nich liczy się też „Teraz odbieramy” w wariancie 4. */
export const HOURS = { open: 9, close: 17, short: "Pon.–pt. 9:00–17:00" };
