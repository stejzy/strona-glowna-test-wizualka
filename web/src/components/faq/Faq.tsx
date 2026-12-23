"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowNav } from "@/components/iteracja4/ArrowNav";
import { CtaArrow } from "@/components/iteracja4/CtaButton";
import { MONO_VAR } from "@/components/iteracja4/fonts";
import { scrollQuietly } from "@/components/iteracja4/useHeaderScroll";
import { FAQ_ITEMS } from "./data";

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

const SPLIT_QUERY = "(min-width: 960.02px)"; // odwrotność @media (max-width: 960px) z faq.css

function subscribeSplit(onChange: () => void) {
  const mq = window.matchMedia(SPLIT_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

/** Czy widać scenę obok listy. Na serwerze i przy hydracji zawsze „tak”, dopiero potem prawdziwa szerokość. */
function useSplit() {
  return useSyncExternalStore(
    subscribeSplit,
    () => window.matchMedia(SPLIT_QUERY).matches,
    () => true,
  );
}

/**
 * Trzyma kliknięte pytanie w tym samym miejscu ekranu, gdy odpowiedź nad nim się zwija: w każdej klatce animacji
 * przewija stronę o tyle, o ile pytanie się przesunęło. Własne przewijanie użytkownika od razu to przerywa.
 */
function useHoldInPlace(listRef: React.RefObject<HTMLDivElement | null>, open: number | null) {
  const held = useRef<{ el: HTMLElement; top: number } | null>(null);

  useLayoutEffect(() => {
    const list = listRef.current;
    const target = held.current;
    held.current = null;
    if (!list || !target) return;

    const root = document.documentElement;
    const anchor = root.style.overflowAnchor;
    root.style.overflowAnchor = "none"; // bez równoległej korekty przeglądarki
    let frame = 0;

    const stop = () => {
      cancelAnimationFrame(frame);
      root.style.overflowAnchor = anchor;
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchmove", stop);
      window.removeEventListener("keydown", stop);
    };
    const tick = () => {
      const moved = target.el.getBoundingClientRect().top - target.top;
      if (Math.abs(moved) >= 0.5) scrollQuietly(moved);
      if (list.getAnimations({ subtree: true }).length > 0) frame = requestAnimationFrame(tick);
      else stop();
    };

    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchmove", stop, { passive: true });
    window.addEventListener("keydown", stop);
    tick();
    return stop;
  }, [listRef, open]);

  return (el: HTMLElement) => {
    held.current = { el, top: el.getBoundingClientRect().top };
  };
}

/**
 * Sekcja FAQ (iteracja 4) – ta sama na „/” i w podglądzie /faq.
 * Szeroki ekran: z lewej lista pytań z niebieską szyną, z prawej scena z odpowiedzią. Do 960 px scena znika, a odpowiedź
 * rozwija się pod klikniętym pytaniem (drugie kliknięcie zwija). Przełączenie robi CSS – w kodzie są i scena,
 * i odpowiedzi pod pytaniami (fq-3eDrop).
 * `idx` – pytanie w scenie na szerokim ekranie, `open` – rozwinięte na wąskim (na starcie żadne). Na szerokim `open`
 * idzie za `idx`, więc po zwężeniu okna (obrót tabletu) czytana odpowiedź zostaje otwarta.
 * Klawiatura: Tab i Enter jak w zwykłych przyciskach, a do tego ↑ ↓ Home End między pytaniami.
 */
export function FaqSection() {
  const { idx, dir, seq, current, select, step } = useQuestionNav();
  const [open, setOpen] = useState<number | null>(null);
  const split = useSplit();
  const listRef = useRef<HTMLDivElement | null>(null);
  const rail = useSlidingRail(listRef, idx);
  const hold = useHoldInPlace(listRef, open);

  const pick = (i: number, button: HTMLElement) => {
    select(i);
    if (split) {
      setOpen(i);
      return;
    }
    hold(button);
    setOpen(open === i ? null : i);
  };

  const stepStage = (delta: Dir) => {
    step(delta);
    setOpen((idx + delta + FAQ_ITEMS.length) % FAQ_ITEMS.length);
  };

  /** ↑ ↓ Home End: na szerokim ekranie od razu pokazuje odpowiedź w scenie, na wąskim przenosi tylko fokus. */
  const onItemKey = (e: React.KeyboardEvent, i: number) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const last = FAQ_ITEMS.length - 1;
    let next: number;
    if (e.key === "ArrowDown") next = i === last ? 0 : i + 1;
    else if (e.key === "ArrowUp") next = i === 0 ? last : i - 1;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = last;
    else return;
    e.preventDefault();
    const button = listRef.current?.querySelectorAll<HTMLButtonElement>("[data-fq-item]")[next];
    if (!button) return;
    // Strona rusza się tylko wtedy, gdy pytanie jest poza ekranem – i tylko tyle, żeby było je widać.
    button.focus({ preventScroll: true });
    button.scrollIntoView({ block: "nearest", behavior: "instant" });
    if (split) {
      select(next);
      setOpen(next);
    }
  };

  return (
    <div id="faq" className={`fq-stage ${MONO_VAR}`}>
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
            <div ref={listRef} className="fq-3aList" role="group" aria-label="Lista pytań">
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
                // Szeroki ekran: przycisk wybiera, co pokazuje scena. Wąski: rozwija odpowiedź pod sobą.
                const aria = split
                  ? { "aria-current": active ? ("true" as const) : undefined, "aria-controls": "fq-3e-panel" }
                  : { "aria-expanded": expanded, "aria-controls": `fq-3e-a-${item.id}` };
                return (
                  <div key={item.id} className={`fq-3eRow ${expanded ? "is-open" : ""}`}>
                    <button
                      data-fq-item
                      type="button"
                      {...aria}
                      onClick={(e) => pick(i, e.currentTarget)}
                      onKeyDown={(e) => onItemKey(e, i)}
                      className={`fq-3aItem ${active ? "is-active" : ""}`}
                    >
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

            <div id="fq-3e-panel" className="fq-3aStage fq-3eStage" aria-live="polite">
              {/* Niewidoczne kopie wszystkich pytań z odpowiedziami leżą w tej samej komórce siatki co bieżąca, więc
                  miejsce jest zawsze na najdłuższą, a strzałki pod spodem nie skaczą. */}
              <div className="fq-3eAnswer">
                {FAQ_ITEMS.map((item) => (
                  <div key={item.id} className="fq-3eGhost" aria-hidden="true">
                    <p className="fq-3StageQ">{item.question}</p>
                    <p className="fq-3StageA">{item.answer}</p>
                  </div>
                ))}
                <div key={seq} className={`fq-3aContent ${dir > 0 ? "is-down" : "is-up"}`}>
                  <h3 className="fq-3StageQ">{current.question}</h3>
                  <p className="fq-3StageA">{current.answer}</p>
                </div>
              </div>

              <div className="fq-3Foot">
                <ArrowNav onPrev={() => stepStage(-1)} onNext={() => stepStage(1)} label="pytanie" />
                <Link href="/#kontakt" className="fq-3eLink fq-3eStageAsk i4-arrowLink">
                  Zadaj własne pytanie
                  <CtaArrow size={16} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
