"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { Devices, ShotTag, SwitchDevices, SwitchPhone } from "./Devices";
import { ArrowNav } from "@/components/iteracja4/ArrowNav";
import { CtaArrow, CtaButton } from "@/components/iteracja4/CtaButton";
import { EXTRA_PROJECTS, PROJECTS, SECTION, projectHref, type Project } from "./data";
import { Chip, Head, useFollow } from "./parts";

/** Lista obok sceny – na razie prawdziwe i przykładowe realizacje razem. */
const ALL_PROJECTS = [...PROJECTS, ...EXTRA_PROJECTS];

/**
 * Sekcja „Realizacje” (iteracja 4) – ta sama na „/” i w podglądzie /realizacje.
 * `phoneSwitch` (2026-12-29, na razie tylko /propozycja-3) – do 600 px zamiast kart jeden telefon, w którym ekrany
 * przełączają się jak aplikacje (PhoneSwitch).
 */
export function RealizacjeSection({ phoneSwitch = false }: { phoneSwitch?: boolean }) {
  return (
    <section id="realizacje" className="rz" aria-labelledby="rz-title">
      <div className="rz-in i4-container">
        <Head />
        {phoneSwitch && <PhoneSwitch projects={ALL_PROJECTS} />}
        <StageSwipe projects={ALL_PROJECTS} />
        <Stage projects={ALL_PROJECTS} />
      </div>
    </section>
  );
}

/**
 * Scena (powyżej 900 px; układ „maksimum” wybrany 2026-12-20). Duża makieta wybranej realizacji, z lewej lista
 * realizacji (kliknięcie zmienia scenę; urządzenia stoją, ekrany przełączają się jak aplikacje: Cmd+Tab na laptopie,
 * przełącznik kart na telefonie), pod sceną opis i przycisk. Nad sceną kursor zamienia się w przycisk skośny.
 * Lista wypełnia całą wysokość sceny: mieści tyle pozycji, ile wejdzie obok obrazka przy tej szerokości okna; gdy
 * realizacji jest więcej, ostatnie miejsce zajmuje link „Wszystkie”. Scena z opisem wypełnia wysokość aż do końca
 * listy (2026-12-22), więc pod opisem nie zostaje pusty pasek.
 */
function Stage({ projects }: { projects: Project[] }) {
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
  useFollow(stage, 0.28);

  /* Ile pozycji mieści się obok sceny: naturalna wysokość sceny (szerokość × 7,8/16, jak aspect-ratio .rz-stage) /
     wysokość jednej pozycji (z odstępem 2 px). Liczymy z szerokości, więc skrócenie sceny na niższych ekranach
     nie zabiera pozycji. Samą wysokość sceny układa CSS (.rz-stageWrap): wypełnia miejsce nad opisem do
     końca listy, a naturalna wysokość (--rz-stage-h) to górna granica. Obserwujemy też listę (zmiana liczby pozycji, skalowanie tekstu). Do 900 px sceny nie ma
     (StageSwipe). */
  useEffect(() => {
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
  }, [projects.length]);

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
    <div className="rz-stageWrap">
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
        aria-label={`${SECTION.more}: ${p.client}`}
        style={stageH ? ({ "--rz-stage-h": `${stageH}px` } as CSSProperties) : undefined}
      >
        <div className="rz-stageSlide" data-on>
          <SwitchDevices
            projects={shown}
            active={current}
            win={Math.min(win, shown.length - 1)}
            switching={switching}
          />
        </div>
        <ShotTag className="rz-stageTag" />
        {/* Kursor nad sceną: przycisk skośny z systemu (rozmiar nagłówka) – tak wygląda przycisk pod sceną po
             najechaniu. Tylko wygląd (aria-hidden), klika się cała scena. */}
        <span className="rz-cursor i4-cta i4-ctaSkew" data-size="header" aria-hidden="true">
          <span className="i4-skewMain">
            <span className="i4-ctaLabel">{SECTION.more}</span>
          </span>
          <span className="i4-skewTile">
            <CtaArrow />
          </span>
        </span>
      </a>
      <div className="rz-stageCopy" key={p.id}>
        <Chip project={p} />
        <h3 className="rz-name">{p.client}</h3>
        <p className="rz-text">{p.lead}</p>
        <CtaButton href={projectHref(p)} label={SECTION.more} size="page" tone="light" className="rz-stageGo" />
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
      <SwipeInfo items={items} index={index} go={go} />
    </div>
  );
}

/** Pod kartami albo telefonem: licznik ze strzałkami, opis wybranej realizacji i przycisk. */
function SwipeInfo({ items, index, go }: { items: Project[]; index: number; go: (i: number) => void }) {
  const p = items[index];
  return (
    <>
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
      <CtaButton href={projectHref(p)} label={SECTION.more} size="page" tone="light" className="rz-swipeGo" />
    </>
  );
}

/** Po ilu ms od wyboru ekran wraca na cały telefon: po strzałce (najpierw zmniejszenie) i po puszczeniu palca. */
const PHONE_BACK = { tap: 650, drag: 340 };

/**
 * Telefon (do 600 px, 2026-12-29): jeden duży telefon stoi w miejscu, a ekrany realizacji przełączają się w nim jak
 * aplikacje w iPhonie – ekran zmniejsza się do karty, karty jadą w bok i wybrana wraca na cały ekran. Strzałkami albo
 * palcem w bok (karty idą za palcem). Przewijanie strony w pionie działa normalnie (touch-action: pan-y w CSS).
 */
function PhoneSwitch({ projects }: { projects: Project[] }) {
  const items = projects.slice(0, SWIPE_MAX);
  const last = items.length - 1;
  const [index, setIndex] = useState(0);
  /** tap – po strzałce, drag – palec trzyma karty, settle – karty dojeżdżają po puszczeniu. */
  const [mode, setMode] = useState<"idle" | "tap" | "drag" | "settle">("idle");
  /** Przesunięcie palcem, w kartach (-1…1). */
  const [offset, setOffset] = useState(0);
  const start = useRef<{ x: number; y: number; t: number; card: number; moving: boolean } | null>(null);
  const back = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(back.current), []);

  const settle = (i: number, next: "tap" | "settle") => {
    setIndex(i);
    setOffset(0);
    window.clearTimeout(back.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setMode("idle");
    setMode(next);
    back.current = window.setTimeout(() => setMode("idle"), next === "tap" ? PHONE_BACK.tap : PHONE_BACK.drag);
  };

  const go = (i: number) => {
    if (i >= 0 && i <= last) settle(i, "tap");
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!e.isPrimary || e.button !== 0) return;
    const screen = e.currentTarget.querySelector<HTMLElement>(".rz-pView");
    // Karta w przełączniku ma 74% ekranu telefonu, a odstęp to 8% karty (.rz-pZoom, .rz-pStrip).
    start.current = { x: e.clientX, y: e.clientY, t: e.timeStamp, card: (screen?.offsetWidth ?? 200) * 0.74 * 1.08, moving: false };
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const s = start.current;
    if (!s) return;
    const dx = e.clientX - s.x;
    if (!s.moving) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - s.y)) return;
      window.clearTimeout(back.current);
      s.moving = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      setMode("drag");
    }
    const k = Math.max(-1, Math.min(1, -dx / s.card));
    // Za pierwszą i ostatnią kartą palec ciągnie z oporem.
    setOffset(index + k < 0 || index + k > last ? k * 0.25 : k);
  };

  const onPointerEnd = (e: PointerEvent<HTMLDivElement>) => {
    const s = start.current;
    start.current = null;
    if (!s?.moving) return;
    const dx = e.clientX - s.x;
    const flick = Math.abs(dx) / Math.max(1, e.timeStamp - s.t) > 0.35;
    const step = e.type !== "pointercancel" && (flick || Math.abs(dx) > s.card * 0.4) ? -Math.sign(dx) : 0;
    settle(Math.max(0, Math.min(last, index + step)), "settle");
  };

  return (
    <div className="rz-phoneSwitch">
      <div
        className="rz-swipeCard"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
      >
        <div className="rz-stageSlide">
          <div className="rz-devices" data-switching={mode !== "idle" || undefined} data-mode={mode} aria-hidden="true">
            <SwitchPhone projects={items} position={index + offset} />
          </div>
        </div>
        <ShotTag className="rz-stageTag" />
      </div>
      <SwipeInfo items={items} index={index} go={go} />
    </div>
  );
}
