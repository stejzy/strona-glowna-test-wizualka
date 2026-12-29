"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { CtaButton } from "@/components/iteracja4/CtaButton";
import { Devices } from "@/components/realizacje/Devices";
import { PROJECTS, SECTION, projectHref, type Kind } from "@/components/realizacje/data";
import { Icon, type IconName } from "./icons";
import { glue } from "./glue";

const KIND_ICON: Record<Kind, IconName> = { site: "site", shop: "shop", app: "app" };
/** Kolory kart: jasne, jedna niebieska. Dobrane tak, żeby makieta (kolor realizacji z data.ts) odcinała się od karty. */
const LOOK: Record<string, { bg: string; ink: string; soft: string }> = {
  fizjo: { bg: "#d9e7ff", ink: "#0b0f19", soft: "#3a465c" },
  kawa: { bg: "#bfeef2", ink: "#0b0f19", soft: "#2c4751" },
  salon: { bg: "#0a6aff", ink: "#ffffff", soft: "rgb(255 255 255 / 90%)" },
  biuro: { bg: "#dfe2ff", ink: "#0b0f19", soft: "#3d4362" },
};
const BASE = { bg: "#d9e7ff", ink: "#0b0f19", soft: "#3a465c" };

/**
 * Realizacje w propozycji 2: karty nakładają się jedna na drugą – każda przykleja się pod górą ekranu, a następna na nią
 * wjeżdża; przykryta lekko się oddala (animation-timeline w propozycja-2.css). Makieta rusza, gdy karta wjedzie
 * w ekran (data-in). Dane i makiety te same co w sekcji Realizacje.
 */
export function Work() {
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting && e.boundingClientRect.top > 0) continue;
          (e.target as HTMLElement).dataset.in = "";
          io.unobserve(e.target);
        }
      },
      { threshold: 0.3 },
    );
    el.dataset.wait = "";
    for (const card of el.children) io.observe(card);
    return () => io.disconnect();
  }, []);

  return (
    <section id="realizacje" className="rz p2-rz" aria-labelledby="p2-rz-title">
      <div className="i4-container">
        <header className="p2-head" data-head>
          <h2 id="p2-rz-title" className="p2-title">
            {SECTION.title}
          </h2>
          <p className="p2-lead">{SECTION.lead}</p>
        </header>
        <ol ref={list} className="p2-stack" style={{ "--count": PROJECTS.length } as CSSProperties}>
          {PROJECTS.map((p, i) => {
            const look = LOOK[p.id] ?? BASE;
            return (
              <li
                key={p.id}
                className="p2-card"
                style={{ "--i": i, "--bg": look.bg, "--ink": look.ink, "--soft": look.soft } as CSSProperties}
              >
                <div className="p2-cardIn">
                  <div className="p2-cardText">
                    <span className="p2-cardKind">
                      <Icon name={KIND_ICON[p.kind]} size={22} />
                      {p.service}
                    </span>
                    <h3>{p.client}</h3>
                    <p>{glue(p.lead)}</p>
                    <CtaButton href={projectHref(p)} label={SECTION.more} size="page" tone="light" />
                  </div>
                  <div className="p2-cardArt">
                    <Devices project={p} label={false} />
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
