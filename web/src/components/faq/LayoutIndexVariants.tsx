"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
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
          <div>
            <p className="fq-eyebrow">FAQ</p>
            <h1 id="fq-3a-title" className="fq-h1 fq-l3Title">
              Zanim porozmawiamy<span className="fq-acc">.</span>
            </h1>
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
              <h2 className="fq-3StageQ">{current.question}</h2>
              <p className="fq-3StageA">{current.answer}</p>
            </div>

            <div className="fq-3Foot">
              <div className="fq-3NavGroup">
                <button type="button" onClick={() => step(-1)} className="fq-3GhostBtn">
                  ← Poprzednie
                </button>
                <button type="button" onClick={() => step(1)} className="fq-3SolidBtn">
                  Następne →
                </button>
              </div>
              <Link href="/kontakt" className="fq-inlineLink">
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
          <h1 id="fq-3b-title" className="fq-h1 fq-l3Title">
            Masz pytania<span className="fq-acc">?</span>
          </h1>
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
              <h2 className="fq-3bStageQ">{current.question}</h2>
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
              <Link href="/kontakt" className="fq-inlineLink">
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
            <h1 id="fq-3c-title" className="fq-h1 fq-l3Title">
              Zanim porozmawiamy<span className="fq-acc">.</span>
            </h1>
          </div>
          <Link href="/kontakt" className="fq-inlineLink">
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
            <h2 className="fq-3cStageQ">{current.question}</h2>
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

            <div className="fq-3NavGroup">
              <button type="button" onClick={() => step(-1)} className="fq-3GhostBtn">
                ← Poprzednie
              </button>
              <button type="button" onClick={() => step(1)} className="fq-3SolidBtn">
                Następne →
              </button>
            </div>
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
            <h1 id="fq-3d-title" className="fq-h1 fq-l3Title">
              Zanim porozmawiamy<span className="fq-acc">.</span>
            </h1>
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
              <h2 className="fq-3dQ">{current.question}</h2>
              <p className="fq-3dA">{current.answer}</p>
            </div>

            <div className="fq-3dFoot">
              <div className="fq-3NavGroup">
                <button type="button" onClick={() => step(-1)} className="fq-3DarkGhostBtn">
                  ← Poprzednie
                </button>
                <button type="button" onClick={() => step(1)} className="fq-3DarkLightBtn">
                  Następne →
                </button>
              </div>
              <Link href="/kontakt" className="fq-inlineLink fq-inlineLinkDark">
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
  if (sub === "b") return <IndexTypographic />;
  if (sub === "c") return <IndexHorizontalStage />;
  if (sub === "d") return <IndexDarkStage />;
  return <IndexOpenSplit />;
}
