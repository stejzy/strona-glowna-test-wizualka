import { CONTACT } from "@/components/kontakt/data";
import { LIVE_SERVICES, serviceHref } from "@/components/uslugi/data";

export { CONTACT };

export type FooterLink = { label: string; href: string };

/** Usługi, które mają już podstronę – nowa usługa w uslugi/data.ts sama pojawi się w stopce. */
export const SERVICE_LINKS: FooterLink[] = LIVE_SERVICES.map((s) => ({ label: s.name, href: serviceHref(s) }));

/** Sekcje strony głównej (bez „Usług” – mają własną kolumnę). */
export const COMPANY_LINKS: FooterLink[] = [
  { label: "Jak działamy", href: "/#jak-dzialamy" },
  { label: "Realizacje", href: "/#realizacje" },
  { label: "Opinie", href: "/#opinie" },
  { label: "O nas", href: "/#o-nas" },
  { label: "FAQ", href: "/#faq" },
];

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

/** Rok w stopce zmienia się sam (Copyright w parts.tsx); ten jest tylko w gotowym HTML, zanim ruszy JS. */
export const BUILD_YEAR = 2026;
