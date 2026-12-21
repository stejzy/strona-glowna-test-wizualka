"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { CtaArrow, CtaButton } from "@/components/iteracja4/CtaButton";
import { MARK_PATH } from "@/components/iteracja4/LogoVariant";
import { COMPANY_LINKS, CONTACT, HOURS, LEGAL_LINKS, PAGE_LINKS, SERVICE_LINKS, SOCIAL_LINKS } from "./data";
import { BigLogo, FooterLogo, FtLink, LegalRow, LinkColumn, LinkList, useReveal } from "./parts";

const PHONE = { label: CONTACT.phoneDisplay, href: CONTACT.phoneHref };
const EMAIL = { label: CONTACT.email, href: CONTACT.emailHref };

/** 1 · Wielkie logo – ciemna stopka, duże linki przy pionowych liniach, logo na szerokość trzech kolumn (wzór: Retool). */
export function VariantLogo() {
  const ref = useReveal<HTMLDivElement>(0.6);
  return (
    <div className="i4-container ft1">
      <LinkColumn title="Usługi" links={SERVICE_LINKS} />
      <LinkColumn title="Firma" links={COMPANY_LINKS} />
      <LinkColumn title="Obserwuj nas" links={SOCIAL_LINKS} />
      <div className="ft-col ft1-contact">
        <p className="ft-colTitle">Kontakt</p>
        <div className="ft1-contactBody">
          <LinkList links={[PHONE, EMAIL]} />
          <p className="ft-small">{HOURS.short}</p>
          <CtaButton label="Umów rozmowę" size="header" className="ft-ctaOnDark" />
          <div className="ft1-legal">
            <LegalRow />
          </div>
        </div>
      </div>
      <div ref={ref} className="ft1-logo">
        <BigLogo />
      </div>
    </div>
  );
}

/** 2 · Wstęga – jasna karta, pod linkami krajobraz z wstęgi z hero z drobnym ziarnem (wzór: Ironclad Labs). */
export function VariantRibbon() {
  return (
    <div className="ft2-card">
      <div className="i4-container ft2-in">
        <div className="ft2-top">
          <div className="ft2-brand">
            <FooterLogo />
            <p>Strony, sklepy i&nbsp;aplikacje dla firm, które wolą zajmować się firmą.</p>
            <LinkList links={SOCIAL_LINKS} className="ft-inline" />
          </div>
          <LinkColumn title="Usługi" links={SERVICE_LINKS} />
          <LinkColumn title="Firma" links={COMPANY_LINKS} />
          <LinkColumn title="Kontakt" links={[PHONE, EMAIL]} />
        </div>
        <LegalRow />
      </div>
      {/* Wstęga zajmuje to, co zostanie pod linkami – nigdy nie wchodzi na tekst. */}
      <div className="ft2-scene" aria-hidden="true">
        <span className="ft2-wave ft2-waveBack" />
        <span className="ft2-wave ft2-waveMid" />
        <span className="ft2-wave ft2-waveFront" />
        <span className="ft2-grain" />
      </div>
    </div>
  );
}

const Word = ({ i, children }: { i: number; children: string }) => (
  <span className="ft-riseMask">
    <span className="ft-rise" style={{ "--i": i } as CSSProperties}>
      {children}
    </span>
  </span>
);

/** 3 · Hasło – cała stopka w niebieskim akcencie, hasło z hero rozstawione od krawędzi do krawędzi (wzór: Fierté Montréal). */
export function VariantSlogan() {
  const ref = useReveal<HTMLDivElement>(0.4);
  return (
    <div className="i4-container ft3">
      <div className="ft3-top">
        <FooterLogo />
        <LinkColumn title="Usługi" links={SERVICE_LINKS} />
        <LinkColumn title="Firma" links={COMPANY_LINKS} />
        <LinkColumn title="Kontakt" links={[PHONE, EMAIL]} />
        <LinkColumn title="Obserwuj nas" links={SOCIAL_LINKS} />
      </div>
      <div ref={ref} className="ft3-slogan">
        <p className="i4-sr">Ty zajmij się firmą, internet zostaw nam.</p>
        <div className="ft3-row" aria-hidden="true">
          <Word i={0}>Ty zajmij się</Word>
          <Word i={1}>firmą,</Word>
        </div>
        <div className="ft3-row" aria-hidden="true">
          <Word i={2}>internet</Word>
          <Word i={3}>zostaw</Word>
        </div>
        <div className="ft3-row ft3-rowLast">
          <span aria-hidden="true">
            <Word i={4}>nam.</Word>
          </span>
          <CtaButton size="page" className="ft-ctaOnBlue" />
        </div>
      </div>
      <LegalRow />
    </div>
  );
}

/* ---------- 4 · Telefon ---------- */

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** Czy teraz (czas w Polsce) są godziny rozmów, a jeśli nie – kiedy będą. „o|…” = otwarte, „c|…” = zamknięte. */
function phoneStatus(): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Warsaw",
    weekday: "short",
    hour: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const day = DAYS.indexOf(parts.find((p) => p.type === "weekday")?.value ?? "Mon");
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
  const workday = day >= 1 && day <= 5;
  if (workday && hour >= HOURS.open && hour < HOURS.close) return `o|Teraz odbieramy, do ${HOURS.close}:00`;
  const at = `od ${HOURS.open}:00`;
  if (workday && hour < HOURS.open) return `c|Odbieramy dziś ${at}`;
  return day === 5 || day === 6 ? `c|Odbieramy w poniedziałek ${at}` : `c|Odbieramy jutro ${at}`;
}
const everyMinute = (cb: () => void) => {
  const t = setInterval(cb, 60_000);
  return () => clearInterval(t);
};

function CopyEmail() {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);
  return (
    <button
      type="button"
      className="ft4-copy"
      onClick={() => navigator.clipboard?.writeText(CONTACT.email).then(() => setCopied(true), () => {})}
    >
      <span aria-live="polite">{copied ? "Skopiowano" : "Kopiuj adres"}</span>
    </button>
  );
}

/** 4 · Telefon – numer na całą szerokość strony i informacja, czy ktoś teraz odbierze. */
export function VariantPhone() {
  const status = useSyncExternalStore(everyMinute, phoneStatus, () => `c|${HOURS.short}`);
  const [state, text] = status.split("|");
  return (
    <div className="i4-container ft4">
      <div className="ft4-head">
        <p className="ft4-lead">Najszybciej przez telefon</p>
        <p className="ft4-status" data-open={state === "o" || undefined}>
          {text}
        </p>
      </div>
      <div className="ft4-box">
        <a href={CONTACT.phoneHref} className="ft4-number" aria-label={`Zadzwoń: ${CONTACT.phoneDisplay}`}>
          {Array.from(CONTACT.phoneDisplay).map((ch, i) => (
            <span key={i} aria-hidden="true" style={{ "--i": i } as CSSProperties}>
              {ch === " " ? "\u00a0" : ch}
            </span>
          ))}
        </a>
      </div>
      <div className="ft4-mail">
        <FtLink href={EMAIL.href} label={EMAIL.label} />
        <CopyEmail />
      </div>
      <div className="ft4-nav">
        <FooterLogo />
        <LinkList links={PAGE_LINKS} className="ft-inline" />
        <LinkList links={SOCIAL_LINKS} className="ft-inline" />
      </div>
      <LegalRow />
    </div>
  );
}

/** 5 · Spis treści – każda część strony jako duży wiersz z jednym zdaniem, co tam jest. */
export function VariantIndex() {
  return (
    <div className="i4-container ft5">
      <div className="ft5-side">
        <FooterLogo />
        <div className="ft5-contact">
          <LinkList links={[PHONE, EMAIL]} />
          <p className="ft-small">{HOURS.short}</p>
        </div>
        <LinkList links={SOCIAL_LINKS} className="ft-inline" />
      </div>
      <nav className="ft5-index" aria-label="Części strony">
        <ul>
          {PAGE_LINKS.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="ft5-row i4-arrowLink">
                <span className="ft5-name">{l.label}</span>
                <span className="ft5-desc">{l.desc}</span>
                <CtaArrow size={24} />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <LegalRow />
    </div>
  );
}

/* ---------- 6 · Znak ---------- */

/** Trzy ramiona znaku: kształt, kierunek, z którego nadjeżdża, i kadr wstęgi w środku (x, y, szerokość obrazka). */
const ARMS = MARK_PATH.split("Z")
  .filter(Boolean)
  .map((d, i) => ({
    d: `${d}Z`,
    dx: [0, -0.87, 0.87][i],
    dy: [1, -0.5, -0.5][i],
    img: [
      [-222, -100, 420],
      [-291, -127, 420],
      [-180, -134, 420],
    ][i],
  }));

/** 6 · Znak – trzy ramiona logo wypełnione wstęgą składają się w całość, gdy strona dojeżdża do końca. */
export function VariantMark() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const { top, height } = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (window.innerHeight - top) / Math.min(height, window.innerHeight)));
      el.style.setProperty("--apart", String((1 - p) ** 2));
    };
    const ask = () => {
      raf ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, []);

  return (
    <div ref={ref} className="ft6-wrap">
      <svg className="ft6-mark" viewBox="0 0 100 99.6" aria-hidden="true">
        <defs>
          <linearGradient id="ft6-base" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#1d8fe0" />
            <stop offset="1" stopColor="#0b2f8f" />
          </linearGradient>
          {ARMS.map((a, i) => (
            <clipPath key={i} id={`ft6-arm${i}`}>
              <path d={a.d} />
            </clipPath>
          ))}
        </defs>
        {ARMS.map((a, i) => (
          <g key={i} className="ft6-arm" style={{ "--dx": a.dx, "--dy": a.dy } as CSSProperties}>
            <g clipPath={`url(#ft6-arm${i})`}>
              <rect width="100" height="100" fill="url(#ft6-base)" />
              <image
                href="/iteracja4/ribbon-wide.webp"
                x={a.img[0]}
                y={a.img[1]}
                width={a.img[2]}
                height={a.img[2] * 0.625}
              />
            </g>
          </g>
        ))}
      </svg>
      <div className="i4-container ft6">
        <FooterLogo />
        <div className="ft6-contact">
          <FtLink href={PHONE.href} label={PHONE.label} />
          <FtLink href={EMAIL.href} label={EMAIL.label} />
          <p className="ft-small">{HOURS.short}</p>
        </div>
        <div className="ft6-cols">
          <LinkColumn title="Usługi" links={SERVICE_LINKS} />
          <LinkColumn title="Firma" links={COMPANY_LINKS} />
          <LinkColumn title="Obserwuj nas" links={SOCIAL_LINKS} />
        </div>
        <LegalRow />
      </div>
    </div>
  );
}

/** 7 · Zwięzła – niska stopka domykająca siatkę sekcji Kontakt; bez powtarzania tego, co stoi tuż nad nią. */
export function VariantCompact() {
  const toTop = () =>
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  return (
    <div className="i4-container ft7">
      <div className="ft7-grid">
        <div className="ft7-brand">
          <FooterLogo />
          <p className="ft-small">© 2026 K3Flow</p>
        </div>
        <nav aria-label="Usługi">
          <LinkList links={SERVICE_LINKS} />
        </nav>
        <nav aria-label="Firma">
          <LinkList links={COMPANY_LINKS} className="ft7-two" />
        </nav>
        <nav aria-label="Profile i dokumenty">
          <LinkList links={[...SOCIAL_LINKS, ...LEGAL_LINKS]} className="ft7-two" />
        </nav>
        <button type="button" className="ft7-top" onClick={toTop}>
          <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 19V5M6 11l6-6 6 6" />
          </svg>
          <span>Do góry</span>
        </button>
      </div>
    </div>
  );
}
