"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { TEAM_MEMBERS, type OnasGlow, type OnasRadius, type OnasTeamAnimSubId, type TeamMember } from "./data";

type TransitionState = {
  current: number;
  prev: number | null;
  dir: 1 | -1;
  seq: number;
};

function LinkedInIcon() {
  return (
    <svg width={17} height={17} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M19 3A2 2 0 0 1 21 5v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg width={17} height={17} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z" />
    </svg>
  );
}

function FloatingBioContent({ member }: { member: TeamMember }) {
  return (
    <div className="on-v7InfoCard">
      <div className="on-v7NameSlot">
        <h3 className="on-v7MemberName">{member.fullName}</h3>
      </div>
      <p className="on-v7Duty">{member.scope}</p>
      <p className="on-v7Bio">{member.formalBio}</p>
      <div className="on-v7Socials">
        <a
          href={member.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          className="on-v7SocialLink"
          aria-label={`LinkedIn — ${member.fullName}, ${member.scope}`}
          title={`LinkedIn — ${member.fullName} (${member.scope})`}
        >
          <LinkedInIcon />
        </a>
        <a
          href={member.github}
          target="_blank"
          rel="noopener noreferrer"
          className="on-v7SocialLink"
          aria-label={`GitHub — ${member.fullName}, ${member.scope}`}
          title={`GitHub — ${member.fullName} (${member.scope})`}
        >
          <GitHubIcon />
        </a>
      </div>
    </div>
  );
}

/**
 * Wariant 7 · Zespół + Rola (monochromatyczne szare portrety na wspólnej linii dolnej).
 * Po najechaniu lub kliknięciu aktywne zdjęcie rośnie w górę w pełnym kolorze,
 * a opis i linki do profili pojawiają się obok: dla pierwszych dwóch po prawej, dla dwóch ostatnich po lewej.
 * Zachowuje 3 tryby animacji tekstu (7A–7C), przełącznik zaokrągleń zdjęć oraz tło Ciemne/Jasne.
 */
export function VariantSonoraTeam({
  animSub = "a",
  radius = "rounded",
  glow = "bright",
}: {
  animSub?: OnasTeamAnimSubId;
  radius?: OnasRadius;
  glow?: OnasGlow;
}) {
  const [nav, setNav] = useState<TransitionState>({ current: 0, prev: null, dir: 1, seq: 0 });
  const hoverTimerRef = useRef<number | null>(null);
  const exitTimerRef = useRef<number | null>(null);
  const pendingIdxRef = useRef<number | null>(null);

  const clearHoverIntent = () => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    pendingIdxRef.current = null;
  };

  useEffect(
    () => () => {
      clearHoverIntent();
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
      }
    },
    []
  );

  const commitSelect = (idx: number) => {
    setNav((s) => {
      if (idx === s.current) return s;
      return {
        current: idx,
        prev: s.current,
        dir: idx > s.current ? 1 : -1,
        seq: s.seq + 1,
      };
    });

    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
    }
    exitTimerRef.current = window.setTimeout(() => {
      exitTimerRef.current = null;
      setNav((s) => (s.prev === null ? s : { ...s, prev: null }));
    }, 200);
  };

  const handleCardPointerMove = (idx: number, e: PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== "mouse") return;
    if (idx === nav.current) {
      clearHoverIntent();
      return;
    }
    if (pendingIdxRef.current === idx) return;
    clearHoverIntent();
    pendingIdxRef.current = idx;
    hoverTimerRef.current = window.setTimeout(() => {
      pendingIdxRef.current = null;
      hoverTimerRef.current = null;
      commitSelect(idx);
    }, 60);
  };

  const selectImmediate = (idx: number) => {
    clearHoverIntent();
    commitSelect(idx);
  };

  const active = TEAM_MEMBERS[nav.current] ?? TEAM_MEMBERS[0];
  const prevMember = nav.prev !== null ? TEAM_MEMBERS[nav.prev] ?? null : null;

  return (
    <article className="i4-container on-v7">
      {/* Architektoniczny nagłówek bez kolorowego tekstu, numerów i kropek */}
      <header className="on-v7Hero">
        <div className="on-v7GridBg" aria-hidden="true" />
        <svg
          className="on-v7Watermark"
          viewBox="0 0 100 99.6"
          fill="currentColor"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M9.17 86.6A46.63 46.63 0 0 1 90.83 86.6L68.31 99.6L54.83 76.25A5.58 5.58 0 0 0 45.17 76.25L31.69 99.6ZM40.83 0A46.63 46.63 0 0 1 0 70.71L0 44.72L26.96 44.72A5.58 5.58 0 0 0 31.79 36.35L18.31 13ZM100 70.71A46.63 46.63 0 0 1 59.17 0L81.69 13L68.21 36.35A5.58 5.58 0 0 0 73.04 44.72L100 44.72Z" />
        </svg>

        <div className="on-v7HeroHead" data-head>
          <h1 className="on-v7Title">O nas</h1>
        </div>
      </header>

      {/* Scena referencyjna: pionowa etykieta + 4 małe szare portrety rosnące w górę z opisem obok */}
      <section className="on-v7TeamSec" aria-labelledby="on-v7-team-title">
        <div className="on-v7Showcase">
          <div className="on-v7VertRail" aria-hidden="true">
            <span className="on-v7VertLabel">Zespół K3Flow</span>
          </div>

          <div
            className="on-v7Stage"
            data-anim={animSub}
            data-radius={radius}
            data-glow={glow}
            style={{ "--v7-dir": nav.dir } as CSSProperties}
          >
            <h2 id="on-v7-team-title" className="on-srOnly">
              Członkowie zespołu K3Flow
            </h2>

            {/* Dwuwarstwowy panel opisu obok powiększonego zdjęcia (pierwsze dwa po prawej, dwa ostatnie po lewej) */}
            <div id="on-v7-detail-panel" className="on-v7InfoOverlay" role="tabpanel" aria-live="polite">
              {prevMember && nav.prev !== null && (
                <div
                  key={`exit-${nav.seq}-${prevMember.id}`}
                  className="on-v7InfoLayer is-exit"
                  data-slot={nav.prev}
                  aria-hidden="true"
                >
                  <FloatingBioContent member={prevMember} />
                </div>
              )}

              <div
                key={`enter-${nav.seq}-${active.id}`}
                className={`on-v7InfoLayer ${nav.seq > 0 ? "is-enter" : ""}`}
                data-slot={nav.current}
              >
                <FloatingBioContent member={active} />
              </div>
            </div>

            {/* 4 portrety wyrównane do wspólnej dolnej krawędzi */}
            <div
              className="on-v7Track"
              role="tablist"
              aria-label="Członkowie zespołu K3Flow"
              onPointerLeave={clearHoverIntent}
            >
              {TEAM_MEMBERS.map((member, idx) => {
                const isActive = idx === nav.current;
                const hasCutout = Boolean(member.cutoutPhoto);
                const photoSrc = member.cutoutPhoto ?? member.photo;
                return (
                  <button
                    key={member.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-controls="on-v7-detail-panel"
                    onPointerMove={(e) => handleCardPointerMove(idx, e)}
                    onClick={() => selectImmediate(idx)}
                    onFocus={() => selectImmediate(idx)}
                    className={`on-v7Card ${isActive ? "is-active" : ""}`}
                    data-member={member.id}
                    data-cutout={hasCutout ? "true" : undefined}
                  >
                    <span className="on-v7CardAura" aria-hidden="true">
                      <span className="on-v7CardGrain" />
                    </span>
                    {/* eslint-disable-next-line @next/next/no-img-element -- portrety lokalne 2:3 */}
                    <img
                      src={photoSrc}
                      alt={member.alt}
                      width={600}
                      height={900}
                      loading="eager"
                      decoding="async"
                      className="on-v7Photo"
                    />
                    <span className="on-v7CardScrim" aria-hidden="true" />
                    {!isActive && (
                      <span className="on-v7CardCap">
                        <strong className="on-v7CardNameSm">{member.fullName}</strong>
                        <span className="on-v7CardScopeSm">{member.shortScope}</span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </article>
  );
}
