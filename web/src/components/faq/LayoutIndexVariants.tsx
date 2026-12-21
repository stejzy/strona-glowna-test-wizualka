"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowNav } from "@/components/iteracja4/ArrowNav";
import { CtaArrow } from "@/components/iteracja4/CtaButton";
import { FAQ_ITEMS, type FaqIndexSubId } from "./data";

type Dir = 1 | -1;

/**
 * Wspólny hook nawigacji między pytaniami z zapamiętywaniem kierunku (1 = w przód/w dół, -1 = wstecz/w górę),
 * dzięki czemu animacje przejść zawsze jadą w stronę ruchu użytkownika.
 */
function useQuestionNav() {
  const [state, setState] = useState<{ idx: number; dir: Dir; seq: number }>({
    idx: 0,
    dir: 1,
    seq: 0,
  });

  const select = (nextIdx: number) => {
    setState((prev) => {
      if (nextIdx === prev.idx) return prev;
      return {
        idx: nextIdx,
        dir: nextIdx > prev.idx ? 1 : -1,
        seq: prev.seq + 1,
      };
    });
  };

  const step = (delta: Dir) => {
    setState((prev) => ({
      idx: (prev.idx + delta + FAQ_ITEMS.length) % FAQ_ITEMS.length,
      dir: delta,
      seq: prev.seq + 1,
    }));
  };

  return {
    idx: state.idx,
    dir: state.dir,
    seq: state.seq,
    current: FAQ_ITEMS[state.idx],
    select,
    step,
  };
}

/**
 * Płynnie przesuwany pionowy wskaźnik aktywnego wiersza w liście (śledzi pozycję klikniętego przycisku).
 */
function useSlidingRail(listRef: React.RefObject<HTMLDivElement | null>, activeIdx: number) {
  const [rail, setRail] = useState<{ top: number; height: number; ready: boolean }>({
    top: 0,
    height: 0,
    ready: false,
  });

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const measure = () => {
      const btn = list.querySelectorAll<HTMLButtonElement>("[data-fq-item]")[activeIdx];
      if (!btn) return;
      setRail({ top: btn.offsetTop, height: btn.offsetHeight, ready: true });
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(list);
    return () => ro.disconnect();
  }, [listRef, activeIdx]);

  return rail;
}

/* =========================================================
   3E · OTWARTY SPLIT + AKORDEON (2026-12-20)
   Szeroki ekran – dokładnie jak 3A (lista z szyną, obok scena z odpowiedzią). Do 960 px, gdzie 3A stawia scenę pod
   całą listą, scena znika, a odpowiedź rozwija się pod klikniętym pytaniem (drugie kliknięcie zwija). Przełączenie
   robi CSS – w kodzie są i scena, i odpowiedzi pod pytaniami (fq-3eDrop). `open` – które pytanie jest rozwinięte
   na wąskim ekranie (na starcie żadne), `idx` – które pokazuje scena na szerokim.
   ========================================================= */

function IndexOpenSplitAccordion() {
  const { idx, dir, seq, current, select, step } = useQuestionNav();
  const [open, setOpen] = useState<number | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const rail = useSlidingRail(listRef, idx);

  const pick = (i: number) => {
    select(i);
    setOpen((prev) => (prev === i ? null : i));
  };

  return (
    <section aria-labelledby="fq-3e-title" className="fq-sec fq-3a fq-3e">
      <div className="i4-container">
        <div className="fq-3Top">
          <div className="fq-3Head" data-head>
            <h2 id="fq-3e-title" className="fq-h1 fq-l3Title">
              Zanim porozmawiamy<span className="fq-acc">.</span>
            </h2>
            <p className="fq-eyebrow">FAQ</p>
          </div>
          <p className="fq-l3Counter" aria-live="polite">
            {current.num} / {String(FAQ_ITEMS.length).padStart(2, "0")}
          </p>
        </div>

        <div className="fq-3aGrid">
          <div ref={listRef} className="fq-3aList" aria-label="Lista pytań">
            {rail.ready && (
              <span
                className="fq-3aRail"
                style={{ transform: `translateY(${rail.top}px)`, height: `${rail.height}px` }}
                aria-hidden="true"
              />
            )}
            {FAQ_ITEMS.map((item, i) => {
              const active = i === idx;
              const expanded = i === open;
              return (
                <div key={item.id} className={`fq-3eRow ${expanded ? "is-open" : ""}`}>
                  <button
                    data-fq-item
                    type="button"
                    aria-expanded={expanded}
                    aria-controls={`fq-3e-a-${item.id}`}
                    onClick={() => pick(i)}
                    className={`fq-3aItem ${active ? "is-active" : ""}`}
                  >
                    <span className="fq-3aNum">{item.num}</span>
                    <span className="fq-3aQ">{item.question}</span>
                    <span className="fq-3eIcon" aria-hidden="true" />
                  </button>
                  {/* zwinięta odpowiedź jest „inert” – czytnik ekranu i Tab jej nie widzą (na szerokim ekranie i tak schowana) */}
                  <div id={`fq-3e-a-${item.id}`} className="fq-3eDrop" inert={!expanded}>
                    <div className="fq-3eDropIn">
                      <p className="fq-3eA">{item.answer}</p>
                    </div>
                  </div>
                </div>
              );
            })}
            {/* „Zadaj własne pytanie” – link ze strzałką jak w innych sekcjach (.i4-arrowLink: bez podkreślenia,
                na hover niebieski, strzałka przechyla się w ↗), z prawej; w liście tylko na wąskim ekranie,
                na szerokim stoi w scenie obok strzałek „poprzednie / następne” (ArrowNav, od 2026-12-21 zamiast pigułek z napisem). */}
            <Link href="/#kontakt" className="fq-3eLink fq-3eAsk i4-arrowLink">
              Zadaj własne pytanie
              <CtaArrow size={16} />
            </Link>
          </div>

          <div className="fq-3aStage fq-3eStage" aria-live="polite">
            <div key={seq} className={`fq-3aContent ${dir > 0 ? "is-down" : "is-up"}`}>
              <h3 className="fq-3StageQ">{current.question}</h3>
              <p className="fq-3StageA">{current.answer}</p>
            </div>

            <div className="fq-3Foot">
              <ArrowNav onPrev={() => step(-1)} onNext={() => step(1)} label="pytanie" position={{ index: idx, total: FAQ_ITEMS.length }} />
              <Link href="/#kontakt" className="fq-3eLink fq-3eStageAsk i4-arrowLink">
                Zadaj własne pytanie
                <CtaArrow size={16} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   3A · OTWARTY SPLIT (bez kwadratu, płynna szyna, kierunkowy wjazd)
   ========================================================= */

function IndexOpenSplit() {
  const { idx, dir, seq, current, select, step } = useQuestionNav();
  const listRef = useRef<HTMLDivElement | null>(null);
  const rail = useSlidingRail(listRef, idx);

  return (
    <section aria-labelledby="fq-3a-title" className="fq-sec fq-3a">
      <div className="i4-container">
        <div className="fq-3Top">
          {/* data-head – wspólne wejście nagłówków („Odsłonięcie”): tytuł jest pierwszy w kodzie (wysuwa się spod
              krawędzi), „FAQ” nad nim stoi wyżej dzięki order w CSS i pojawia się miękko. */}
          <div className="fq-3Head" data-head>
            <h2 id="fq-3a-title" className="fq-h1 fq-l3Title">
              Zanim porozmawiamy<span className="fq-acc">.</span>
            </h2>
            <p className="fq-eyebrow">FAQ</p>
          </div>
          <p className="fq-l3Counter" aria-live="polite">
            {current.num} / {String(FAQ_ITEMS.length).padStart(2, "0")}
          </p>
        </div>

        <div className="fq-3aGrid">
          <div
            ref={listRef}
            className="fq-3aList"
            role="tablist"
            aria-label="Lista pytań"
            aria-orientation="vertical"
          >
            {rail.ready && (
              <span
                className="fq-3aRail"
                style={{ transform: `translateY(${rail.top}px)`, height: `${rail.height}px` }}
                aria-hidden="true"
              />
            )}
            {FAQ_ITEMS.map((item, i) => {
              const active = i === idx;
              return (
                <button
                  key={item.id}
                  data-fq-item
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls="fq-3a-panel"
                  onClick={() => select(i)}
                  className={`fq-3aItem ${active ? "is-active" : ""}`}
                >
                  <span className="fq-3aNum">{item.num}</span>
                  <span className="fq-3aQ">{item.question}</span>
                </button>
              );
            })}
          </div>

          <div id="fq-3a-panel" role="tabpanel" className="fq-3aStage">
            <div key={seq} className={`fq-3aContent ${dir > 0 ? "is-down" : "is-up"}`}>
              <h3 className="fq-3StageQ">{current.question}</h3>
              <p className="fq-3StageA">{current.answer}</p>
            </div>

            <div className="fq-3Foot">
              <ArrowNav onPrev={() => step(-1)} onNext={() => step(1)} label="pytanie" position={{ index: idx, total: FAQ_ITEMS.length }} />
              <Link href="/#kontakt" className="fq-inlineLink">
                Zadaj własne pytanie →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   3B · CZYSTA TYPOGRAFIA (bez linii tabelki, bez ramki, odsłanianie kurtyną)
   ========================================================= */

function IndexTypographic() {
  const { idx, seq, current, select, step } = useQuestionNav();

  return (
    <section aria-labelledby="fq-3b-title" className="fq-sec fq-3b">
      <div className="i4-container">
        <div className="fq-3bHeader">
          <p className="fq-eyebrow">FAQ</p>
          <h2 id="fq-3b-title" className="fq-h1 fq-l3Title">
            Masz pytania<span className="fq-acc">?</span>
          </h2>
        </div>

        <div className="fq-3bGrid">
          <div className="fq-3bList" role="tablist" aria-label="Lista pytań" aria-orientation="vertical">
            {FAQ_ITEMS.map((item, i) => {
              const active = i === idx;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls="fq-3b-panel"
                  onClick={() => select(i)}
                  className={`fq-3bItem ${active ? "is-active" : ""}`}
                >
                  <span className="fq-3bDot" aria-hidden="true" />
                  <span className="fq-3bQ">{item.question}</span>
                </button>
              );
            })}
          </div>

          <div id="fq-3b-panel" role="tabpanel" className="fq-3bStage">
            <div key={seq} className="fq-3bCurtain">
              <h3 className="fq-3bStageQ">{current.question}</h3>
              <p className="fq-3bStageA">{current.answer}</p>
            </div>

            <div className="fq-3bFoot">
              <div className="fq-3NavGroup">
                <button type="button" onClick={() => step(-1)} className="fq-3LinkNav">
                  ← Poprzednie
                </button>
                <span className="fq-3LinkSep" aria-hidden="true">
                  /
                </span>
                <button type="button" onClick={() => step(1)} className="fq-3LinkNav fq-3LinkNavStrong">
                  Następne →
                </button>
              </div>
              <Link href="/#kontakt" className="fq-inlineLink">
                Nie ma Twojego pytania? Napisz →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   3C · POZIOMA SCENA (indeks pytań nad treścią + szeroka odpowiedź + poziomy glide)
   ========================================================= */

function IndexHorizontalStage() {
  const { idx, dir, seq, current, select, step } = useQuestionNav();

  return (
    <section aria-labelledby="fq-3c-title" className="fq-sec fq-3c">
      <div className="i4-container">
        <div className="fq-3Top">
          <div>
            <p className="fq-eyebrow">FAQ</p>
            <h2 id="fq-3c-title" className="fq-h1 fq-l3Title">
              Zanim porozmawiamy<span className="fq-acc">.</span>
            </h2>
          </div>
          <Link href="/#kontakt" className="fq-inlineLink">
            Zadaj własne pytanie →
          </Link>
        </div>

        <div className="fq-3cTabs" role="tablist" aria-label="Wybierz pytanie">
          {FAQ_ITEMS.map((item, i) => {
            const active = i === idx;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls="fq-3c-panel"
                onClick={() => select(i)}
                className={`fq-3cTab ${active ? "is-active" : ""}`}
              >
                <span className="fq-3cTabNum">{item.num}</span>
                <span className="fq-3cTabText">{item.question}</span>
              </button>
            );
          })}
        </div>

        <div id="fq-3c-panel" role="tabpanel" className="fq-3cStage">
          <div key={seq} className={`fq-3cGlide ${dir > 0 ? "is-next" : "is-prev"}`}>
            <h3 className="fq-3cStageQ">{current.question}</h3>
            <p className="fq-3cStageA">{current.answer}</p>
          </div>

          <div className="fq-3cControls">
            <div className="fq-3cBars" role="group" aria-label="Postęp pytań">
              {FAQ_ITEMS.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`Pytanie ${item.num}: ${item.question}`}
                  aria-current={i === idx ? "true" : undefined}
                  onClick={() => select(i)}
                  className={`fq-3cBar ${i === idx ? "is-active" : ""}`}
                />
              ))}
            </div>

            <ArrowNav onPrev={() => step(-1)} onNext={() => step(1)} label="pytanie" position={{ index: idx, total: FAQ_ITEMS.length }} />
          </div>
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   3D · CIEMNY PANEL (jasna lista + bezramkowy panel #0b0f19 + focus snap)
   ========================================================= */

function IndexDarkStage() {
  const { idx, dir, seq, current, select, step } = useQuestionNav();
  const listRef = useRef<HTMLDivElement | null>(null);
  const rail = useSlidingRail(listRef, idx);
  const progressPct = ((idx + 1) / FAQ_ITEMS.length) * 100;

  return (
    <section aria-labelledby="fq-3d-title" className="fq-sec fq-3d">
      <div className="i4-container">
        <div className="fq-3Top">
          <div>
            <p className="fq-eyebrow">FAQ</p>
            <h2 id="fq-3d-title" className="fq-h1 fq-l3Title">
              Zanim porozmawiamy<span className="fq-acc">.</span>
            </h2>
          </div>
          <p className="fq-l3Counter" aria-live="polite">
            {current.num} / {String(FAQ_ITEMS.length).padStart(2, "0")}
          </p>
        </div>

        <div className="fq-3dGrid">
          <div
            ref={listRef}
            className="fq-3aList"
            role="tablist"
            aria-label="Lista pytań"
            aria-orientation="vertical"
          >
            {rail.ready && (
              <span
                className="fq-3aRail"
                style={{ transform: `translateY(${rail.top}px)`, height: `${rail.height}px` }}
                aria-hidden="true"
              />
            )}
            {FAQ_ITEMS.map((item, i) => {
              const active = i === idx;
              return (
                <button
                  key={item.id}
                  data-fq-item
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls="fq-3d-panel"
                  onClick={() => select(i)}
                  className={`fq-3aItem ${active ? "is-active" : ""}`}
                >
                  <span className="fq-3aNum">{item.num}</span>
                  <span className="fq-3aQ">{item.question}</span>
                </button>
              );
            })}
          </div>

          <div id="fq-3d-panel" role="tabpanel" className="fq-3dPanel">
            <div className="fq-3dProgressTrack" aria-hidden="true">
              <span className="fq-3dProgressFill" style={{ width: `${progressPct}%` }} />
            </div>

            <div key={seq} className={`fq-3dSnap ${dir > 0 ? "is-down" : "is-up"}`}>
              <h3 className="fq-3dQ">{current.question}</h3>
              <p className="fq-3dA">{current.answer}</p>
            </div>

            <div className="fq-3dFoot">
              <ArrowNav onPrev={() => step(-1)} onNext={() => step(1)} label="pytanie" position={{ index: idx, total: FAQ_ITEMS.length }} tone="inverse" />
              <Link href="/#kontakt" className="fq-inlineLink fq-inlineLinkDark">
                Zadaj własne pytanie →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Zbiorczy komponent Wersji 3 (Indeks) przełączający między 3A, 3B, 3C i 3D. */
export function LayoutIndexVariants({ sub = "a" }: { sub?: FaqIndexSubId }) {
  if (sub === "e") return <IndexOpenSplitAccordion />;
  if (sub === "b") return <IndexTypographic />;
  if (sub === "c") return <IndexHorizontalStage />;
  if (sub === "d") return <IndexDarkStage />;
  return <IndexOpenSplit />;
}
