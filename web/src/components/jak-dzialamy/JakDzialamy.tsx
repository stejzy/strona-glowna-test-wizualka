"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { STEPS, type Step } from "./steps";

const pad = (n: number) => String(n).padStart(2, "0");

/** Najkrótszy odstęp między kolejnymi zmianami pokazywanego etapu (ms). */
const STEP_GAP = 280;
/** Jak długo po zatrzymaniu na etapie ignorujemy dalsze przewijanie (czas przejazdu do etapu, ms). */
const LOCK_MS = 650;
/** Ile ciszy (bez ruchu kółka) trzeba po przejeździe, zanim kolejny ruch przełączy etap (ms). */
const QUIET_MS = 160;
/** Jak długo po kliknięciu etapu slajdy pomiędzy zostają bez animacji (dłużej niż przejazd zdjęcia, ms). */
const SKIP_MS = 1100;

/**
 * Sekcja „Jak działamy” (iteracja 4, 2026-12-15; inspiracja: good-fella.com, „How we work”). Sekcja jest wysoka,
 * a jej wnętrze przyklejone (sticky) do ekranu – przewijanie przełącza kolejne etapy: z lewej podświetla się etap
 * i rozwija jego opis, z prawej stare zdjęcie wyjeżdża do góry, a nowe wjeżdża od dołu. Kliknięcie etapu przewija
 * do niego. Zdjęcia to na razie kolorowe zastępniki (steps.ts).
 *
 * Na wąskich i niskich ekranach (jak-dzialamy.css) sekcja nie jest przyklejona – etapy stoją jeden pod drugim,
 * każdy z opisem i własnym zastępnikiem zdjęcia.
 */
/**
 * `bare` – wariant „samo zdjęcie” (2026-12-15, /proces): lista bez numerów etapów, a na zdjęciu tylko
 * duża biała cyfra z prawej, na czarnym gradiencie od dołu (bez nazwy etapu).
 */
export function JakDzialamy({ bare = false }: { bare?: boolean }) {
  const trackRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);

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
    const size = () => {
      frame = 0;
      const items = Array.from(list.children) as HTMLElement[];
      let collapsed = list.offsetHeight;
      let longest = 0;
      for (const item of items) {
        const more = item.querySelector<HTMLElement>(".jd-more");
        const inner = item.querySelector<HTMLElement>(".jd-moreIn");
        if (!more || !inner) continue;
        collapsed -= more.offsetHeight;
        longest = Math.max(longest, inner.scrollHeight);
      }
      body.style.setProperty("--jd-list-h", `${Math.ceil(collapsed + longest)}px`);
      const shift = inner.offsetTop - (sticky.clientHeight - inner.offsetHeight) / 2;
      sticky.style.setProperty("--jd-shift", `${Math.round(shift)}px`);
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
  }, []);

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

  /* Etap po etapie (2026-12-15). Dwie warstwy:
     1. Kółko i klawiatura: jeśli ruch minąłby punkt kolejnego etapu (środek jego odcinka), zatrzymujemy go dokładnie
        na tym punkcie i przez chwilę blokujemy dalsze przewijanie – także bezwładność touchpada – aż ruch się
        uspokoi. Wolne przewijanie między punktami zostaje naturalne. Za ostatnim (i przed pierwszym) etapem strona
        przewija się normalnie dalej.
     2. Zabezpieczenie (pasek przewijania, skoki z klawiatury itp.): pokazywany etap zmienia się zawsze o jeden,
        co najmniej co STEP_GAP ms, więc żaden etap nie jest pomijany. */
  const [target, setTarget] = useState(0);
  const lastChange = useRef(0);
  const lockUntil = useRef(0);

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

  useEffect(() => {
    if (active === target) return;
    const wait = Math.max(0, lastChange.current + STEP_GAP - performance.now());
    const timer = window.setTimeout(() => {
      lastChange.current = performance.now();
      setActive(current => current + Math.sign(target - current));
    }, wait);
    return () => window.clearTimeout(timer);
  }, [active, target]);

  /** Bezwzględne pozycje przewinięcia, przy których wypada środek każdego etapu. */
  const stepStops = useCallback(() => {
    const m = measure();
    if (!m) return null;
    const top = window.scrollY + m.rect.top + m.shift;
    return STEPS.map((_, i) => top + (m.run * (i + 0.5)) / STEPS.length);
  }, [measure]);

  const scrollToStop = useCallback((top: number) => {
    lockUntil.current = performance.now() + LOCK_MS;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top, behavior: still ? "auto" : "smooth" });
  }, []);

  useEffect(() => {
    /** Zwraca true, gdy ruch o delta px przejęliśmy (zatrzymanie na etapie albo blokada). */
    const handle = (delta: number) => {
      const stops = stepStops();
      if (!stops || delta === 0) return false;
      const now = performance.now();
      const y = window.scrollY;
      const inside = y >= stops[0] - 1 && y <= stops[stops.length - 1] + 1;
      if (now < lockUntil.current && inside) {
        // Trwa przejazd do etapu albo ruch jeszcze się nie uspokoił (bezwładność) – czekamy na ciszę.
        lockUntil.current = Math.max(lockUntil.current, now + QUIET_MS);
        return true;
      }
      const next = delta > 0 ? stops.find(p => p > y + 1) : [...stops].reverse().find(p => p < y - 1);
      if (next === undefined) return false;
      const passes = delta > 0 ? y + delta >= next - 1 : y + delta <= next + 1;
      if (!passes) return false;
      scrollToStop(next);
      return true;
    };

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey) return; // powiększanie strony
      const unit = event.deltaMode === 1 ? 40 : event.deltaMode === 2 ? window.innerHeight : 1;
      if (handle(event.deltaY * unit)) event.preventDefault();
    };

    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      const el = event.target as HTMLElement | null;
      if (el?.closest("input, textarea, select, [contenteditable]")) return;
      const page = window.innerHeight * 0.85;
      const delta =
        event.key === "ArrowDown" ? 40
        : event.key === "ArrowUp" ? -40
        : event.key === "PageDown" ? page
        : event.key === "PageUp" ? -page
        : event.key === " " && !el?.closest("button, a") ? (event.shiftKey ? -page : page)
        : 0;
      if (delta && handle(delta)) event.preventDefault();
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
    };
  }, [stepStops, scrollToStop]);

  /* Kliknięcie etapu (2026-12-15): od razu ten etap, bez przechodzenia przez etapy po drodze. Animuje się tylko
     zdjęcie, które było, i to, które wybrano; slajdy pomiędzy (skip) przestawiamy bez animacji. Przewinięcie strony
     jest natychmiastowe – sekcja jest przyklejona, więc na ekranie zmienia się tylko etap. */
  const [skip, setSkip] = useState<[number, number] | null>(null);
  const skipTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(skipTimer.current), []);

  /** `now` – czas kliknięcia (event.timeStamp, ta sama skala co performance.now()). */
  const goTo = (index: number, now: number) => {
    const stops = stepStops();
    if (!stops || index === active) return;
    window.clearTimeout(skipTimer.current);
    setSkip([Math.min(active, index), Math.max(active, index)]);
    skipTimer.current = window.setTimeout(() => setSkip(null), SKIP_MS);
    lastChange.current = now;
    lockUntil.current = now + LOCK_MS;
    setActive(index);
    setTarget(index);
    window.scrollTo({ top: stops[index], behavior: "auto" });
  };

  return (
    <section
      ref={trackRef}
      className="jd"
      data-bare={bare || undefined}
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
                  <button
                    type="button"
                    className="jd-btn"
                    aria-current={i === active ? "step" : undefined}
                    onClick={event => goTo(i, event.timeStamp)}
                  >
                    {!bare && <span className="jd-num">({pad(i + 1)})</span>}
                    <span className="jd-name">{step.title}</span>
                  </button>
                  <div className="jd-more">
                    <div className="jd-moreIn">
                      <Placeholder step={step} index={i} className="jd-media" bare={bare} />
                      <p className="jd-text">{step.text}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ol>

            <div className="jd-frame" aria-hidden="true">
              {STEPS.map((step, i) => (
                <Placeholder
                  bare={bare}
                  key={step.title}
                  step={step}
                  index={i}
                  className="jd-slide"
                  pos={i < active ? "past" : i === active ? "now" : "next"}
                  skip={skip !== null && i > skip[0] && i < skip[1]}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Zdjęcie etapu (jeśli jest w steps.ts) albo zastępnik: kolorowe pole z numerem i nazwą etapu. */
function Placeholder({
  step,
  index,
  className,
  pos,
  bare,
  skip,
}: {
  step: Step;
  index: number;
  className: string;
  pos?: string;
  bare: boolean;
  skip?: boolean;
}) {
  // Wariant „samo zdjęcie”: tylko duża biała cyfra z prawej, na czarnym gradiencie; zwykły: cyfra z lewej i nazwa
  // etapu, na gradiencie w odcieniu slajdu.
  const labels = bare ? (
    <span className="jd-big">{pad(index + 1)}</span>
  ) : (
    <>
      <span className="jd-big">{pad(index + 1)}</span>
      <span className="jd-cap">{step.title}</span>
    </>
  );
  return (
    <div
      className={className}
      data-pos={pos}
      data-skip={skip || undefined}
      data-tone={step.ink.toLowerCase() === "#ffffff" ? "dark" : "light"}
      aria-hidden="true"
      style={{ "--jd-bg": step.color, "--jd-fg": step.ink } as CSSProperties}
    >
      {step.image ? (
        <>
          <div className="jd-photo">
            <Image src={step.image} alt="" fill sizes="(max-width: 900px) 100vw, 60vw" />
          </div>
          {/* Gradient od dołu – pod cyfrą (i nazwą etapu), żeby były czytelne na zdjęciu. */}
          <span className="jd-shade" />
          <div className="jd-slideIn jd-onPhoto">{labels}</div>
        </>
      ) : (
        <>
          <span className="jd-shade" />
          <div className="jd-slideIn">
            <span className="jd-ph">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="3" />
                <circle cx="9" cy="9" r="2" />
                <path d="m21 15-5-5L5 21" />
              </svg>
              Miejsce na zdjęcie
            </span>
            {labels}
          </div>
        </>
      )}
    </div>
  );
}
