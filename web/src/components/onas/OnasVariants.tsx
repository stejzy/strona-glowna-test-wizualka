"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ONAS_FLOW_SUBS, TEAM_MEMBERS, type OnasFlowSubId, type OnasNadolSubId, type TeamMember } from "./data";
import { FlipTilePhoto } from "./FlipTilePhoto";
import { FlowStreamPhoto, FlowStripsPhoto, FlowWavePhoto } from "./FlowPhotoVariants";
import { OnasCtaBand, OnasPrinciples, PortraitFrame } from "./OnasShared";

/* =========================================================
   1 · GOOD FELLA (Studio founderów bez pośredników + siatka 2×2)
   ========================================================= */

export function VariantGoodFella() {
  return (
    <article className="i4-container on-v1">
      <header className="on-v1Hero">
        <p className="on-monoTag">01 / O NAS</p>
        <h1 className="on-h1">
          Czterech inżynierów.
          <br />
          Jeden zespół od projektu po wdrożenie<span className="on-acc">.</span>
        </h1>
        <p className="on-lead">
          W&nbsp;K3Flow nie ma działu handlowego ani przekazywania zadań między przypadkowymi podwykonawcami.
          Od pierwszej rozmowy pracujesz bezpośrednio z&nbsp;ludźmi, którzy projektują i&nbsp;piszą Twój system.
        </p>
      </header>

      <OnasPrinciples className="on-v1Principles" />

      <section aria-labelledby="on-v1-team" className="on-v1TeamSec">
        <div className="on-secHead">
          <span className="on-monoTag">ZESPÓŁ ZAŁOŻYCIELSKI</span>
          <h2 id="on-v1-team" className="on-secHeading">
            Kto stoi za K3Flow
          </h2>
        </div>

        <div className="on-v1Grid" role="list">
          {TEAM_MEMBERS.map((member, idx) => (
            <article key={member.id} role="listitem" className="on-v1Card">
              <PortraitFrame src={member.photo} alt={member.alt} eager={idx < 2} className="on-v1Portrait" />
              <div className="on-v1Meta">
                <div className="on-memberHead">
                  <span className="on-memberNum">{member.num}</span>
                  <span className="on-memberRole">{member.role}</span>
                </div>
                <h3 className="on-memberName">{member.name}</h3>
                <p className="on-memberBio">{member.bio}</p>
                <p className="on-memberFocus">{member.focus}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <OnasCtaBand className="on-v1Cta" />
    </article>
  );
}

/* =========================================================
   Wspólny układ naprzemienny (dla V2 · Nadol i V5 · Kafelki 3D)
   ========================================================= */

function AlternatingTeamSection({
  eyebrow,
  title,
  lead,
  hint,
  renderMedia,
}: {
  eyebrow: string;
  title: ReactNode;
  lead: string;
  hint?: string;
  renderMedia: (member: TeamMember, idx: number) => ReactNode;
}) {
  return (
    <article className="i4-container on-v2">
      <header className="on-v2Hero">
        <div className="on-v2HeroTop">
          <p className="on-monoTag">{eyebrow}</p>
          {hint && <p className="on-v5Hint">{hint}</p>}
        </div>
        <h1 className="on-h1">{title}</h1>
        <p className="on-lead">{lead}</p>
      </header>

      <section aria-label="Członkowie zespołu K3Flow" className="on-v2List">
        {TEAM_MEMBERS.map((member, idx) => {
          const reversed = idx % 2 === 1;
          return (
            <div key={member.id} className={`on-v2Row ${reversed ? "is-reversed" : ""}`}>
              <div className="on-v2Media">{renderMedia(member, idx)}</div>
              <div className="on-v2Body">
                <div className="on-memberHead">
                  <span className="on-memberNum">{member.num}</span>
                  <span className="on-memberRole">{member.role}</span>
                </div>
                <h2 className="on-v2Name">{member.name}</h2>
                <p className="on-v2Bio">{member.bio}</p>
                <dl className="on-v2FocusBox">
                  <dt>Obszar</dt>
                  <dd>{member.focus}</dd>
                </dl>
              </div>
            </div>
          );
        })}
      </section>

      <OnasPrinciples className="on-v2Principles" />
      <OnasCtaBand className="on-v2Cta" />
    </article>
  );
}

const NADOL_LEAD =
  "Łączymy projektowanie stron z solidną inżynierią, żeby lokalne i średnie firmy dostawały narzędzia, które realnie oszczędzają czas i przyciągają klientów.";

function K3Watermark() {
  return (
    <svg
      className="on-v4Watermark"
      viewBox="0 0 100 99.6"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M9.17 86.6A46.63 46.63 0 0 1 90.83 86.6L68.31 99.6L54.83 76.25A5.58 5.58 0 0 0 45.17 76.25L31.69 99.6ZM40.83 0A46.63 46.63 0 0 1 0 70.71L0 44.72L26.96 44.72A5.58 5.58 0 0 0 31.79 36.35L18.31 13ZM100 70.71A46.63 46.63 0 0 1 59.17 0L81.69 13L68.21 36.35A5.58 5.58 0 0 0 73.04 44.72L100 44.72Z" />
    </svg>
  );
}

/* =========================================================
   2 · NADOL (4 podwersje: 2A bazowa + 2B szersze kadry + 2C 50/50 + 2D editorial)
   ========================================================= */

function VariantNadolWide() {
  return (
    <article className="i4-container on-v2b">
      <div className="on-v2bInner">
        <header className="on-v2Hero">
          <div className="on-v2HeroTop">
            <p className="on-monoTag">02B / SZERSZY KADR</p>
          </div>
          <h1 className="on-h1">
            Poznaj zespół K3Flow<span className="on-acc">.</span>
          </h1>
          <p className="on-lead">{NADOL_LEAD}</p>
        </header>

        <section aria-label="Członkowie zespołu K3Flow" className="on-v2List">
          {TEAM_MEMBERS.map((member, idx) => {
            const reversed = idx % 2 === 1;
            return (
              <div key={member.id} className={`on-v2bRow ${reversed ? "is-reversed" : ""}`}>
                <div className="on-v2bMedia">
                  <PortraitFrame src={member.photo} alt={member.alt} eager={idx === 0} className="on-v2bPortrait" />
                </div>
                <div className="on-v2bBody">
                  <div className="on-memberHead">
                    <span className="on-memberNum">{member.num}</span>
                    <span className="on-memberRole">{member.role}</span>
                  </div>
                  <h2 className="on-v2bName">{member.name}</h2>
                  <p className="on-v2bBio">{member.bio}</p>
                  <dl className="on-v2FocusBox on-v2bFocusBox">
                    <dt>Obszar</dt>
                    <dd>{member.focus}</dd>
                  </dl>
                </div>
              </div>
            );
          })}
        </section>

        <OnasPrinciples className="on-v2Principles" />
        <OnasCtaBand className="on-v2Cta" />
      </div>
    </article>
  );
}

function VariantNadolSplit() {
  return (
    <article className="i4-container on-v2cFrame">
      <header className="on-v2cHero">
        <div>
          <p className="on-monoTag">02C / RAMA 50/50</p>
          <h1 className="on-h1">
            Poznaj zespół K3Flow<span className="on-acc">.</span>
          </h1>
        </div>
        <div className="on-v2cHeroRight">
          <p className="on-v2cLead">{NADOL_LEAD}</p>
          <ul className="on-v2cFacts">
            <li>04 founderów</li>
            <li>Bez pośredników</li>
            <li>Projekt + kod</li>
          </ul>
        </div>
      </header>

      <section aria-label="Członkowie zespołu K3Flow" className="on-v2cList">
        {TEAM_MEMBERS.map((member, idx) => {
          const reversed = idx % 2 === 1;
          return (
            <div key={member.id} className={`on-v2cRow ${reversed ? "is-reversed" : ""}`}>
              <div className="on-v2cMediaCell">
                <PortraitFrame src={member.photo} alt={member.alt} eager={idx === 0} className="on-v2cPortrait" />
                <div className="on-v2cCaption">
                  <span>
                    {member.num} / {member.name}
                  </span>
                  <span>{member.role}</span>
                </div>
              </div>
              <div className="on-v2cBodyCell">
                <div className="on-v2cTopRow">
                  <span className="on-v2cBigNum">{member.num}</span>
                  <span className="on-memberRole">{member.role}</span>
                </div>
                <h2 className="on-v2cName">{member.name}</h2>
                <p className="on-v2cBio">{member.bio}</p>
                <div className="on-v2cDeliverables">
                  <span className="on-v2cDelivLabel">ZAKRES W PROJEKCIE</span>
                  <ul className="on-v2cDelivList">
                    {member.deliverables.map((item) => (
                      <li key={item}>
                        <span className="on-v2cArrow" aria-hidden="true">
                          →
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <dl className="on-v2FocusBox">
                  <dt>Obszar</dt>
                  <dd>{member.focus}</dd>
                </dl>
              </div>
            </div>
          );
        })}
      </section>

      <OnasPrinciples className="on-v2cPrinciples" />
      <OnasCtaBand className="on-v2cCta" />
    </article>
  );
}

function VariantNadolEditorial() {
  return (
    <article className="i4-container on-v2d">
      <div className="on-v2dInner">
        <header className="on-v2dHero">
          <K3Watermark />
          <div className="on-v2dHeroGrid">
            <div>
              <p className="on-monoTag">02D / EDITORIAL</p>
              <h1 className="on-h1">
                Poznaj zespół K3Flow<span className="on-acc">.</span>
              </h1>
            </div>
            <div className="on-v2dHeroSide">
              <p className="on-lead on-v2dLead">{NADOL_LEAD}</p>
              <nav className="on-v2dJumpNav" aria-label="Skocz do osoby">
                {TEAM_MEMBERS.map((member) => (
                  <a key={member.id} href={`#on-v2d-${member.id}`} className="on-v2dJumpLink">
                    <span className="on-v2dJumpNum">{member.num}</span>
                    <span>{member.name}</span>
                  </a>
                ))}
              </nav>
            </div>
          </div>
        </header>

        <section aria-label="Członkowie zespołu K3Flow" className="on-v2dList">
          {TEAM_MEMBERS.map((member, idx) => {
            const reversed = idx % 2 === 1;
            return (
              <div key={member.id} id={`on-v2d-${member.id}`} className={`on-v2dRow ${reversed ? "is-reversed" : ""}`}>
                <div className="on-v2dMedia">
                  <PortraitFrame src={member.photo} alt={member.alt} eager={idx === 0} className="on-v2dPortrait" />
                </div>
                <div className="on-v2dBody">
                  <span className="on-v2dGhostNum" aria-hidden="true">
                    {member.num}
                  </span>
                  <div className="on-v2dBodyContent">
                    <span className="on-v2dRule" aria-hidden="true" />
                    <div className="on-memberHead">
                      <span className="on-memberNum">{member.num}</span>
                      <span className="on-memberRole">{member.role}</span>
                    </div>
                    <h2 className="on-v2dName">{member.name}</h2>
                    <p className="on-v2dBio">{member.bio}</p>
                    <dl className="on-v2dMetaGrid">
                      <div>
                        <dt>Obszar</dt>
                        <dd>{member.focus}</dd>
                      </div>
                      <div>
                        <dt>Efekt w projekcie</dt>
                        <dd>{member.outcome}</dd>
                      </div>
                    </dl>
                  </div>
                </div>
              </div>
            );
          })}
        </section>

        <OnasPrinciples className="on-v2Principles" />
        <OnasCtaBand className="on-v2Cta" />
      </div>
    </article>
  );
}

export function VariantNadol({ sub = "a" }: { sub?: OnasNadolSubId }) {
  if (sub === "b") return <VariantNadolWide />;
  if (sub === "c") return <VariantNadolSplit />;
  if (sub === "d") return <VariantNadolEditorial />;

  return (
    <AlternatingTeamSection
      eyebrow="02A / NADOL BAZOWY"
      title={
        <>
          Poznaj zespół K3Flow<span className="on-acc">.</span>
        </>
      }
      lead={NADOL_LEAD}
      renderMedia={(member, idx) => (
        <PortraitFrame src={member.photo} alt={member.alt} eager={idx === 0} className="on-v2Portrait" />
      )}
    />
  );
}

/* =========================================================
   3 · OBYS / LOCOMOTIVE (Architektoniczny indeks 01–04 z płynną szyną)
   ========================================================= */

export function VariantObysIndex() {
  const [nav, setNav] = useState<{ idx: number; dir: 1 | -1; seq: number }>({
    idx: 0,
    dir: 1,
    seq: 0,
  });
  const listRef = useRef<HTMLDivElement | null>(null);
  const [rail, setRail] = useState<{ top: number; height: number; ready: boolean }>({
    top: 0,
    height: 0,
    ready: false,
  });

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const measure = () => {
      const btn = list.querySelectorAll<HTMLButtonElement>("[data-on-index-item]")[nav.idx];
      if (!btn) return;
      setRail({ top: btn.offsetTop, height: btn.offsetHeight, ready: true });
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(list);
    return () => ro.disconnect();
  }, [nav.idx]);

  const select = (nextIdx: number) => {
    setNav((prev) => {
      if (nextIdx === prev.idx) return prev;
      return {
        idx: nextIdx,
        dir: nextIdx > prev.idx ? 1 : -1,
        seq: prev.seq + 1,
      };
    });
  };

  const step = (delta: 1 | -1) => {
    setNav((prev) => ({
      idx: (prev.idx + delta + TEAM_MEMBERS.length) % TEAM_MEMBERS.length,
      dir: delta,
      seq: prev.seq + 1,
    }));
  };

  const current = TEAM_MEMBERS[nav.idx];

  return (
    <article className="i4-container on-v3Frame">
      <header className="on-v3Top">
        <div>
          <p className="on-monoTag">03 / INDEKS ZESPOŁU</p>
          <h1 className="on-h1">
            Ludzie za kodem <span className="on-acc">/ K3Flow.</span>
          </h1>
          <p className="on-lead">
            Jesteśmy czteroosobowym studiem technologicznym. Wybierz osobę z&nbsp;listy, żeby zobaczyć, za co odpowiada
            w&nbsp;Twoim projekcie.
          </p>
        </div>
        <p className="on-v3Counter" aria-live="polite">
          {current.num} / {String(TEAM_MEMBERS.length).padStart(2, "0")}
        </p>
      </header>

      <section aria-label="Interaktywny indeks zespołu" className="on-v3Split">
        <div
          ref={listRef}
          className="on-v3List"
          role="tablist"
          aria-label="Członkowie zespołu"
          aria-orientation="vertical"
        >
          {rail.ready && (
            <span
              className="on-v3Rail"
              style={{ transform: `translateY(${rail.top}px)`, height: `${rail.height}px` }}
              aria-hidden="true"
            />
          )}
          {TEAM_MEMBERS.map((member, i) => {
            const active = i === nav.idx;
            return (
              <button
                key={member.id}
                data-on-index-item
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls="on-v3-panel"
                onClick={() => select(i)}
                className={`on-v3Item ${active ? "is-active" : ""}`}
              >
                <span className="on-v3ItemNum">{member.num}</span>
                <span className="on-v3ItemText">
                  <strong className="on-v3ItemName">{member.name}</strong>
                  <span className="on-v3ItemRole">{member.role}</span>
                </span>
                <span className="on-v3ItemArrow" aria-hidden="true">
                  →
                </span>
              </button>
            );
          })}
        </div>

        <div id="on-v3-panel" role="tabpanel" className="on-v3Detail">
          <div key={nav.seq} className={`on-v3Preview ${nav.dir > 0 ? "is-down" : "is-up"}`}>
            <PortraitFrame src={current.photo} alt={current.alt} eager className="on-v3Portrait" />
            <div className="on-v3PreviewBody">
              <div className="on-memberHead">
                <span className="on-memberNum">{current.num}</span>
                <span className="on-memberRole">{current.role}</span>
              </div>
              <h2 className="on-v3Name">{current.name}</h2>
              <p className="on-v3Bio">{current.bio}</p>
              <p className="on-memberFocus">{current.focus}</p>
            </div>
          </div>

          <div className="on-v3Controls">
            <button type="button" onClick={() => step(-1)} className="on-navBtn">
              ← Poprzednia
            </button>
            <button type="button" onClick={() => step(1)} className="on-navBtn on-navBtnSolid">
              Następna →
            </button>
          </div>
        </div>
      </section>

      <OnasPrinciples className="on-v3Principles" />
      <OnasCtaBand className="on-v3Cta" />
    </article>
  );
}

/* =========================================================
   4 · BAKKEN / BASEMENT (Szwajcarska siatka 1 px + 4 kolumny)
   ========================================================= */

export function VariantBakkenGrid() {
  return (
    <article className="i4-container on-v4Frame">
      <header className="on-v4Hero">
        {/* Subtelny geometryczny znak K3Flow z wersji /kontakt?w=4 */}
        <K3Watermark />

        <div className="on-v4HeroGrid">
          <div>
            <p className="on-monoTag">04 / ARCHITEKTURA ZESPOŁU</p>
            <h1 className="on-h1">
              Studio oparte na kodzie i&nbsp;jasnych liczbach<span className="on-acc">.</span>
            </h1>
          </div>
          <p className="on-v4Lead">
            Budujemy strony, sklepy, systemy rezerwacji, asystentów AI i&nbsp;automatyzacje. Zero korporacyjnych
            szczebli — od pomysłu po wdrożenie pracujesz z&nbsp;czterema osobami, które dowożą efekt.
          </p>
        </div>
      </header>

      <OnasPrinciples className="on-v4Principles" />

      <section aria-labelledby="on-v4-team" className="on-v4TeamSec">
        <div className="on-v4Bar">
          <span className="on-monoTag on-v4BarTag">ZESPÓŁ K3FLOW · 04 OSOBY</span>
          <h2 id="on-v4-team" className="on-v4BarSub">
            Bezpośredni kontakt z&nbsp;każdym obszarem
          </h2>
        </div>

        <div className="on-v4Grid" role="list">
          {TEAM_MEMBERS.map((member, idx) => (
            <article key={member.id} role="listitem" className="on-v4Cell">
              <PortraitFrame src={member.photo} alt={member.alt} eager={idx < 4} className="on-v4Portrait" />
              <div className="on-v4CellBody">
                <div className="on-memberHead">
                  <span className="on-memberNum">{member.num}</span>
                  <span className="on-memberRole">{member.role}</span>
                </div>
                <h3 className="on-v4Name">{member.name}</h3>
                <p className="on-v4Bio">{member.bio}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <OnasCtaBand className="on-v4Cta" />
    </article>
  );
}

/* =========================================================
   5 · ANIMACJE FLOW NA ZDJĘCIACH (5A–5D)
   ========================================================= */

export function VariantFlipTiles({
  sub = "a",
  replayKey = 0,
}: {
  sub?: OnasFlowSubId;
  replayKey?: number;
}) {
  const meta = ONAS_FLOW_SUBS.find((item) => item.id === sub) ?? ONAS_FLOW_SUBS[0];
  const PhotoComponent =
    sub === "b"
      ? FlowWavePhoto
      : sub === "c"
        ? FlowStripsPhoto
        : sub === "d"
          ? FlowStreamPhoto
          : FlipTilePhoto;

  return (
    <AlternatingTeamSection
      eyebrow={meta.eyebrow}
      hint="Scrolluj w dół i w górę lub najedź kursorem na zdjęcie"
      title={
        <>
          Poznaj zespół K3Flow<span className="on-acc">.</span>
        </>
      }
      lead="Łączymy projektowanie stron z solidną inżynierią, żeby lokalne i średnie firmy dostawały narzędzia, które realnie oszczędzają czas i przyciągają klientów."
      renderMedia={(member, idx) => (
        <PhotoComponent
          src={member.photo}
          alt={member.alt}
          name={member.name}
          origin={idx % 2 === 0 ? "top-right" : "top-left"}
          index={idx}
          eager={idx === 0}
          replayKey={replayKey}
        />
      )}
    />
  );
}
