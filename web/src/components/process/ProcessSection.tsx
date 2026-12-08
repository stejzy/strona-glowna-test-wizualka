"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { animateLayout, showStatic } from "./animate";
import { DESKTOP_PATH, DESKTOP_VIEWBOX, FINISH_ANCHOR, MOBILE_PATH, MOBILE_VIEWBOX, STEPS } from "./steps";
import type { Variant } from "./variants/types";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const pct = (v: number, of: number) => `${(v / of) * 100}%`;

export function ProcessSection({ variant }: { variant: Variant }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        {
          desktop: "(min-width: 821px)",
          mobile: "(max-width: 820px)",
          reduce: "(prefers-reduced-motion: reduce)",
        },
        (ctx) => {
          const { desktop, reduce } = ctx.conditions as Record<string, boolean>;
          const layout = root.current?.querySelector<HTMLElement>(
            desktop ? '[data-layout="desktop"]' : '[data-layout="mobile"]',
          );
          if (!layout) return;
          if (reduce) {
            showStatic(layout);
            return;
          }
          return animateLayout(
            layout,
            desktop
              ? { viewBox: DESKTOP_VIEWBOX, axis: "xy", start: "top 75%", end: "bottom 70%", style: variant.reveal }
              : { viewBox: MOBILE_VIEWBOX, axis: "y", start: "top 77%", end: "bottom 75%", style: variant.reveal },
          );
        },
      );
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="jak-dzialamy"
      aria-labelledby="jak-dzialamy-title"
      className={`overflow-hidden px-4 py-14 transition-colors duration-500 min-[821px]:px-8 min-[821px]:pb-24 min-[821px]:pt-28 ${variant.sectionClass}`}
    >
      <div className="mx-auto max-w-[1376px]">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
          <h2
            id="jak-dzialamy-title"
            className={`m-0 text-[64px] font-black uppercase leading-[0.86] [font-stretch:62%] min-[821px]:text-[clamp(56px,8vw,120px)] ${variant.headingClass}`}
          >
            Jak działamy
          </h2>
          <p className={`m-0 max-w-[420px] min-[821px]:text-lg ${variant.introClass}`}>
            Cztery etapy. Na końcu każdego dostajesz coś, co możesz zobaczyć i ocenić.
          </p>
        </div>

        <DesktopLayout variant={variant} />
        <MobileLayout variant={variant} />
      </div>
    </section>
  );
}

/* ───────────────────────── Desktop ───────────────────────── */

function DesktopLayout({ variant: v }: { variant: Variant }) {
  const { w, h } = DESKTOP_VIEWBOX;
  return (
    <div data-layout="desktop" className="hidden min-[821px]:block">
      <div data-stage className="relative mt-40" style={{ height: h }}>
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${w} ${h}`}
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full overflow-visible"
        >
          <v.Track d={DESKTOP_PATH} w={w} h={h} kind="desktop" uid={`${v.id}-d`} />
        </svg>

        <TrailHead className={v.headClass} />

        <ol className="m-0 list-none p-0">
          {STEPS.map((s, i) => (
            <li
              key={s.id}
              data-marker
              className="absolute flex w-[440px] max-w-full -translate-x-1/2 -translate-y-full flex-col items-center gap-1.5 text-center"
              style={{ left: pct(s.anchor.x, w), top: pct(s.anchor.y, h) }}
            >
              <v.Label step={s} index={i} kind="desktop" />
              {/* Miejsce na znacznik; dolna krawędź = punkt na ścieżce. */}
              <span aria-hidden="true" className="relative block w-0" style={{ height: v.markAbove }}>
                <span data-tip className="absolute bottom-0 left-0 block size-0">
                  <v.Mark kind="desktop" index={i} />
                </span>
              </span>
            </li>
          ))}

          <li
            data-marker
            data-end
            className="absolute size-0"
            style={{ left: pct(FINISH_ANCHOR.x, w), top: pct(FINISH_ANCHOR.y, h) }}
          >
            <span aria-hidden="true" className="absolute left-0 top-0 block size-0">
              <v.Finish kind="desktop" />
            </span>
            <span
              className="absolute top-0 flex w-[460px] -translate-y-[60%] flex-col items-start gap-1.5"
              style={{ left: v.finishGap }}
            >
              <v.FinishLabel kind="desktop" />
            </span>
          </li>
        </ol>
      </div>
    </div>
  );
}

/* ───────────────────────── Mobile ───────────────────────── */

function MobileLayout({ variant: v }: { variant: Variant }) {
  const { w, h } = MOBILE_VIEWBOX;
  return (
    <div data-layout="mobile" className="min-[821px]:hidden">
      <div data-stage className="relative mt-8 pl-16">
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${w} ${h}`}
          preserveAspectRatio="none"
          className="absolute left-0 top-0 h-full w-12 overflow-visible"
        >
          <v.Track d={MOBILE_PATH} w={w} h={h} kind="mobile" uid={`${v.id}-m`} />
        </svg>

        {/* Głowica porusza się w obrębie pasa ścieżki (48 px), nie całego bloku. */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-12">
          <TrailHead className={v.headClass} />
        </div>

        <ol className="m-0 flex list-none flex-col gap-11 p-0">
          {STEPS.map((s, i) => (
            <li key={s.id} data-marker className="relative flex flex-col items-start gap-1.5">
              {/* Punkt na ścieżce: x = 24 px pasa ścieżki, y = wysokość tytułu. */}
              <span aria-hidden="true" data-tip className="absolute left-[-40px] top-[41px] block size-0">
                <v.Mark kind="mobile" index={i} />
              </span>
              <v.Label step={s} index={i} kind="mobile" />
            </li>
          ))}

          {/* Meta – koniec ścieżki = dół listy; grafika stoi w zarezerwowanym miejscu pod tekstem. */}
          <li
            data-marker
            data-end
            className="relative flex flex-col items-start gap-1.5 pt-4"
            style={{ paddingBottom: v.mobileFinishSpace }}
          >
            <v.FinishLabel kind="mobile" />
            <span aria-hidden="true" className="absolute bottom-0 left-[-40px] block size-0 origin-top-left scale-[0.72]">
              <v.Finish kind="mobile" />
            </span>
          </li>
        </ol>
      </div>
    </div>
  );
}

/** Kropka „rysika” na czele wypełnianej ścieżki. */
function TrailHead({ className }: { className: string }) {
  return <span data-head aria-hidden="true" className={`invisible absolute z-10 block ${className}`} />;
}
