import Image from "next/image";
import type { CSSProperties } from "react";
import type { Work } from "./data";

/**
 * Karta realizacji, wysokość = 0,735 × szerokość. Rozmiary w cqw = szerokość karty (karta to kontener),
 * więc karta wygląda tak samo w każdej wielkości.
 *
 * Zdjęcie na całą kartę, a na jego dole szklana teczka (rozmyte i rozjaśnione zdjęcie – ma jego kolory):
 * czarna nazwa usługi i cienki czarny napis „Zobacz szczegóły” ze strzałką. Zakładka niska, bez napisu – sam kształt teczki.
 */
export function WorkCard({
  work,
  priority = false,
  className = "",
  style,
}: {
  work: Work;
  priority?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      className={`@container relative aspect-[1/0.735] overflow-hidden rounded-[10px] bg-ink shadow-[0_24px_48px_-16px_rgba(17,17,17,0.4)] ${className}`}
      style={style}
    >
      <Image src={work.src} alt="" fill sizes="640px" className="object-cover object-top" priority={priority} />
      {/*
        Teczka = JEDEN element wycięty maską (.k3-folder-glass): zakładka + wklęsłe połączenie + pasek, więc szkło jest
        jednolite, bez szwów. „Szkło” to rozmyta i rozjaśniona kopia tego samego zdjęcia (nie backdrop-filter – ten
        migotał na kartach obróconych w 3D). Kopia jest trochę większa od karty, żeby rozmyte brzegi nie prześwitywały.
      */}
      <div className="k3-folder-glass absolute inset-x-0 bottom-0 h-[13.2cqw] overflow-hidden text-ink">
        <div aria-hidden="true" className="absolute -inset-x-[4cqw] -bottom-[4cqw] h-[81.5cqw] blur-[14px] saturate-150">
          <Image src={work.src} alt="" fill sizes="640px" className="object-cover object-top" />
        </div>
        <div aria-hidden="true" className="absolute inset-0 bg-white/50" />
        <div className="absolute inset-x-0 bottom-0 flex h-[11cqw] items-center justify-between gap-[3cqw] px-[4cqw]">
          <p className="m-0 min-w-0 truncate text-[clamp(12px,4.4cqw,26px)] font-extrabold leading-none tracking-[-0.02em] [font-stretch:78%]">
            {work.t}
          </p>
          {/*
            „Zobacz szczegóły”: zwykły cienki czarny napis ze strzałką ↗ przed nim. Po najechaniu na KARTĘ (w dowolnym
            miejscu – grupa `card` leży na elemencie pokazu, np. <li> talii) albo przy fokusie z klawiatury napis gaśnie,
            a strzałka jedzie w miejsce, gdzie się kończył, i obraca się w →. Strzałka leży absolutnie, napis ma lewy
            odstęp na nią; `left` przechodzi z 0 na „100% − rozmiar strzałki”.
          */}
          <a
            href="#projekty"
            aria-label={`Zobacz szczegóły: ${work.t}`}
            className="group/btn relative flex flex-none items-center py-[1cqw] pl-[3cqw] text-ink no-underline"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              className="absolute left-0 top-1/2 size-[2cqw] min-h-2.5 min-w-2.5 -translate-y-1/2 transition-[left,rotate] duration-300 ease-[cubic-bezier(.2,.8,.2,1)] group-hover/card:left-[calc(100%-max(2cqw,10px))] group-hover/card:rotate-45 group-focus-visible/btn:left-[calc(100%-max(2cqw,10px))] group-focus-visible/btn:rotate-45"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 12L12 4M6 4h6v6" />
            </svg>
            <span className="whitespace-nowrap text-[clamp(10px,2.3cqw,14px)] font-normal leading-none transition-opacity duration-200 group-hover/card:opacity-0 group-focus-visible/btn:opacity-0">
              Zobacz szczegóły
            </span>
          </a>
        </div>
      </div>
      {/*
        Cała karta klikalna (kursor-łapka w dowolnym miejscu) i prowadzi tam, gdzie „Zobacz szczegóły”. Nakładka jest
        poza kolejnością Tab i ukryta przed czytnikami – dla nich i dla klawiatury jest link „Zobacz szczegóły”.
      */}
      <a href="#projekty" tabIndex={-1} aria-hidden="true" className="absolute inset-0 z-10 cursor-pointer" />
    </div>
  );
}
