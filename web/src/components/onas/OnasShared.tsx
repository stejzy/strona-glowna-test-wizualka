import Link from "next/link";
import { RollLabel } from "@/components/iteracja4/RollLabel";
import { ArrowIcon } from "@/components/kontakt/ContactBits";
import { STUDIO_PRINCIPLES } from "./data";

/** Czysta rama architektoniczna (2:3) dopasowana do naturalnych zdjęć zespołu. */
export function PortraitFrame({
  src,
  alt,
  eager = false,
  className = "",
}: {
  src: string;
  alt: string;
  eager?: boolean;
  className?: string;
}) {
  return (
    <figure className={`on-portrait ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- statyczne portrety lokalne w proporcji 2:3 */}
      <img
        src={src}
        alt={alt}
        width={600}
        height={900}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        className="on-portraitImg"
      />
    </figure>
  );
}

/** Trzy zasady współpracy w równej siatce 1 px — bez kart, cieni i ikon w kółkach. */
export function OnasPrinciples({ className = "" }: { className?: string }) {
  return (
    <section aria-labelledby="on-principles-title" className={`on-principles ${className}`}>
      <div className="on-principlesHead">
        <span className="on-monoTag">JAK PRACUJEMY</span>
        <h2 id="on-principles-title" className="on-principlesHeading">
          Bezpośrednio, konkretnie i&nbsp;na jasnych zasadach<span className="on-acc">.</span>
        </h2>
      </div>
      <ol className="on-principlesGrid">
        {STUDIO_PRINCIPLES.map((item) => (
          <li key={item.num} className="on-principleItem">
            <span className="on-principleNum">{item.num}</span>
            <h3 className="on-principleTitle">{item.title}</h3>
            <p className="on-principleDesc">{item.desc}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Zamykające CTA prowadzące do docelowej sekcji /kontakt?w=4 z animacją kurtyny z hero. */
export function OnasCtaBand({ className = "" }: { className?: string }) {
  return (
    <section aria-labelledby="on-cta-title" className={`on-ctaBand ${className}`}>
      <div className="on-ctaCopy">
        <span className="on-monoTag">KOLEJNY KROK</span>
        <h2 id="on-cta-title" className="on-ctaTitle">
          Masz pomysł na stronę, sklep lub automatyzację<span className="on-acc">?</span>
        </h2>
        <p className="on-ctaLead">
          Porozmawiajmy bez zobowiązań — w&nbsp;15 minut podpowiemy najlepszy kierunek i&nbsp;przygotujemy wstępny plan.
        </p>
      </div>
      <Link href="/kontakt?w=4" className="k4-btnPrimary i4-roll on-ctaLink">
        <RollLabel text="Umów bezpłatną rozmowę" />
        <span className="k4-btnDot">
          <ArrowIcon />
        </span>
      </Link>
    </section>
  );
}
