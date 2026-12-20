"use client";

import { useEffect, useRef } from "react";
import { CtaButton } from "@/components/iteracja4/CtaButton";
import { STEPS } from "@/components/jak-dzialamy/steps";
import { TEAM_MEMBERS, type OnasRoadmapBorderSubId } from "./data";

/**
 * C1-gładka ścieżka Béziera dla 6 etapów procesu K3Flow w viewBox 1000×1380.
 * Każda kotwica z MILESTONES odpowiada dokładnemu punktowi końcowemu segmentu ścieżki.
 */
const ROADMAP_PATH =
  "M 500 24 C 500 96, 514 132, 578 148 C 648 166, 654 96, 586 98 C 524 100, 504 176, 485 245 C 464 322, 315 335, 315 398 C 315 448, 435 432, 525 455 C 635 484, 710 538, 680 606 C 650 672, 535 636, 460 670 C 360 715, 290 778, 330 842 C 368 902, 472 862, 555 885 C 660 914, 725 975, 675 1042 C 628 1104, 525 1072, 455 1105 C 368 1146, 360 1236, 445 1272 C 505 1296, 545 1288, 565 1305 C 582 1320, 575 1348, 550 1368";

type MilestoneCoord = {
  x: number;
  y: number;
  side: "left" | "right";
  labelLeft: string;
  labelTop: string;
  labelWidth: string;
};

const MILESTONES: readonly MilestoneCoord[] = [
  { x: 485, y: 245, side: "left", labelLeft: "2%", labelTop: "14.5%", labelWidth: "31%" },
  { x: 525, y: 455, side: "right", labelLeft: "61%", labelTop: "26.5%", labelWidth: "35%" },
  { x: 460, y: 670, side: "left", labelLeft: "1%", labelTop: "41.5%", labelWidth: "28.5%" },
  { x: 555, y: 885, side: "right", labelLeft: "62%", labelTop: "59%", labelWidth: "34%" },
  { x: 455, y: 1105, side: "left", labelLeft: "1%", labelTop: "74.5%", labelWidth: "29%" },
  { x: 565, y: 1305, side: "right", labelLeft: "63%", labelTop: "89.2%", labelWidth: "34%" },
];

// Dokładny obwód w viewBox 400×500 (proporcja 4:5): 396 + 496 + 396 + 496 = 1784.
const CCW_BORDER_PATH = "M 398 2 L 2 2 L 2 498 L 398 498 Z";

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function easeStep(current: number, target: number, factor: number, dt: number) {
  const k = 1 - Math.pow(1 - factor, Math.min(dt, 64) / 16.6667);
  return current + (target - current) * k;
}

/**
 * Wariant 6 · Roadmapa (August × K3Flow).
 * 4 portrety z obrysem CCW (6A czysty / 6B z prądem Flow), układ 50/50 między „o nas.”
 * a rzeką procesu oraz wielowarstwowa płynąca rzeka SVG 01–06 sterowana scrollowaniem.
 */
export function VariantAugustRoadmap({ borderSub = "a" }: { borderSub?: OnasRoadmapBorderSubId }) {
  const roadStageRef = useRef<HTMLDivElement | null>(null);
  const mobileRoadRef = useRef<HTMLOListElement | null>(null);
  const maskPathRef = useRef<SVGPathElement | null>(null);
  const tracerRef = useRef<SVGGElement | null>(null);
  const nodeGroupRefs = useRef<(SVGGElement | null)[]>([]);
  const desktopItemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const mobileItemRefs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const roadStage = roadStageRef.current;
    const mobileRoad = mobileRoadRef.current;
    const maskPath = maskPathRef.current;
    const tracer = tracerRef.current;
    if (!roadStage || !maskPath || !tracer) return;

    const totalLen = maskPath.getTotalLength();
    if (!totalLen) return;

    // Monotoniczne mapowanie każdej z 6 kotwic (x, y) na znormalizowaną długość łuku 0..1.
    const sampleCount = 240;
    const samples: { len: number; x: number; y: number }[] = [];
    for (let i = 0; i <= sampleCount; i++) {
      const len = (i / sampleCount) * totalLen;
      const pt = maskPath.getPointAtLength(len);
      samples.push({ len, x: pt.x, y: pt.y });
    }

    const thresholds: number[] = [];
    let minSampleIdx = 0;
    for (const m of MILESTONES) {
      let bestIdx = minSampleIdx;
      let bestDistSq = Infinity;
      for (let i = minSampleIdx; i < samples.length; i++) {
        const dx = samples[i].x - m.x;
        const dy = samples[i].y - m.y;
        const dSq = dx * dx + dy * dy;
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          bestIdx = i;
        }
      }
      minSampleIdx = bestIdx;
      thresholds.push(samples[bestIdx].len / totalLen);
    }

    maskPath.style.strokeDasharray = `${totalLen} ${totalLen}`;

    const applyProgress = (p: number) => {
      const clamped = clamp01(p);
      maskPath.style.strokeDashoffset = `${totalLen * (1 - clamped)}`;

      const pt = maskPath.getPointAtLength(totalLen * clamped);
      tracer.setAttribute("transform", `translate(${pt.x.toFixed(2)} ${pt.y.toFixed(2)})`);
      tracer.style.opacity = clamped >= 0.99 ? "0" : "1";

      if (mobileRoad) {
        mobileRoad.style.setProperty("--road-p", clamped.toFixed(4));
      }

      for (let i = 0; i < MILESTONES.length; i++) {
        const active = clamped >= thresholds[i] - 0.012;
        const svgNode = nodeGroupRefs.current[i];
        const desktopItem = desktopItemRefs.current[i];
        const mobileItem = mobileItemRefs.current[i];

        if (svgNode) {
          if (active) svgNode.setAttribute("data-active", "true");
          else svgNode.removeAttribute("data-active");
        }
        if (desktopItem) {
          if (active) desktopItem.setAttribute("data-active", "true");
          else desktopItem.removeAttribute("data-active");
        }
        if (mobileItem) {
          const mobileActive = clamped >= (i + 0.15) / MILESTONES.length;
          if (mobileActive) mobileItem.setAttribute("data-active", "true");
          else mobileItem.removeAttribute("data-active");
        }
      }
    };

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      applyProgress(1);
      return;
    }

    const computeTarget = () => {
      const desktopRect = roadStage.getBoundingClientRect();
      const targetEl = desktopRect.height > 0 ? roadStage : mobileRoad;
      if (!targetEl) return 0;
      const rect = targetEl.getBoundingClientRect();
      if (!rect.height) return 0;
      const anchorY = window.innerHeight * 0.62;
      return clamp01((anchorY - rect.top) / rect.height);
    };

    let displayProgress = computeTarget();
    let rafId = 0;
    let lastTime = performance.now();
    applyProgress(displayProgress);

    const tick = (now: number) => {
      rafId = 0;
      const dt = Math.max(1, now - lastTime);
      lastTime = now;
      const target = computeTarget();
      const diff = Math.abs(target - displayProgress);

      if (diff > 0.0008) {
        displayProgress = easeStep(displayProgress, target, 0.16, dt);
        applyProgress(displayProgress);
        rafId = window.requestAnimationFrame(tick);
      } else if (diff > 0) {
        displayProgress = target;
        applyProgress(displayProgress);
      }
    };

    const wake = () => {
      if (!rafId) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake, { passive: true });

    return () => {
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <article className="i4-container on-v6" data-border-sub={borderSub}>
      {/* Hero z uporządkowaną galerią 4 portretów i obrysem CCW nad „o nas.” */}
      <header className="on-v6Hero">
        <p className="on-v6Eyebrow">06 / O NAS · K3FLOW</p>

        <div className="on-v6Gallery" role="list" aria-label="Zespół K3Flow">
          {TEAM_MEMBERS.map((member, idx) => (
            <figure
              key={member.id}
              role="listitem"
              className={`on-v6Card ${idx % 2 === 1 ? "is-offset" : ""}`}
            >
              <div className="on-v6PhotoWrap">
                {/* eslint-disable-next-line @next/next/no-img-element -- portrety lokalne 2:3 */}
                <img
                  src={member.photo}
                  alt={member.alt}
                  width={600}
                  height={900}
                  loading="eager"
                  decoding="async"
                  className="on-v6Photo"
                />
                <svg
                  className="on-v6BorderSvg"
                  viewBox="0 0 400 500"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path
                    d={CCW_BORDER_PATH}
                    className="on-v6BorderBase"
                    fill="none"
                  />
                  {borderSub === "b" && (
                    <path
                      d={CCW_BORDER_PATH}
                      className="on-v6BorderFlow"
                      fill="none"
                    />
                  )}
                </svg>
              </div>
              <figcaption className="on-v6Cap">
                <span className="on-v6CapNum">{member.num}</span>
                <span className="on-v6CapName">{member.name}</span>
                <span className="on-v6CapRole">{member.role}</span>
              </figcaption>
            </figure>
          ))}
        </div>

        <h1 className="on-v6Display">
          o nas<span className="on-acc">.</span>
        </h1>
      </header>

      {/* Układ 1: czysty podział 50/50 między hero a wlotem rzeki procesu */}
      <section className="on-v6SplitSec" aria-label="Manifest studia K3Flow">
        <div className="on-v6SplitWrap">
          <div className="on-v6SplitLeft">
            <div className="on-v6SplitMeta">
              <svg
                className="on-v6MiniMark"
                viewBox="0 0 100 99.6"
                fill="currentColor"
                aria-hidden="true"
                focusable="false"
              >
                <path d="M9.17 86.6A46.63 46.63 0 0 1 90.83 86.6L68.31 99.6L54.83 76.25A5.58 5.58 0 0 0 45.17 76.25L31.69 99.6ZM40.83 0A46.63 46.63 0 0 1 0 70.71L0 44.72L26.96 44.72A5.58 5.58 0 0 0 31.79 36.35L18.31 13ZM100 70.71A46.63 46.63 0 0 1 59.17 0L81.69 13L68.21 36.35A5.58 5.58 0 0 0 73.04 44.72L100 44.72Z" />
              </svg>
              <span>K3FLOW STUDIO · POLSKA</span>
            </div>
            <p className="on-v6SplitManifesto">
              Jesteśmy zespołem czterech inżynierów, którzy projektują i&nbsp;kodują strony, sklepy, rezerwacje oraz
              automatyzacje AI.
            </p>
          </div>

          <div className="on-v6SplitRight">
            <div className="on-v6SplitBody">
              <p>
                Nie mamy działu handlowego ani przekazywania projektów kolejnym podwykonawcom. Od pierwszej rozmowy
                pracujesz bezpośrednio z&nbsp;ludźmi, którzy tworzą architekturę, interfejs i&nbsp;wdrożenie.
              </p>
              <p>
                Dzięki temu decyzje zapadają szybko, zakres jest jasny jeszcze przed pierwszą linijką kodu, a&nbsp;gotowe
                narzędzie od początku pracuje na realny wynik firmy.
              </p>
            </div>

            <dl className="on-v6Stats">
              <div>
                <dt>Founderów</dt>
                <dd>04</dd>
              </div>
              <div>
                <dt>Pośredników</dt>
                <dd>0</dd>
              </div>
              <div>
                <dt>Projekt + kod</dt>
                <dd>100%</dd>
              </div>
            </dl>
          </div>
        </div>

        <span className="on-v6RiverIntake" aria-hidden="true" />
      </section>

      {/* Płynąca rzeka procesu 01–06 (SVG z maskowanym nurtem i prądami Flow) */}
      <section className="on-v6Road" aria-labelledby="on-v6-road-title">
        <div className="on-v6RoadHead">
          <h2 id="on-v6-road-title" className="on-v6RoadBadge">
            <span className="on-v6RoadBadgeDot" aria-hidden="true" />
            proces.
          </h2>
          <p className="on-v6RoadSub">
            Przewijaj w&nbsp;dół — nurt prowadzi przez cały proces od pierwszej rozmowy po wsparcie.
          </p>
        </div>

        <div ref={roadStageRef} className="on-v6RoadStage">
          <svg
            className="on-v6RoadSvg"
            viewBox="0 0 1000 1380"
            preserveAspectRatio="xMidYMid meet"
            aria-hidden="true"
            focusable="false"
          >
            <defs>
              <linearGradient id="on-v6-river-grad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#3b8eff" />
                <stop offset="50%" stopColor="#0a6aff" />
                <stop offset="100%" stopColor="#0652d6" />
              </linearGradient>
              <mask
                id="on-v6-river-mask"
                maskUnits="userSpaceOnUse"
                x="-40"
                y="-40"
                width="1080"
                height="1460"
              >
                <path
                  ref={maskPathRef}
                  d={ROADMAP_PATH}
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="38"
                  strokeLinecap="round"
                />
              </mask>
            </defs>

            {/* Suche koryto przed falą scrolla */}
            <path d={ROADMAP_PATH} className="on-v6RiverBed" fill="none" strokeWidth="13" strokeLinecap="round" />
            <path d={ROADMAP_PATH} className="on-v6PathGhost" fill="none" strokeWidth="1.2" strokeLinecap="round" />

            {/* Żywa, płynąca rzeka odsłaniana maską wzdłuż ścieżki */}
            <g mask="url(#on-v6-river-mask)" className="on-v6RiverLive">
              <path d={ROADMAP_PATH} className="on-v6RiverGlow" fill="none" strokeWidth="22" strokeLinecap="round" />
              <path
                d={ROADMAP_PATH}
                className="on-v6RiverBody"
                fill="none"
                stroke="url(#on-v6-river-grad)"
                strokeWidth="9.5"
                strokeLinecap="round"
              />
              <path d={ROADMAP_PATH} className="on-v6RiverSwell" fill="none" strokeWidth="5.2" strokeLinecap="round" />
              <path d={ROADMAP_PATH} className="on-v6RiverCurrent" fill="none" strokeWidth="3" strokeLinecap="round" />
              <path d={ROADMAP_PATH} className="on-v6RiverSpark" fill="none" strokeWidth="1.4" strokeLinecap="round" />
            </g>

            <circle cx="500" cy="24" r="6" className="on-v6StartDot" />

            {MILESTONES.map((m, i) => (
              <g
                key={STEPS[i]?.title ?? i}
                ref={(el) => {
                  nodeGroupRefs.current[i] = el;
                }}
                className="on-v6SvgNode"
                transform={`translate(${m.x} ${m.y})`}
              >
                <circle r="16" className="on-v6NodeRipple" />
                <circle r="11" className="on-v6NodeRing" />
                <circle r="4.5" className="on-v6NodeCore" />
              </g>
            ))}

            <g ref={tracerRef} className="on-v6Tracer" transform="translate(500 24)">
              <circle r="15" className="on-v6TracerHalo" />
              <circle r="5.5" className="on-v6TracerDot" />
            </g>
          </svg>

          <ol className="on-v6Nodes">
            {STEPS.slice(0, MILESTONES.length).map((step, i) => {
              const m = MILESTONES[i];
              const num = String(i + 1).padStart(2, "0");
              return (
                <li
                  key={step.title}
                  ref={(el) => {
                    desktopItemRefs.current[i] = el;
                  }}
                  className={`on-v6Node is-${m.side}`}
                  style={{ left: m.labelLeft, top: m.labelTop, width: m.labelWidth }}
                >
                  <span className="on-v6NodeNum">{num}.</span>
                  <h3 className="on-v6NodeTitle">{step.title}</h3>
                  <p className="on-v6NodeText">{step.text}</p>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Pionowa oś dla mniejszych ekranów (< 860 px) */}
        <ol ref={mobileRoadRef} className="on-v6MobileRoad">
          {STEPS.slice(0, MILESTONES.length).map((step, i) => {
            const num = String(i + 1).padStart(2, "0");
            return (
              <li
                key={step.title}
                ref={(el) => {
                  mobileItemRefs.current[i] = el;
                }}
                className="on-v6MobileStep"
              >
                <span className="on-v6MobileDot" aria-hidden="true" />
                <span className="on-v6NodeNum">{num}.</span>
                <h3 className="on-v6MobileTitle">{step.title}</h3>
                <p className="on-v6NodeText">{step.text}</p>
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-labelledby="on-v6-cta-title" className="on-v6CtaBand">
        <div className="on-ctaCopy">
          <span className="on-v6CtaTag">KOLEJNY KROK</span>
          <h2 id="on-v6-cta-title" className="on-v6CtaTitle">
            Masz pomysł na stronę, sklep lub automatyzację<span className="on-acc">?</span>
          </h2>
          <p className="on-v6CtaLead">
            Porozmawiajmy bez zobowiązań — w&nbsp;15 minut podpowiemy najlepszy kierunek i&nbsp;przygotujemy wstępny
            plan.
          </p>
        </div>
        <CtaButton size="page" className="on-darkCta on-v6CtaBtn" />
      </section>
    </article>
  );
}
