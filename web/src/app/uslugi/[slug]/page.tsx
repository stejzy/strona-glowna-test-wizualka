import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CtaArrow, CtaButton } from "@/components/iteracja4/CtaButton";
import { LIVE_SERVICES, serviceHref } from "@/components/uslugi/data";
import { Photo } from "@/components/uslugi/parts";

/*
 * Podstrona usługi (iteracja 4, 2026-12-16 – szkic): wejście z karty w sekcji „Usługi”. Treść z data.ts (nazwa, opis,
 * „Co obejmuje”, zastępnik zdjęcia); dalsza część podstrony do zaprojektowania. Podstronę ma każda usługa bez `soon` –
 * gdy zapowiadana usługa wystartuje, jej podstrona pojawi się sama. Inne adresy → 404 przez notFound() (przy
 * cacheComponents nie wolno użyć `dynamicParams = false`).
 * Wspólna „skorupa” strony (kontener, powrót do usług) nie zależy od adresu; treść usługi czyta `params` wewnątrz
 * <Suspense> – wymóg natychmiastowej nawigacji przy cacheComponents + partialPrefetching (next.config.ts).
 */
export function generateStaticParams() {
  return LIVE_SERVICES.map((s) => ({ slug: s.slug }));
}

type Props = { params: Promise<{ slug: string }> };

const findService = (slug: string) => LIVE_SERVICES.find((s) => s.slug === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const service = findService((await params).slug);
  return service ? { title: `${service.name} – K3Flow`, description: service.lead } : {};
}

export default function UslugaPage({ params }: Props) {
  return (
    <main className="sd i4-container">
      <Link href="/uslugi" className="sd-back i4-arrowLink" data-back>
        <CtaArrow size={16} back />
        Wszystkie usługi
      </Link>
      <Suspense fallback={<div className="sd-fallback" />}>
        <ServiceContent params={params} />
      </Suspense>
    </main>
  );
}

async function ServiceContent({ params }: Props) {
  const service = findService((await params).slug);
  if (!service) notFound();
  const others = LIVE_SERVICES.filter((s) => s.id !== service.id);

  return (
    <>

      <div className="sd-hero">
        <div>
          <h1 className="sd-title">{service.name}</h1>
          <p className="sd-lead">{service.lead}</p>
          <CtaButton size="page" className="sd-cta" />
        </div>
        <div className="sd-photo">
          <Photo service={service} />
        </div>
      </div>

      <section className="sd-section" aria-labelledby="sd-includes">
        <h2 id="sd-includes" className="sd-h2">
          Co obejmuje
        </h2>
        <ul className="sd-list">
          {service.includes.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <div className="sd-todo">
          Dalsza treść podstrony – do zaprojektowania
          <br />
          (np. jak wygląda współpraca, przykładowe realizacje, pytania)
        </div>
      </section>

      <section className="sd-section" aria-labelledby="sd-others">
        <h2 id="sd-others" className="sd-h2">
          Inne usługi
        </h2>
        <ul className="sd-others">
          {others.map((s) => (
            <li key={s.id}>
              <Link href={serviceHref(s)} className="i4-arrowLink">
                {s.name}
                <CtaArrow size={16} />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
