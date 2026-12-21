"use client";

import { getImageProps } from "next/image";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { STEPS, type Step } from "./steps";
import { useNumbers } from "./wariant";
import { Road } from "./Road";

const pad = (n: number) => String(n).padStart(2, "0");

/** Przejazd wierszy listy przy zmianie etapu (ms, krzywa „przejazd” – --i4-ease-move). */
const LIST_MS = 600;
const LIST_EASE = "cubic-bezier(0.76, 0, 0.24, 1)";

/** Najkrótszy odstęp między kolejnymi zmianami pokazywanego etapu (ms). */
const STEP_GAP = 280;

/**
 * Sekcja „Jak działamy” (iteracja 4, 2026-12-15; inspiracja: good-fella.com, „How we work”). Sekcja jest wysoka,
 * a jej wnętrze przyklejone (sticky) do ekranu – przewijanie przełącza kolejne etapy: z lewej podświetla się etap
 * i rozwija jego opis, z prawej stare zdjęcie wyjeżdża do góry, a nowe wjeżdża od dołu. Kliknięcie etapu przewija
 * do niego. Zdjęcia to na razie kolorowe zastępniki (steps.ts).
 *
 * Numery 01–06 stoją przy tytułach etapów (2026-12-21; wariant 2 „Bez cyfr” wybierany na /proces), na zdjęciach nie ma już żadnych napisów.
 *
 * Na wąskich i niskich ekranach (jak-dzialamy.css) sekcja nie jest przyklejona: zamiast listy i zdjęć stoją etapy
 * jeden pod drugim, połączone kropkowanym śladem (Road.tsx). W HTML są oba układy, a CSS pokazuje jeden (display: none
 * ukrywa drugi także przed czytnikiem ekranu i klawiaturą) – bez sprawdzania szerokości w JS, więc nic nie przeskakuje
 * przy ładowaniu.
 */
// `bare` nic już nie zmienia (jedyny wygląd sekcji); zostaje w typie, bo podaje go strona główna (app/page.tsx).
export function JakDzialamy({}: { bare?: boolean }) {
  const trackRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  const variant = useNumbers();

  /* Stała wysokość bloku (2026-12-15): lista rośnie, gdy rozwija się opis etapu, a wyśrodkowany blok podnosiłby wtedy
     nagłówek. Mierzymy listę z najdłuższym rozwiniętym opisem i tyle wysokości dostaje zdjęcie (--jd-list-h) –
     blok ma zawsze tę samą wysokość, więc nagłówek stoi w miejscu.
     Przyklejenie na środku (2026-12-17): treść stoi u góry ramki, ze wspólnym odstępem sekcji nad tytułem – tak
     wjeżdża w ekran. Ramka przykleja się dopiero, gdy treść dojedzie do środka ekranu: --jd-shift to o ile treść
     musi jeszcze podjechać, a ramka dostaje top: −shift (jak-dzialamy.css). */
  useEffect(() => {
    const body = bodyRef.current;
    const list = listRef.current;
    const sticky = stickyRef.current;
    const inner = sticky?.querySelector<HTMLElement>(".jd-inner");
    if (!body || !list || !sticky || !inner) return;
    let frame = 0;
    let listH = "";
    let shiftPx = "";
    /* Wysokość listy liczymy tylko z części, które się nie ruszają (2026-12-20): wiersze z nazwami etapów, linie
       i najdłuższy opis. Wcześniej odejmowaliśmy od wysokości listy zaokrąglone wysokości rozwijanych opisów – w trakcie
       przejścia wynik skakał co klatkę o 1 px (np. 629/630), a z nim ramka zdjęcia i cała przyklejona sekcja drżały
       (widać to tam, gdzie ramka bierze wysokość z listy, np. 1920×1080). */
    const size = () => {
      frame = 0;
      const items = Array.from(list.children) as HTMLElement[];
      let collapsed = 0;
      let longest = 0;
      for (const item of items) {
        collapsed += parseFloat(getComputedStyle(item).borderTopWidth) || 0; // linie, także dolna (.jd-end)
        const btn = item.querySelector<HTMLElement>(".jd-btn");
        const more = item.querySelector<HTMLElement>(".jd-moreIn");
        if (!btn || !more) continue;
        collapsed += btn.getBoundingClientRect().height;
        longest = Math.max(longest, more.scrollHeight);
      }
      const nextListH = `${Math.ceil(collapsed + longest - 0.01)}px`;
      if (nextListH !== listH) body.style.setProperty("--jd-list-h", (listH = nextListH));
      const nextShift = `${Math.round(inner.offsetTop - (sticky.clientHeight - inner.offsetHeight) / 2)}px`;
      if (nextShift !== shiftPx) sticky.style.setProperty("--jd-shift", (shiftPx = nextShift));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(size);
    };
    size();
    document.fonts?.ready.then(schedule);
    const observer = new ResizeObserver(schedule);
    observer.observe(list);
    observer.observe(inner);
    window.addEventListener("resize", schedule);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, [variant]); // bez cyfr opis ma więcej miejsca, więc wysokość listy liczymy od nowa

  /** Ile pikseli przewijania przypada na całą sekcję (run) i o ile później niż na górze sekcji ramka się przykleja
   *  (shift); null, gdy układ nie jest przyklejony (telefon). */
  const measure = useCallback(() => {
    const track = trackRef.current;
    const sticky = stickyRef.current;
    if (!track || !sticky) return null;
    const style = getComputedStyle(sticky);
    if (style.position !== "sticky") return null;
    const rect = track.getBoundingClientRect();
    const run = rect.height - window.innerHeight;
    const shift = -(parseFloat(style.top) || 0);
    return run > 0 ? { rect, run, shift } : null;
  }, []);

  /* Etap zależy tylko od pozycji przewinięcia (2026-12-21): strona przewija się natywnie, nic jej nie zatrzymuje na
     etapach. Wolne przewijanie pokazuje każdy etap po kolei. Przy szybkim zmiany idą nie częściej niż co STEP_GAP ms
     i zawsze od razu do etapu, który wypada w danej chwili – lista nie odgrywa pośrednich i nie zostaje w tyle. */
  const [target, setTarget] = useState(0);
  const lastChange = useRef(0);


  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const m = measure();
      if (!m) return setTarget(0);
      const progress = Math.min(Math.max((-m.rect.top - m.shift) / m.run, 0), 0.9999);
      setTarget(Math.floor(progress * STEPS.length));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, [measure]);

  /* Przejazd listy (2026-12-20, FLIP): opisy zwijają się i rozwijają od razu, a ruch odgrywamy przesunięciem całych
     wierszy (transform – płynnie, poza układem strony). Wcześniej animowała się wysokość opisów: lista układała się
     od nowa w każdej klatce, linie przeskakiwały o pełne piksele, a napisy w innych chwilach – napis i jego linia
     rozjeżdżały się o piksel tam i z powrotem, więc całe przejście drżało. Teraz linia i napis jadą razem.
     Przed zmianą etapu zapamiętujemy, gdzie wiersze są na ekranie (snapList); po zmianie każdy wiersz startuje
     z tamtego miejsca i dojeżdża do nowego. Rozwijany opis odsłania wiersz poniżej (wiersze mają tło), zwijany
     zostaje na chwilę pod spodem (data-closing) i gaśnie, przykrywany przez wiersz, który podjeżdża. */
  const listSnap = useRef<number[] | null>(null);
  const shownActive = useRef(active);
  const snapList = () => {
    const list = listRef.current;
    listSnap.current = list ? Array.from(list.children, el => el.getBoundingClientRect().top) : null;
  };

  useLayoutEffect(() => {
    const list = listRef.current;
    const before = listSnap.current;
    const previous = shownActive.current;
    shownActive.current = active;
    listSnap.current = null;
    if (!list || !before || previous === active) return;
    const rows = Array.from(list.children) as HTMLElement[];
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    rows.forEach(row => {
      row.getAnimations().forEach(a => a.cancel());
      delete row.dataset.closing;
    });
    if (still) return;
    const closing = rows[previous];
    closing?.setAttribute("data-closing", "");

    const moves = rows.flatMap((row, i) => {
      const from = (before[i] ?? 0) - row.getBoundingClientRect().top;
      if (Math.abs(from) < 0.5) return [];
      return [row.animate([{ transform: `translateY(${from}px)` }, { transform: "none" }], { duration: LIST_MS, easing: LIST_EASE })];
    });
    // Zwijany opis znika, gdy wiersze dojadą (anulowany przejazd – nowa zmiana etapu – sprząta sam, wyżej).
    Promise.all(moves.map(a => a.finished)).then(
      () => closing?.removeAttribute("data-closing"),
      () => {},
    );
  }, [active]);

  /* Przeskok o więcej niż jeden etap: animuje się tylko zdjęcie, które było, i to, które wchodzi; slajdy pomiędzy
     (skip) przestawiają się bez animacji. */
  const [skip, setSkip] = useState<[number, number] | null>(null);
  const show = useCallback((from: number, to: number) => {
    snapList();
    setSkip([Math.min(from, to), Math.max(from, to)]);
    setActive(to);
  }, []);

  useEffect(() => {
    if (active === target) return;
    const wait = Math.max(0, lastChange.current + STEP_GAP - performance.now());
    const timer = window.setTimeout(() => {
      lastChange.current = performance.now();
      show(active, target);
    }, wait);
    return () => window.clearTimeout(timer);
  }, [active, target, show]);

  /** Bezwzględne pozycje przewinięcia, przy których wypada środek każdego etapu. */
  const stepStops = useCallback(() => {
    const m = measure();
    if (!m) return null;
    const top = window.scrollY + m.rect.top + m.shift;
    return STEPS.map((_, i) => top + (m.run * (i + 0.5)) / STEPS.length);
  }, [measure]);

  /* Kliknięcie etapu (2026-12-15): od razu ten etap, bez przechodzenia przez etapy po drodze. Przewinięcie strony jest
     natychmiastowe – sekcja jest przyklejona, więc na ekranie zmienia się tylko etap. */
  /** `now` – czas kliknięcia (event.timeStamp, ta sama skala co performance.now()). */
  const goTo = (index: number, now: number) => {
    const stops = stepStops();
    if (!stops || index === active) return;
    lastChange.current = now;
    show(active, index);
    setTarget(index);
    window.scrollTo({ top: stops[index], behavior: "auto" });
  };

  return (
    <section
      ref={trackRef}
      className="jd"
      data-j={variant}
      id="jak-dzialamy"
      aria-labelledby="jd-title"
      style={{ "--jd-n": STEPS.length } as CSSProperties}
    >
      <div ref={stickyRef} className="jd-sticky">
        <div className="jd-inner i4-container">
          <header className="jd-head" data-head>
            <h2 id="jd-title" className="jd-title">
              Jak działamy
            </h2>
            <p className="jd-lead">
              Sześć prostych kroków – od pierwszej wiadomości do działającej strony. I{" "}dalej.
            </p>
          </header>

          <div ref={bodyRef} className="jd-body">
            <ol ref={listRef} className="jd-list">
              {STEPS.map((step, i) => (
                <li key={step.title} className="jd-item" data-active={i === active}>
                  <h3 className="jd-h">
                    <button
                      type="button"
                      className="jd-row jd-btn"
                      aria-current={i === active ? "step" : undefined}
                      onClick={event => goTo(i, event.timeStamp)}
                    >
                      <StepName step={step} index={i} />
                    </button>
                  </h3>
                  <div className="jd-more">
                    <div className="jd-moreIn">
                      <p className="jd-text">{step.text}</p>
                    </div>
                  </div>
                </li>
              ))}
              {/* Dolna linia listy jako osobny wiersz – jedzie razem z wierszami (FLIP), zamiast przeskakiwać. */}
              <li className="jd-end" aria-hidden="true" />
            </ol>

            <div className="jd-frame" aria-hidden="true">
              {STEPS.map((step, i) => (
                <Slide
                  key={step.title}
                  step={step}
                  pos={i < active ? "past" : i === active ? "now" : "next"}
                  skip={skip !== null && i > skip[0] && i < skip[1]}
                />
              ))}
            </div>
          </div>

          <Road />
        </div>
      </div>
    </section>
  );
}

/** Numer i tytuł etapu. Numer jest tylko dla oka – kolejność czytnik ekranu zna z listy (ol). */
function StepName({ step, index }: { step: Step; index: number }) {
  return (
    <>
      <span className="jd-num" aria-hidden="true">
        {pad(index + 1)}
      </span>
      <span className="jd-name">{step.title}</span>
    </>
  );
}

/** Układ bez przyklejenia – ten sam warunek co w jak-dzialamy.css. */
const STACKED = "(max-width: 900px), (max-height: 560px)";
/** Pusty, przezroczysty obrazek 1×1. */
const EMPTY = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

/**
 * Zdjęcie na slajdzie. Na telefonie i tablecie ramka jest ukryta, ale przeglądarka potrafi zacząć pobierać zdjęcia,
 * zanim wczyta style – dlatego <picture> podstawia tam pusty obrazek i zdjęcie nigdy się nie pobiera.
 */
function Photo({ src }: { src: string }) {
  const { props } = getImageProps({ src, alt: "", fill: true, sizes: "60vw" });
  return (
    <picture className="jd-photo">
      <source media={STACKED} srcSet={EMPTY} />
      <img {...props} alt="" />
    </picture>
  );
}

/** Zdjęcie etapu (jeśli jest w steps.ts) albo zastępnik: kolorowe pole z podpisem „Miejsce na zdjęcie”. */
function Slide({ step, pos, skip }: { step: Step; pos: "past" | "now" | "next"; skip: boolean }) {
  return (
    <div
      className="jd-slide"
      data-pos={pos}
      data-skip={skip || undefined}
      style={{ "--jd-bg": step.color, "--jd-fg": step.ink } as CSSProperties}
    >
      {step.image ? (
        <Photo src={step.image} />
      ) : (
        <div className="jd-slideIn">
          <span className="jd-ph">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="3" />
              <circle cx="9" cy="9" r="2" />
              <path d="m21 15-5-5L5 21" />
            </svg>
            Miejsce na zdjęcie
          </span>
        </div>
      )}
    </div>
  );
}
