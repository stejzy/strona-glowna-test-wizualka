"use client";

import { Fragment, useContext, type CSSProperties, type ReactNode } from "react";
import { ArrowDot } from "./ArrowDot";
import { BADGE_TEXTS } from "./badges";
import { HeroDemoContext } from "./HeroDemoContext";
import { Lead, LEAD_RESERVE } from "./lead/leads";
import { TITLE_LEFT_TEXT } from "./titles";

/**
 * Tytuł hero. `em` = szerokość najdłuższej linii w jednostkach em (zmierzona w tym kroju, z małym zapasem) –
 * z niej liczy się wielkość napisu, żeby najdłuższa linia wypełniała szerokość treści, ale się nie zawijała.
 * Po zmianie tytułu: zmierz najdłuższą linię (szerokość w px / wielkość fontu w px) i podmień `em`.
 */
const TITLE = { lines: ["Twoja marka", "w sieci"], em: 5.6 }; // zmierzone: 5,545 em
/**
 * Tytuł w układzie do lewej: trzy linie (słowa, szerokość `em` i interlinia z TITLE_LEFT_TEXT w titles.ts).
 * Wysokość bloku w em = 3 × interlinia + 0,1 odstępu u góry; `max` = górny limit wielkości
 * (i tak zwykle ogranicza go wysokość ekranu).
 */
const TITLE_LEFT = { max: 236 };

/** Pozycje i przechylenie trzech plakietek (treść: BADGE_TEXTS). */
const BADGE_SLOTS = [
  { pos: "min-[821px]:left-[4%] min-[821px]:top-[44%]", tilt: "min-[821px]:-rotate-[5deg]" }, // niżej – mniej zasłania „TWOJA”
  { pos: "min-[821px]:right-[7%] min-[821px]:top-[1%]", tilt: "min-[821px]:rotate-[3deg]" }, // trochę wyżej niż w projekcie – mniej zasłania „MARKA”
  { pos: "min-[821px]:right-[18%] min-[821px]:-bottom-[1%]", tilt: "min-[821px]:-rotate-[3deg]" }, // lekko wyżej niż w projekcie (było -5%)
];

/**
 * Wspólna treść hero (kierunek 1, iteracja 2): tytuł, plakietki, opis, przyciski.
 * Warianty różnią się tłem – `background` trafia pod treść wewnątrz sekcji.
 * `textBackdrop` podkłada jasne tło pod opis i link (potrzebne przy ruchliwym tle, np. ASCII).
 * Plakietki: białe prostokąty z czarną ramką i twardym czarnym cieniem.
 * `layout="left"`: blok przy lewej krawędzi strony (bez centrowanego kontenera 1376 px). Tytuł (bez plakietek)
 * i opis z przyciskiem stoją w jednej kolumnie o szerokości szerszego z nich (w-fit), a tytuł jest w niej
 * wyśrodkowany – czyli nad środkiem pasa „opis + przycisk”. Bez linku „Zobacz projekty”.
 * Reszta szerokości po prawej zostaje wolna (na razie z przerywanym placeholderem). Czysty CSS, bez mierzenia w JS.
 */
export function HeroSection({
  background,
  textBackdrop = false,
  layout = "center",
  aside,
}: {
  background?: ReactNode;
  /** Układ do lewej: treść pola po prawej (np. talia kart). Bez niej – przerywany placeholder. */
  aside?: ReactNode;
  textBackdrop?: boolean;
  layout?: "center" | "left";
}) {
  const left = layout === "left";
  const demo = useContext(HeroDemoContext);
  // Układ do lewej: bez wyśrodkowanego kontenera – treść zaczyna się przy lewym marginesie strony,
  // na desktopie lekko od niego odsunięta (32 px paddingu sekcji + 16–48 px, rośnie z szerokością ekranu).
  const wrap = left ? "w-full min-[821px]:pl-[clamp(16px,2.5vw,48px)]" : "mx-auto w-full max-w-[1376px]";
  const title = left ? TITLE_LEFT_TEXT : TITLE;
  const leading = TITLE_LEFT_TEXT.leading;
  const titleClass = `hero-fit-title m-0 whitespace-nowrap pt-[0.1em] text-[clamp(32px,calc((100vw_-_32px)/var(--title-em)),var(--title-max,236px))] font-black uppercase leading-[0.84] tracking-[-0.005em] [font-stretch:62%] ${demo.inkTitle ? "text-ink" : "k3-accent-text text-orange-deep"}`;
  const titleLines = title.lines.map((line, i) => (
    <Fragment key={line}>
      {i > 0 && <br />}
      {line}
    </Fragment>
  ));
  const backdrop = textBackdrop ? "bg-paper/90" : "";
  const badgeLook =
    "gap-2.5 rounded-[3px] border-[1.5px] border-ink bg-white px-3.5 py-2.5 text-[13px] shadow-[4px_4px_0_#111111] min-[821px]:gap-3 min-[821px]:px-5 min-[821px]:py-3.5 min-[821px]:text-[17px] min-[821px]:shadow-[5px_5px_0_#111111]";
  return (
    <section
      className="hero-fit relative flex min-h-[820px] flex-col justify-center overflow-hidden px-4 pb-[72px] pt-6 min-[821px]:px-8 min-[821px]:pb-10"
      style={
        {
          "--hero-reserve": `${LEAD_RESERVE}px`,
          "--title-em": title.em,
          ...(left ? { "--title-h": 3 * leading + 0.1, "--title-max": `${TITLE_LEFT.max}px` } : {}),
        } as CSSProperties
      }
    >
      {background}

      {left ? (
        <div className={`relative flex flex-col ${wrap} min-[821px]:flex-row min-[821px]:items-end min-[821px]:gap-14`}>
          {/* Kolumna o szerokości opisu z przyciskiem (albo tytułu, jeśli jest szerszy); tytuł na jej środku (z kartami – przy lewej). */}
          <div className="min-w-0 min-[821px]:grid min-[821px]:w-fit min-[821px]:flex-none">
            {/* Z polem po prawej (karty) tytuł stoi przy lewej krawędzi kolumny – zwalnia miejsce dla kart. */}
            <h1
              className={`${titleClass} text-left ${aside ? "min-[821px]:justify-self-start" : "min-[821px]:justify-self-center min-[821px]:text-center"}`}
              style={{ lineHeight: leading }}
            >
              {titleLines}
            </h1>
            <div className="hero-fit-gap relative mt-[72px] flex flex-wrap items-end gap-8 min-[821px]:flex-nowrap min-[821px]:justify-self-start min-[821px]:gap-14">
              <Lead backdrop={backdrop} />
              <div className="flex-none">
                <ConsultCta />
              </div>
            </div>
          </div>
          {aside ? (
            // Pole po prawej: tak wysokie jak kolumna tytułu (self-stretch), treść leży w nim absolutnie.
            <div data-showcase className="relative hidden min-w-[300px] flex-1 self-stretch min-[1200px]:block">
              {aside}
            </div>
          ) : (
            // Wolne miejsce po prawej – do zaprojektowania. Widoczne tylko tam, gdzie naprawdę zostaje miejsce.
            <div
              aria-hidden="true"
              className={`hidden min-h-[96px] min-w-[220px] flex-1 items-center justify-center rounded-md border border-dashed border-[#A8A398] font-mono ${backdrop} text-[12px] text-muted min-[1200px]:flex`}
            >
              [miejsce na: do ustalenia]
            </div>
          )}
        </div>
      ) : (
        <>
          <div className={`relative ${wrap}`}>
            <h1 className={`${titleClass} text-center`}>{titleLines}</h1>
            <div className="mt-4 flex flex-wrap gap-2 min-[821px]:contents">
              {BADGE_SLOTS.map((b, i) => (
                <span
                  key={i}
                  className={`inline-flex items-center whitespace-nowrap font-mono font-medium text-ink min-[821px]:absolute ${badgeLook} ${b.pos} ${b.tilt}`}
                >
                  {BADGE_TEXTS[i]}
                </span>
              ))}
            </div>
          </div>

          {/* Na desktopie bez zawijania: opis zwęża się, a przyciski zostają obok – blok ma przewidywalną wysokość. */}
          <div className={`hero-fit-gap relative mt-[72px] flex flex-wrap items-end justify-between gap-8 min-[821px]:flex-nowrap ${wrap}`}>
            <Lead backdrop={backdrop} />
            <div className="flex flex-none flex-wrap items-center gap-6">
              <ConsultCta />
              <a
                href="#projekty"
                className={`font-semibold text-ink underline underline-offset-[5px] hover:text-rust ${backdrop}`}
              >
                Zobacz projekty
              </a>
            </div>
          </div>
        </>
      )}
    </section>
  );
}

/** Główny przycisk hero: czarna pigułka z pomarańczową kropką-strzałką. */
function ConsultCta() {
  return (
    <a
      href="#kontakt"
      className="group flex items-center gap-4 rounded-full bg-ink py-2 pl-7 pr-2 text-lg font-semibold text-paper no-underline"
    >
      Umów bezpłatną konsultację
      <ArrowDot size={48} />
    </a>
  );
}
