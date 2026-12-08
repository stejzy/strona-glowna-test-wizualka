import { BurstIcon } from "../icons";
import { FINISH } from "../steps";
import type { Variant } from "./types";

const nr = (i: number) => String(i + 1).padStart(2, "0");

/** B · Rysunek techniczny – siatka, cienka linia, celowniki, karty specyfikacji, pieczątka „GOTOWE”. */
export const blueprintVariant: Variant = {
  id: "B",
  name: "Rysunek techniczny",
  note: "Siatka w tle, cienka linia po kreskowanym torze, celowniki przybijane jak pieczątki, opisy jak karty specyfikacji.",
  reveal: "stamp",
  sectionClass:
    "bg-paper text-ink bg-[linear-gradient(to_right,rgba(17,17,17,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(17,17,17,0.06)_1px,transparent_1px)] bg-[size:32px_32px]",
  headingClass: "",
  introClass: "font-mono text-sm text-muted min-[821px]:text-sm",

  Track: ({ d, kind }) => (
    <>
      <path
        data-base
        d={d}
        fill="none"
        stroke="#111111"
        strokeOpacity={0.4}
        strokeWidth={kind === "desktop" ? 2 : 1.5}
        strokeDasharray="8 8"
        vectorEffect="non-scaling-stroke"
      />
      <path
        data-trail
        d={d}
        fill="none"
        stroke="#FF4D00"
        strokeWidth={kind === "desktop" ? 5 : 4}
        strokeLinecap="butt"
        vectorEffect="non-scaling-stroke"
      />
    </>
  ),
  headClass: "-ml-2 -mt-2 size-4 rotate-45 border-2 border-orange bg-paper",

  markAbove: 30,
  Mark: () => (
    <>
      <span data-ripple className="absolute left-[-14px] top-[-14px] block size-7 border-2 border-orange" />
      <span data-mark className="absolute left-[-18px] top-[-18px] block size-9">
        <svg width="36" height="36" viewBox="0 0 36 36" className="block overflow-visible">
          <path d="M18 -6 V8 M18 28 V42 M-6 18 H8 M28 18 H42" stroke="#111111" strokeWidth="1.5" />
          <rect x="4" y="4" width="28" height="28" fill="#F4F2ED" stroke="#111111" strokeWidth="2" />
          <rect x="13" y="13" width="10" height="10" fill="#FF4D00" />
        </svg>
      </span>
    </>
  ),

  Label: ({ step, index, kind }) => {
    const d = kind === "desktop";
    return (
      <>
        <span data-eyebrow className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-rust">
          Etap {nr(index)} / 04
        </span>
        <span className="block">
          <strong
            data-title
            className={`block font-black uppercase leading-[0.9] text-ink [font-stretch:62%] ${d ? "bg-paper px-2 text-[84px]" : "text-[52px]"}`}
          >
            {step.title}
          </strong>
        </span>
        <span
          data-bubble
          data-tilt={0}
          className={`block border border-ink bg-card text-left font-mono leading-snug text-muted ${d ? "max-w-[360px] px-4 py-3 text-[13px]" : "px-3 py-2.5 text-[13px]"}`}
        >
          <span className="mb-1.5 flex justify-between border-b border-dashed border-line pb-1 text-[11px] uppercase tracking-widest text-ink">
            <span>Opis etapu</span>
            <span>#{nr(index)}</span>
          </span>
          {step.text}
        </span>
      </>
    );
  },

  Finish: ({ kind }) => {
    const d = kind === "desktop";
    return (
      <>
        <span className="absolute left-[-130px] top-[-130px] block">
          <span data-burst className="block">
            <BurstIcon size={260} colors={["#111111", "#FF4D00"]} />
          </span>
        </span>
        <span
          data-stamp
          data-tilt={-8}
          className={`absolute top-[-50px] flex w-[200px] flex-col items-center rounded-md border-[6px] border-double border-orange bg-paper/85 px-3 py-2 text-orange-deep ${d ? "left-[-100px]" : "left-[-10px]"}`}
        >
          <span className="text-[58px] font-black uppercase leading-[0.9] [font-stretch:62%]">Gotowe</span>
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em]">Odebrano · 100%</span>
        </span>
      </>
    );
  },
  FinishLabel: ({ kind }) => {
    const d = kind === "desktop";
    return (
      <>
        <span data-eyebrow className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-rust">
          Odbiór końcowy
        </span>
        <span className="block">
          <strong
            data-title
            className={`block font-black uppercase leading-[0.9] text-ink [font-stretch:62%] ${d ? "bg-paper pr-2 text-[84px]" : "text-[52px]"}`}
          >
            {FINISH.title}
          </strong>
        </span>
        <span
          data-bubble
          data-tilt={0}
          className="block border border-ink bg-ink px-4 py-3 font-mono text-[13px] leading-snug text-paper"
        >
          {FINISH.text}
        </span>
      </>
    );
  },
  finishGap: 130,
  mobileFinishSpace: 110,
};
