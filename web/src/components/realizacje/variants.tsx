"use client";

import { useContext, useEffect, useRef, useState, type CSSProperties } from "react";
import { Devices, ShotTag, SwitchDevices, tone } from "./Devices";
import { ArrowNav } from "@/components/iteracja4/ArrowNav";
import { CtaArrow, CtaButton } from "@/components/iteracja4/CtaButton";
import { EXTRA_PROJECTS, PROJECTS, SECTION, projectHref, type Project } from "./data";
import { Chip, Head, More, MoreLabel, PreviewContext, Result, SwitchLookContext, useFollow } from "./parts";

/* ---------------------------------------------------------------------------------------------------------------
 * 1 · Stos kart (inspiracja: Brand Appart). Każda realizacja to duża karta w swoim kolorze; karty przyklejają się
 * jedna nad drugą jak teczki – z poprzedniej zostaje u góry pasek z nazwą. Bez skryptu (position: sticky).
 * ------------------------------------------------------------------------------------------------------------- */
export function Stack() {
  return (
    <div className="rz-in i4-container">
      <Head />
      <ol className="rz-stack" style={{ "--n": PROJECTS.length } as CSSProperties}>
        {PROJECTS.map((p, i) => (
          <li key={p.id} id={`realizacje-${p.id}`} className="rz-stackCard" style={{ ...tone(p), "--i": i } as CSSProperties}>
            <div className="rz-stackTab">
              <span>{p.client}</span>
              <span>{p.service}</span>
            </div>
            <div className="rz-stackBody">
              <div className="rz-stackCopy">
                <h3 className="rz-name">{p.client}</h3>
                <p className="rz-text">{p.lead}</p>
                <Result project={p} />
                <More project={p} />
              </div>
              <Devices project={p} />
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ---------------------------------------------------------------------------------------------------------------
 * 2 · Scena (inspiracja: makiety laptop + telefon). Jedna duża scena z makietą wybranej realizacji, z lewej lista
 * realizacji (kliknięcie zmienia scenę – od 2026-12-20 już nie najechanie; urządzenia stoją, ekrany przełączają się jak aplikacje:
 * Cmd+Tab na laptopie, przełącznik kart na telefonie), pod sceną nazwa, opis i przycisk. Nad sceną kursor zamienia
 * się w przycisk skośny „Zobacz realizację”. Krótka lista jest przyklejona: przy przewijaniu zjeżdża w dół razem
 * z ekranem, aż jej dół zrówna się z dołem sceny.
 *
 * `fill` (wariant 6) – lista wypełnia całą wysokość sceny: mieści tyle pozycji, ile wejdzie obok obrazka przy tej
 * szerokości okna; gdy realizacji jest więcej, ostatnie miejsce zajmuje link „Wszystkie”. Scena z opisem
 * wypełnia wysokość aż do końca listy (2026-12-22), więc pod opisem nie zostaje pusty pasek. Notatka z pomiarem tylko w podglądzie
 * /realizacje.
 * ------------------------------------------------------------------------------------------------------------- */
export function Stage({
  projects = PROJECTS,
  fill = false,
  dim = false,
}: {
  projects?: Project[];
  fill?: boolean;
  /** Wariant 7: po najechaniu scena lekko ciemnieje i na środku pojawia się przycisk (bez kursora za myszką);
      telefon przechylony na zewnątrz, żeby odsłonić więcej ekranu laptopa. */
  dim?: boolean;
}) {
  const [active, setActive] = useState(0);
  /* Przełączanie jak między aplikacjami (SwitchDevices): okno laptopa zmienia się dopiero, gdy przełączanie się
     skończy – 650 ms po ostatnim wyborze, więc szybkie przejechanie po liście trzyma pasek Cmd+Tab otwarty. */
  const [win, setWin] = useState(0);
  const [switching, setSwitching] = useState(false);
  const switchTimer = useRef<number | undefined>(undefined);
  const [fit, setFit] = useState(projects.length);
  const [stageH, setStageH] = useState<number>();
  const stage = useRef<HTMLAnchorElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const label = useContext(MoreLabel);
  const look = useContext(SwitchLookContext);
  const preview = useContext(PreviewContext);
  useFollow(stage, 0.28);

  /* Ile pozycji mieści się obok sceny: naturalna wysokość sceny (szerokość × 7,8/16, jak aspect-ratio .rz-stage) /
     wysokość jednej pozycji (z odstępem 2 px). Liczymy z szerokości, więc skrócenie sceny na niższych ekranach
     nie zabiera pozycji. Samą wysokość sceny układa CSS (.rz-stageWrap[data-fill]): wypełnia miejsce nad opisem do
     końca listy, a naturalna wysokość (--rz-stage-h) to górna granica. Obserwujemy też listę (zmiana liczby pozycji, skalowanie tekstu). Do 900 px sceny nie ma
     (StageSwipe). */
  useEffect(() => {
    if (!fill) return;
    const el = stage.current;
    if (!el) return;
    const narrow = window.matchMedia("(max-width: 900px)");
    const measure = () => {
      const btn = list.current?.querySelector(".rz-stageBtn");
      if (narrow.matches || !btn) return;
      const natural = (el.offsetWidth * 7.8) / 16;
      setFit(Math.max(2, Math.floor((natural + 2) / (btn.getBoundingClientRect().height + 2))));
      setStageH(Math.round(natural));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    if (list.current) ro.observe(list.current);
    return () => ro.disconnect();
  }, [fill, projects.length]);

  useEffect(() => () => window.clearTimeout(switchTimer.current), []);

  const select = (i: number) => {
    setActive(i);
    window.clearTimeout(switchTimer.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setWin(i);
      setSwitching(false);
      return;
    }
    setSwitching(true);
    switchTimer.current = window.setTimeout(() => {
      setWin(i);
      setSwitching(false);
    }, 650);
  };

  const overflow = projects.length > fit;
  const shown = overflow ? projects.slice(0, fit - 1) : projects;
  const current = Math.min(active, shown.length - 1);
  const p = shown[current];

  return (
    <div className="rz-in i4-container">
      <Head />
      <StageSwipe projects={projects} />
      <div className="rz-stageWrap" data-fill={fill || undefined} data-dim={dim || undefined}>
        <div className="rz-stageSide">
          <ul ref={list} className="rz-stageList" aria-label="Realizacje">
            {shown.map((q, i) => (
              <li key={q.id}>
                <button
                  type="button"
                  className="rz-stageBtn"
                  aria-pressed={i === current}
                  onClick={() => i !== current && select(i)}
                >
                  <i aria-hidden="true">{String(i + 1).padStart(2, "0")}</i>
                  {q.client}
                  {/* Strzałka wybranej pozycji – widoczna tylko w wyglądzie „Strzałka” (data-active="5"). */}
                  <span className="rz-stageBtnGo" aria-hidden="true">
                    <CtaArrow size={16} />
                  </span>
                </button>
              </li>
            ))}
            {overflow && (
              <li>
                <a href="#realizacje" className="rz-stageAll i4-arrowLink">
                  {SECTION.all}
                  <CtaArrow size={16} />
                </a>
              </li>
            )}
          </ul>
        </div>
        <a
          ref={stage}
          href={projectHref(p)}
          className="rz-stage"
          aria-label={`${label}: ${p.client}`}
          style={fill && stageH ? ({ "--rz-stage-h": `${stageH}px` } as CSSProperties) : undefined}
        >
          <div className="rz-stageSlide" data-on>
            <SwitchDevices
              projects={shown}
              active={current}
              win={Math.min(win, shown.length - 1)}
              switching={switching}
              look={look}
            />
          </div>
          <ShotTag className="rz-stageTag" />
          {dim ? (
            /* Przyciemnienie całej sceny i przycisk na środku – tylko wygląd (aria-hidden), klika się cała scena. */
            <span className="rz-dim" aria-hidden="true">
              <span className="rz-dimBtn i4-cta i4-ctaSkew" data-hover="dim" data-size="page">
                <span className="i4-skewMain">
                  <span className="i4-ctaLabel">{label}</span>
                </span>
                <span className="i4-skewTile">
                  <CtaArrow />
                </span>
              </span>
            </span>
          ) : (
            /* Kursor nad sceną: przycisk skośny z systemu (rozmiar nagłówka) – tak wygląda przycisk pod sceną po
               najechaniu. Tylko wygląd (aria-hidden), klika się cała scena. */
            <span className="rz-cursor i4-cta i4-ctaSkew" data-hover="dim" data-size="header" aria-hidden="true">
              <span className="i4-skewMain">
                <span className="i4-ctaLabel">{label}</span>
              </span>
              <span className="i4-skewTile">
                <CtaArrow />
              </span>
            </span>
          )}
        </a>
        {fill && preview && (
          <p className="rz-fitNote">
            Wizualizacja: obok sceny mieści się <strong>{fit}</strong> pozycji przy tej wielkości okna
            {overflow ? ` – ${fit - 1} realizacji i link do wszystkich (${projects.length}).` : "."}
          </p>
        )}
        <div className="rz-stageCopy" key={p.id}>
          <Chip project={p} />
          <h3 className="rz-name">{p.client}</h3>
          <p className="rz-text">{p.lead}</p>
          <CtaButton href={projectHref(p)} label={label} size="page" tone="light" className="rz-stageGo" />
        </div>
      </div>
    </div>
  );
}

/** Ile realizacji pokazują karty na telefonie (reszta – docelowo na podstronie ze wszystkimi). */
const SWIPE_MAX = 5;

/**
 * Scena na telefonie i małym tablecie (do 900 px, 2026-12-22): karty z makietami przesuwane palcem – z następnej widać
 * brzeg, pod nimi licznik „1 / 5” i strzałki. Opis pod kartami nie jedzie z nimi, tylko szybko się przenika (200 ms).
 * Opisy leżą jeden na drugim, więc miejsce ma zawsze wysokość najdłuższego i przycisk nie skacze.
 */
function StageSwipe({ projects }: { projects: Project[] }) {
  const items = projects.slice(0, SWIPE_MAX);
  const [index, setIndex] = useState(0);
  const track = useRef<HTMLUListElement>(null);
  const frame = useRef(0);
  /** Karta, do której właśnie jedzie pas po strzałce – do tego czasu przewijanie nie zmienia wyboru. */
  const goal = useRef<number | null>(null);
  const label = useContext(MoreLabel);
  const p = items[index];

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  /** Palec, kółko albo koniec przewijania: od teraz wybór znów wynika z położenia pasa. */
  const release = () => {
    goal.current = null;
  };

  /** Aktywna karta: najbliżej początku pasa; na samym końcu – ostatnia. */
  const onScroll = () => {
    if (goal.current !== null) return;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const el = track.current;
      if (!el || !el.clientWidth) return;
      if (el.scrollLeft >= el.scrollWidth - el.clientWidth - 2) return setIndex(items.length - 1);
      const cards = Array.from(el.children) as HTMLElement[];
      const dist = (c: HTMLElement) => Math.abs(c.offsetLeft - cards[0].offsetLeft - el.scrollLeft);
      setIndex(cards.reduce((best, c, i) => (dist(c) < dist(cards[best]) ? i : best), 0));
    });
  };

  const go = (i: number) => {
    const el = track.current;
    const cards = el ? (Array.from(el.children) as HTMLElement[]) : [];
    if (!el || !cards[i]) return;
    // Wybór zmienia się od razu, więc szybkie stukanie w strzałkę liczy się za każdym razem.
    goal.current = i;
    setIndex(i);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: cards[i].offsetLeft - cards[0].offsetLeft, behavior: still ? "auto" : "smooth" });
  };

  return (
    <div className="rz-swipe">
      <ul ref={track} className="rz-swipeTrack" aria-label="Realizacje" onScroll={onScroll} onScrollEnd={release} onPointerDown={release} onWheel={release}>
        {items.map((q) => (
          <li key={q.id} className="rz-swipeCard" aria-label={q.client}>
            <div className="rz-stageSlide">
              <Devices project={q} label={false} />
            </div>
            <ShotTag className="rz-stageTag" />
          </li>
        ))}
      </ul>
      <div className="rz-swipeNav">
        <p className="rz-swipeCount" aria-live="polite">
          <span className="sr-only">{`Realizacja ${index + 1} z ${items.length}: ${p.client}`}</span>
          <span aria-hidden="true">
            <strong>{index + 1}</strong> / {items.length}
          </span>
        </p>
        <ArrowNav
          label="realizacje"
          onPrev={() => go(index - 1)}
          onNext={() => go(index + 1)}
          canPrev={index > 0}
          canNext={index < items.length - 1}
        />
      </div>
      <div className="rz-swipeCopies">
        {items.map((q, i) => (
          <div key={q.id} className="rz-swipeCopy" data-on={i === index || undefined}>
            <Chip project={q} />
            <h3 className="rz-name">{q.client}</h3>
            <p className="rz-text">{q.lead}</p>
          </div>
        ))}
      </div>
      <CtaButton href={projectHref(p)} label={label} size="page" tone="light" className="rz-swipeGo" />
    </div>
  );
}

/** 7 · Scena – przyciemnienie: po najechaniu przyciemniona scena z przyciskiem na środku, telefon przechylony. */
export function StageDim() {
  return <Stage dim />;
}

/** 6 · Scena – maksimum: wizualizacja, ile realizacji zmieści lista obok sceny (przykładowych jest 12). */
export function StageMax() {
  return <Stage projects={[...PROJECTS, ...EXTRA_PROJECTS]} fill />;
}

/* ---------------------------------------------------------------------------------------------------------------
 * 3 · Kafle z filtrami. Filtry według usług (jak w sekcji „Usługi”), pierwsza realizacja duża, reszta obok.
 * Najechanie: makieta lekko się unosi, strzałka przechyla się w ↗.
 * ------------------------------------------------------------------------------------------------------------- */
const FILTERS = ["Wszystkie", "Strona internetowa", "Sklep internetowy", "Aplikacja internetowa"] as const;
const FILTER_LABEL: Record<(typeof FILTERS)[number], string> = {
  Wszystkie: "Wszystkie",
  "Strona internetowa": "Strony",
  "Sklep internetowy": "Sklepy",
  "Aplikacja internetowa": "Aplikacje",
};

export function Bento() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("Wszystkie");
  const list = PROJECTS.filter((p) => filter === "Wszystkie" || p.service === filter);
  return (
    <div className="rz-in i4-container">
      <Head />
      <div className="rz-bentoWrap">
        <div className="rz-filters" role="group" aria-label="Rodzaj realizacji">
          {FILTERS.map((f) => (
            <button key={f} type="button" className="rz-filter" aria-pressed={f === filter} onClick={() => setFilter(f)}>
              {FILTER_LABEL[f]}
            </button>
          ))}
        </div>
        <ul className="rz-bento" data-n={list.length}>
        {list.map((p) => (
          <li key={p.id} id={`realizacje-${p.id}`} className="rz-tile">
            <a href={projectHref(p)} className="rz-tileLink i4-arrowLink">
              <div className="rz-tileMedia" style={tone(p)}>
                <Devices project={p} label={false} />
              </div>
              <div className="rz-tileCopy">
                <div>
                  <Chip project={p} />
                  <h3 className="rz-name">{p.client}</h3>
                </div>
                <span className="rz-tileGo" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <g className="i4-ctaArrow">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </g>
                  </svg>
                </span>
              </div>
            </a>
          </li>
        ))}
        </ul>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------------------------------------------------
 * 4 · Lista z podglądem. Wiersze jak etapy w „Jak działamy” (cienkie linie, przygaszony tekst nieaktywny); nad
 * wierszem za kursorem pływa podgląd makiety tej realizacji. Na dotyku podgląd stoi w wierszu.
 * ------------------------------------------------------------------------------------------------------------- */
export function ListPreview() {
  const [hover, setHover] = useState<number | null>(null);
  const box = useRef<HTMLDivElement>(null);
  useFollow(box, 0.16);
  return (
    <div className="rz-in i4-container">
      <Head />
      <div ref={box} className="rz-listBox" onPointerLeave={() => setHover(null)} data-hover={hover !== null || undefined}>
        <ul className="rz-list">
          {PROJECTS.map((p, i) => (
            <li key={p.id} id={`realizacje-${p.id}`} className="rz-row" data-on={hover === i || undefined}>
              <a href={projectHref(p)} className="rz-rowLink i4-arrowLink" onPointerEnter={() => setHover(i)} onFocus={() => setHover(i)}>
                <span className="rz-rowName">{p.client}</span>
                <span className="rz-rowService">{p.service}</span>
                <span className="rz-rowResult">
                  <strong>{p.result.value}</strong> {p.result.label}
                </span>
                <span className="rz-rowYear">{p.year}</span>
                <svg className="rz-rowGo" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <g className="i4-ctaArrow">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </g>
                </svg>
              </a>
              <div className="rz-rowThumb" style={tone(p)}>
                <Devices project={p} label={false} />
              </div>
            </li>
          ))}
        </ul>
        <div className="rz-float" aria-hidden="true">
          {PROJECTS.map((p, i) => (
            <div key={p.id} className="rz-floatCard" data-on={hover === i || undefined} style={tone(p)}>
              <Devices project={p} label={false} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------------------------------------------------
 * 5 · Pozioma taśma. Nagłówek jak zwykle, pod nim taśma kart przyklejona na środku ekranu – przewijanie w dół
 * przesuwa ją w bok (jak „Jak działamy”, tylko w poziomie). Na telefonie zwykłe przewijanie w bok z zatrzaskiem.
 * ------------------------------------------------------------------------------------------------------------- */
export function Strip() {
  const tall = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLOListElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const box = tall.current;
    const row = track.current;
    if (!box || !row) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const sticky = box.firstElementChild as HTMLElement;
      if (getComputedStyle(sticky).position !== "sticky") {
        box.style.removeProperty("--rz-dist");
        return;
      }
      const dist = Math.max(0, row.scrollWidth - row.clientWidth);
      box.style.setProperty("--rz-dist", `${dist}px`);
      const top = parseFloat(getComputedStyle(sticky).top) || 0;
      const p = dist ? Math.min(Math.max((top - box.getBoundingClientRect().top) / dist, 0), 1) : 0;
      row.style.setProperty("--rz-shift", `${(-p * dist).toFixed(1)}px`);
      setProgress(p);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    const ro = new ResizeObserver(schedule);
    ro.observe(row);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="rz-in i4-container">
      <Head />
      <div ref={tall} className="rz-stripTall">
        <div className="rz-stripSticky">
          <ol ref={track} className="rz-strip">
            {PROJECTS.map((p) => (
              <li key={p.id} id={`realizacje-${p.id}`} className="rz-stripCard" style={tone(p)}>
                <Devices project={p} />
                <div className="rz-stripCopy">
                  <div>
                    <Chip project={p} />
                    <h3 className="rz-name">{p.client}</h3>
                    <p className="rz-text">{p.lead}</p>
                  </div>
                  <div className="rz-stripFoot">
                    <Result project={p} />
                    <More project={p} />
                  </div>
                </div>
              </li>
            ))}
          </ol>
          <div className="rz-stripBar" aria-hidden="true">
            <i style={{ "--p": progress } as CSSProperties} />
          </div>
        </div>
      </div>
    </div>
  );
}

export type { Project };
