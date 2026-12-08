import { BurstIcon } from "../icons";
import { FINISH } from "../steps";
import type { Variant } from "./types";

const CONFETTI = ["#FF4D00", "#FFD2B8", "#F4F2ED", "#FFC233"];

/** D · Neon nocą – ciemne tło, świecąca linia, pulsujące pierścienie, napisy zapalane z rozmycia, puchar i konfetti. */
export const neonVariant: Variant = {
  id: "D",
  name: "Neon nocą",
  note: "Ciemne tło i świecąca linia. Pierścienie wskakują sprężyście, napisy zapalają się z rozmycia, na mecie puchar i konfetti.",
  reveal: "neon",
  sectionClass: "bg-ink text-paper",
  headingClass: "text-paper",
  introClass: "text-[#A8A39A]",

  Track: ({ d, w, h, kind, uid }) => {
    const sw = kind === "desktop" ? 6 : 4;
    const id = `neon-glow-${uid}`;
    const common = { d, fill: "none", strokeLinecap: "round" as const, vectorEffect: "non-scaling-stroke" as const };
    return (
      <>
        <defs>
          <filter id={id} filterUnits="userSpaceOnUse" x={-100} y={-100} width={w + 200} height={h + 200}>
            <feGaussianBlur stdDeviation={kind === "desktop" ? 9 : 5} />
          </filter>
        </defs>
        <path data-base {...common} stroke="#2B2723" strokeWidth={sw + 10} />
        <path data-trail {...common} stroke="#FF4D00" strokeOpacity={0.7} strokeWidth={sw + 18} filter={`url(#${id})`} />
        <path data-trail {...common} stroke="#FF6A1F" strokeWidth={sw} />
        <path data-trail {...common} stroke="#FFE1CF" strokeWidth={kind === "desktop" ? 2 : 1.5} />
      </>
    );
  },
  headClass:
    "-ml-[7px] -mt-[7px] size-[14px] rounded-full bg-white shadow-[0_0_12px_4px_rgba(255,120,40,0.9),0_0_34px_12px_rgba(255,77,0,0.5)]",

  markAbove: 30,
  Mark: () => (
    <>
      <span
        data-ripple
        className="absolute left-[-17px] top-[-17px] block size-[34px] rounded-full border-2 border-orange shadow-[0_0_16px_rgba(255,77,0,0.8)]"
      />
      <span
        data-ring
        className="absolute left-[-17px] top-[-17px] flex size-[34px] items-center justify-center rounded-full border-[3px] border-orange bg-ink shadow-[0_0_18px_rgba(255,77,0,0.75),inset_0_0_10px_rgba(255,77,0,0.5)]"
      >
        <span className="block size-2.5 rounded-full bg-[#FFE1CF] shadow-[0_0_8px_#FF4D00]" />
      </span>
    </>
  ),

  Label: ({ step, kind }) => {
    const d = kind === "desktop";
    return (
      <>
        <span data-eyebrow className="font-mono text-xs font-bold uppercase tracking-[0.25em] text-orange">
          {step.label}
        </span>
        <span className="block">
          <strong
            data-title
            className={`block font-black uppercase leading-[0.9] text-paper [font-stretch:62%] [text-shadow:0_0_28px_rgba(255,77,0,0.6)] ${d ? "bg-ink px-3 text-[96px]" : "text-[56px]"}`}
          >
            {step.title}
          </strong>
        </span>
        <span
          data-bubble
          data-tilt={0}
          className={`block rounded-2xl border border-white/15 bg-white/[0.05] text-[#D6D3CB] ${d ? "max-w-[380px] px-5 py-3 text-[15px]" : "px-4 py-2.5 text-[15px]"}`}
        >
          {step.text}
        </span>
      </>
    );
  },

  Finish: () => (
    <>
      <span className="absolute left-[-130px] top-[-180px] block">
        <span data-burst className="block">
          <BurstIcon size={260} colors={["#FF4D00", "#F4F2ED"]} />
        </span>
      </span>
      {Array.from({ length: 18 }, (_, i) => (
        <span
          key={i}
          data-confetti
          className="absolute left-[-3px] top-[-60px] block h-3 w-1.5 rounded-[1px]"
          style={{ background: CONFETTI[i % CONFETTI.length] }}
        />
      ))}
      <span
        data-trophy
        className="absolute bottom-[-10px] left-[-50px] block [filter:drop-shadow(0_0_10px_rgba(255,77,0,0.85))]"
      >
        <svg width="100" height="112" viewBox="0 0 100 112" className="block overflow-visible">
          <path d="M22 10 H78 V36 Q78 66 50 70 Q22 66 22 36 Z" fill="rgba(255,77,0,0.15)" stroke="#FF6A1F" strokeWidth="4" strokeLinejoin="round" />
          <path d="M22 18 H8 Q6 42 26 48 M78 18 H92 Q94 42 74 48" fill="none" stroke="#FF6A1F" strokeWidth="4" strokeLinecap="round" />
          <path d="M50 70 V86" stroke="#FF6A1F" strokeWidth="5" />
          <rect x="32" y="86" width="36" height="10" rx="2" fill="none" stroke="#FF6A1F" strokeWidth="4" />
          <rect x="22" y="98" width="56" height="12" rx="2" fill="#FF4D00" stroke="#FF6A1F" strokeWidth="3" />
          <path d="M50 22 L54 32 L64 33 L56 40 L59 50 L50 44 L41 50 L44 40 L36 33 L46 32 Z" fill="#FFE1CF" />
        </svg>
      </span>
    </>
  ),
  FinishLabel: ({ kind }) => {
    const d = kind === "desktop";
    return (
      <>
        <span data-eyebrow className="font-mono text-xs font-bold uppercase tracking-[0.25em] text-orange">
          {FINISH.label}
        </span>
        <span className="block">
          <strong
            data-title
            className={`block font-black uppercase leading-[0.9] text-orange [font-stretch:62%] [text-shadow:0_0_30px_rgba(255,77,0,0.75)] ${d ? "pr-3 text-[96px]" : "text-[56px]"}`}
          >
            {FINISH.title}
          </strong>
        </span>
        <span
          data-bubble
          data-tilt={0}
          className="block rounded-2xl border border-orange/60 bg-orange/10 px-5 py-3 text-[15px] text-paper"
        >
          {FINISH.text}
        </span>
      </>
    );
  },
  finishGap: 90,
  mobileFinishSpace: 120,
};
