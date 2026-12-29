"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { CtaArrow } from "@/components/iteracja4/CtaButton";
import { LIVE_SERVICES, SECTION, serviceHref } from "@/components/uslugi/data";
import { BuildWindow } from "./BuildWindow";
import { glue } from "./glue";
import { Icon, type IconName } from "./icons";

const SERVICE_ICON: Record<string, IconName> = { strony: "site", sklepy: "shop", aplikacje: "app" };
/** Ikona do każdego punktu z „includes” (uslugi/data.ts); nowy punkt bez wpisu dostaje „ptaszek”. */
const FEATURE_ICON: Record<string, IconName> = {
  "Projekt graficzny": "pen",
  "Wersja na telefon": "phone",
  "Telefon i formularz pod ręką": "call",
  "Podstawy SEO": "search",
  "Płatności online": "card",
  "Kurierzy i paczkomaty": "truck",
  "Prosty panel produktów": "sliders",
  "System rezerwacji": "calendar",
  "Panel dla klientów": "user",
  "Mniej ręcznej pracy": "bolt",
  "Połączenie z Twoimi programami": "plug",
};
const N = LIVE_SERVICES.length;

/**
 * Usługi w propozycji 2: sekcja przyklejona do ekranu, a przewijanie przełącza trzy usługi – z lewej rozwija się opis,
 * z prawej te same klocki przestawiają się w stronę, sklep i aplikację (BuildWindow.tsx). Przełączanie jest skokowe,
 * więc układ zawsze dojeżdża do końca, niezależnie od tempa przewijania. Kliknięcie usługi przewija do niej.
 * Na bardzo niskim ekranie (CSS zdejmuje przyklejenie) usługi zmienia samo kliknięcie.
 */
export function Services() {
  const track = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState(0);

  /** Ile przewijania ma przyklejona sekcja; 0 – nie jest przyklejona. */
  const room = useCallback(() => {
    const a = track.current;
    const b = pin.current;
    return a && b && getComputedStyle(b).position === "sticky" ? Math.max(0, a.offsetHeight - b.offsetHeight) : 0;
  }, []);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let frame = 0;
    const read = () => {
      frame = 0;
      const size = room();
      if (size < 10) return;
      const p = Math.min(1, Math.max(0, -el.getBoundingClientRect().top / size));
      el.style.setProperty("--p", p.toFixed(4));
      setPhase(Math.min(N - 1, Math.floor(p * N)));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [room]);

  const go = (i: number) => {
    const el = track.current;
    const size = room();
    if (!el || size < 10) {
      el?.style.setProperty("--p", String((i + 0.5) / N));
      return setPhase(i);
    }
    const top = window.scrollY + el.getBoundingClientRect().top + (size * (i + 0.5)) / N;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top, behavior: still ? "instant" : "smooth" });
  };

  return (
    <section id="uslugi" className="p2-sv" aria-labelledby="p2-sv-title">
      <div ref={track} className="p2-svTrack">
        <div ref={pin} className="p2-svPin">
          <div className="p2-svGrid i4-container">
            <header className="p2-svHead" data-head>
              <h2 id="p2-sv-title" className="p2-title">
                {SECTION.title}
              </h2>
              <p className="p2-lead">Te same klocki, trzy rozwiązania. Składamy je pod&nbsp;Twoją firmę.</p>
            </header>

            <ol className="p2-svList">
              {LIVE_SERVICES.map((s, i) => {
                const on = i === phase;
                const [short, ...rest] = s.name.split(" ");
                return (
                  <li key={s.id} className="p2-svItem" data-on={on || undefined}>
                    <h3 className="p2-svName">
                      <button type="button" aria-expanded={on} aria-controls={`p2-sv-${s.id}`} onClick={() => go(i)}>
                        <span className="p2-svIcon">
                          <Icon name={SERVICE_ICON[s.id] ?? "site"} size="100%" />
                        </span>
                        <span>
                          {short} <span className="p2-svRest">{rest.join(" ")}</span>
                        </span>
                      </button>
                    </h3>
                    <div id={`p2-sv-${s.id}`} className="p2-svBody" inert={!on}>
                      <div>
                        <p>{glue(s.lead)}</p>
                        <ul className="p2-svFeats">
                          {s.includes.map((f) => (
                            <li key={f}>
                              <Icon name={FEATURE_ICON[f] ?? "check"} size={20} />
                              {f}
                            </li>
                          ))}
                        </ul>
                        <Link href={serviceHref(s)} className="p2-svLink i4-arrowLink" aria-label={`Zobacz szczegóły: ${s.name}`}>
                          Zobacz szczegóły
                          <CtaArrow size={18} />
                        </Link>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>

            <div className="p2-svStage">
              <BuildWindow phase={phase} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
