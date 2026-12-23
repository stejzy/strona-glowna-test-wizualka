import Link from "next/link";
import type { CSSProperties } from "react";
import { CtaArrow } from "@/components/iteracja4/CtaButton";
import { serviceHref, type Service } from "./data";
import { PhotoTag, Soon } from "./parts";
import { Scene } from "./Scene";

/**
 * Karta usługi „Pełne zdjęcie” (2026-12-21, wg inspiracji klienta – karta profilu): zdjęcie na całą kartę w cienkiej ramce,
 * dół stopniowo się rozmywa i ciemnieje, na nim nazwa, opis i wspólny przycisk strony („Skos”, CtaButton.tsx)
 * w wersji na ciemne tło, jak w stopce: biała część z napisem i niebieski kafelek ze strzałką.
 */
export function PhotoCard({ service: s }: { service: Service }) {
  return (
    <li className="sv-card sv-pc" data-soon={s.soon || undefined} style={{ "--sv-shade": s.shade } as CSSProperties}>
      <div className="sv-pcPhoto">
        <Scene id={s.id} color={s.color} />
        <PhotoTag />
      </div>
      {/* Rozmycie narastające w dół: kilka warstw, każda mocniejsza i zaczynająca się niżej. */}
      <div className="sv-pcBlur" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <div className="sv-pcSpace" />
      <h3 className="sv-name">{s.name}</h3>
      <p className="sv-cardLead">{s.lead}</p>
      <div className="sv-pcFoot">
        {s.soon ? (
          <Soon />
        ) : (
          <Link
            href={serviceHref(s)}
            className="sv-pcBtn i4-cta i4-ctaSkew"
            data-hover="dim"
            data-size="header"
            aria-label={`Zobacz szczegóły: ${s.name}`}
          >
            <span className="i4-skewMain">
              <span className="i4-ctaLabel">
                <span className="sv-pcLong">Zobacz szczegóły</span>
                <span className="sv-pcShort">Szczegóły</span>
              </span>
            </span>
            <span className="i4-skewTile" aria-hidden="true">
              <CtaArrow />
            </span>
          </Link>
        )}
      </div>
    </li>
  );
}
