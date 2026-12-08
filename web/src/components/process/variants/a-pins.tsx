import { BurstIcon, FinishFlagIcon, PinIcon } from "../icons";
import { FINISH } from "../steps";
import type { Variant } from "./types";

/** A · Pinezki – wersja bazowa z pierwszej iteracji: gruba wstęga, pinezki, dymki, flaga mety. */
export const pinsVariant: Variant = {
  id: "A",
  name: "Pinezki",
  note: "Gruba wstęga, pinezki wbijane z odbiciem, dymki i flaga w szachownicę.",
  reveal: "pin",
  sectionClass: "bg-paper text-ink",
  headingClass: "",
  introClass: "text-muted min-[821px]:text-ink",

  Track: ({ d, kind }) => {
    const sw = kind === "desktop" ? 22 : 12;
    return (
      <>
        <path data-base d={d} fill="none" stroke="#F3CDB9" strokeWidth={sw} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        <path data-trail d={d} fill="none" stroke="#FF4D00" strokeWidth={sw} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </>
    );
  },
  headClass:
    "-ml-[9px] -mt-[9px] size-[18px] rounded-full border-[3px] border-ink bg-orange shadow-[0_0_0_6px_rgba(255,77,0,0.18)]",

  markAbove: 50,
  Mark: () => (
    <>
      <span data-ripple className="absolute left-[-13px] top-[-13px] block size-[26px] rounded-full border-2 border-orange" />
      <span className="absolute bottom-0 left-[-14px] block">
        <PinIcon />
      </span>
    </>
  ),

  Label: ({ step, kind }) => {
    const d = kind === "desktop";
    return (
      <>
        <span data-eyebrow className={`font-mono font-medium ${d ? "text-sm" : "text-[13px]"}`}>
          {step.label}
        </span>
        <span className={`block overflow-hidden ${d ? "px-3 pt-1" : ""}`}>
          <strong
            data-title
            className={`block font-black uppercase leading-[0.9] text-orange-deep [font-stretch:62%] ${d ? "bg-paper px-3 text-[96px]" : "text-[56px]"}`}
          >
            {step.title}
          </strong>
        </span>
        <span
          data-bubble
          data-tilt={d ? step.tilt : step.tilt > 0 ? 1.5 : -2}
          className={`border-[1.5px] border-orange bg-white text-rust ${d ? "max-w-[380px] rounded-full px-5 py-3 text-base" : "rounded-[18px] px-4 py-2.5 text-[15px]"}`}
        >
          {step.text}
        </span>
      </>
    );
  },

  Finish: () => (
    <>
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
        <span data-eyebrow className={`font-mono font-medium ${d ? "text-sm" : "text-[13px]"}`}>
          {FINISH.label}
        </span>
        <span className="block overflow-hidden pt-1">
          <strong
            data-title
            className={`block font-black uppercase leading-[0.9] text-orange-deep [font-stretch:62%] ${d ? "bg-paper pr-3 text-[96px]" : "text-[56px]"}`}
          >
            {FINISH.title}
          </strong>
        </span>
        <span
          data-bubble
          data-tilt={-2}
          className={`border-[1.5px] border-ink bg-ink text-paper ${d ? "rounded-full px-5 py-3 text-base" : "rounded-[18px] px-4 py-2.5 text-[15px]"}`}
        >
          {FINISH.text}
        </span>
      </>
    );
  },
  finishGap: 120,
  mobileFinishSpace: 96,
};
