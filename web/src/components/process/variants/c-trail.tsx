import { BurstIcon, FinishFlagIcon, PinIcon } from "../icons";
import { FINISH } from "../steps";
import type { Variant } from "./types";

/** C · Szlak – przerywany szlak z zaokrąglonych pigułek, pinezki jak w A, karteczki z taśmą, flaga mety. */
export const trailVariant: Variant = {
  id: "C",
  name: "Szlak",
  note: "Przerywany szlak z zaokrąglonych pasków, pinezki wbijane z odbiciem, opisy na przyklejonych karteczkach, na mecie flaga w szachownicę.",
  reveal: "trail",
  sectionClass: "bg-[#F6F0E4] text-ink",
  headingClass: "",
  introClass: "text-muted min-[821px]:text-ink",

  // Paski rysujemy w kolorze przez maskę: maska to ciągła linia odsłaniana scrollem.
  // Zaokrąglone końcówki wydłużają każdy pasek o grubość linii, dlatego kreska jest krótsza niż widoczna pigułka.
  Track: ({ d, w, h, kind, uid }) => {
    const sw = kind === "desktop" ? 11 : 8;
    const dash = kind === "desktop" ? "15 24" : "9 15";
    const id = `trail-mask-${uid}`;
    const line = { d, fill: "none", strokeWidth: sw, strokeDasharray: dash, strokeLinecap: "round" as const, vectorEffect: "non-scaling-stroke" as const };
    return (
      <>
        <defs>
          <mask id={id} maskUnits="userSpaceOnUse" x={-100} y={-100} width={w + 200} height={h + 200}>
            <path
              data-trail
              d={d}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth={sw + 14}
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </mask>
        </defs>
        <path data-base {...line} stroke="#DCC9B3" />
        <path {...line} stroke="#FF4D00" mask={`url(#${id})`} />
      </>
    );
  },
  headClass:
    "-ml-3 -mt-3 size-6 rounded-full border-[3px] border-ink bg-white shadow-[inset_0_0_0_4px_#FF4D00,0_4px_0_rgba(17,17,17,0.15)]",

  // Pinezki jak w wariancie A.
  markAbove: 50,
  Mark: () => (
    <>
      <span data-ripple className="absolute left-[-13px] top-[-13px] block size-[26px] rounded-full border-2 border-orange" />
      <span className="absolute bottom-0 left-[-14px] block">
        <PinIcon />
      </span>
    </>
  ),

  Label: ({ step, index, kind }) => {
    const d = kind === "desktop";
    return (
      <>
        <span data-eyebrow className="font-mono text-[13px] font-medium text-rust">
          Przystanek {index + 1}
        </span>
        <span className={`block overflow-hidden ${d ? "px-3 pt-1" : ""}`}>
          <strong
            data-title
            className={`block font-black uppercase leading-[0.9] text-orange-deep [font-stretch:62%] ${d ? "bg-[#F6F0E4] px-3 text-[88px]" : "text-[54px]"}`}
          >
            {step.title}
          </strong>
        </span>
        <span
          data-bubble
          data-tilt={d ? step.tilt * 1.4 : step.tilt > 0 ? 2 : -2}
          className={`relative mt-2 block border border-[#E2D3BC] bg-[#FFFBF2] text-left text-ink shadow-[0_6px_0_rgba(17,17,17,0.08)] ${d ? "max-w-[340px] px-5 py-4 text-[15px]" : "px-4 py-3 text-[15px]"}`}
        >
          <span aria-hidden="true" className="absolute left-1/2 top-[-11px] -ml-8 block h-5 w-16 rotate-[-4deg] bg-peach/90" />
          {step.text}
        </span>
      </>
    );
  },

  // Meta jak w wariancie A: rozbłysk i flaga w szachownicę.
  Finish: () => (
    <>
      <span data-hole className="absolute left-[-14px] top-[-5px] block h-[10px] w-7 rounded-[50%] bg-ink/30" />
      <span className="absolute left-[-130px] top-[-130px] block">
        <span data-burst className="block">
          <BurstIcon size={260} />
        </span>
      </span>
      <span className="absolute bottom-0 left-[-2.5px] block">
        <FinishFlagIcon />
      </span>
    </>
  ),
  FinishLabel: ({ kind }) => {
    const d = kind === "desktop";
    return (
      <>
        <span data-eyebrow className="font-mono text-[13px] font-medium text-rust">
          {FINISH.label}
        </span>
        <span className="block overflow-hidden pt-1">
          <strong
            data-title
            className={`block font-black uppercase leading-[0.9] text-orange-deep [font-stretch:62%] ${d ? "pr-3 text-[88px]" : "text-[54px]"}`}
          >
            {FINISH.title}
          </strong>
        </span>
        <span
          data-bubble
          data-tilt={-2}
          className="relative mt-2 block border border-ink bg-ink px-5 py-3 text-[15px] text-paper shadow-[0_6px_0_rgba(17,17,17,0.12)]"
        >
          <span aria-hidden="true" className="absolute left-6 top-[-11px] block h-5 w-16 rotate-[3deg] bg-peach/90" />
          {FINISH.text}
        </span>
      </>
    );
  },
  finishGap: 120,
  mobileFinishSpace: 96,
};
