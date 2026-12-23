"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { ArrowNav } from "@/components/iteracja4/ArrowNav";
import { OPINIONS, type Opinion } from "./data";
import { Avatar, Head } from "./parts";

/* ---------------------------------------------------------------------------------------------------------------
 * Karuzela opinii (2026-12-21). Pełne karty w równych odstępach jadą
 * same w lewo, bez końca. Najechanie kursorem zatrzymuje; karty da się przeciągać myszą i palcem, a po puszczeniu
 * i zjechaniu kursorem ruszają dalej z miejsca, w którym stoją. Strzałki przesuwają o jedną kartę. Zatrzymuje też
 * fokus klawiatury i rozwinięta opinia. Na telefonie dłuższy cytat jest skrócony i ma „Czytaj więcej”.
 *
 * Zapętlenie: trzy takie same grupy kart (kopia, oryginał, kopia). `b` – o ile px taśma odjechała od położenia
 * startowego (pierwsza karta oryginału równo z nagłówkiem), zawsze w zakresie jednej grupy. Dzięki temu karta stojąca
 * równo z nagłówkiem to zawsze oryginał – tylko on jest dostępny dla klawiatury i czytnika ekranu.
 * ------------------------------------------------------------------------------------------------------------- */
const ITEMS = OPINIONS.slice(0, 5);
const SECONDS_PER_CARD = 10; // tempo samoczynnego ruchu
const TOUCH_REST = 500; // ms postoju po puszczeniu palca
const ARROW_REST = 1100; // ms od kliknięcia strzałki: ok. 0,9 s trwa samo przesunięcie karty, potem od razu ruch
const ENTER_REST = 1300; // ms na wlot kart, zanim ruszą
const DRAG_START = 6; // px ruchu, od których to przeciąganie, a nie kliknięcie

/** Raz na wejście: true, gdy pole pokaże się w ekranie w ok. 1/4 (potem już zostaje). */
function useInView(ref: RefObject<HTMLElement | null>) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setShown(true);
        io.disconnect();
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return shown;
}

/** Ruch taśmy: samoczynny, przeciąganie, strzałki. Zwraca funkcję „przesuń o kartę”. */
function useFlow(rootRef: RefObject<HTMLDivElement | null>, open: boolean) {
  const openRef = useRef(open);
  const stepRef = useRef<(dir: 1 | -1) => void>(() => {});

  useEffect(() => {
    openRef.current = open;
  }, [open]);

  useEffect(() => {
    const root = rootRef.current;
    const field = root?.querySelector<HTMLElement>(".op-acField");
    const track = root?.querySelector<HTMLElement>(".op-acTrack");
    const group = root?.querySelector<HTMLElement>(".op-acGroup:not([aria-hidden])");
    if (!root || !field || !track || !group) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let set = group.getBoundingClientRect().width; // szerokość jednej grupy razem z odstępem na końcu
    let b = 0;
    let v = 0; // px/s
    let goal: number | null = null; // cel strzałki / fokusu
    let restUntil = 0;
    let started = false;
    let hoverField = false;
    let focused = false;
    let drag: { id: number; x: number; startX: number; t: number; moved: boolean } | null = null;
    let swallowClick = false;
    let frame = 0;
    let last = 0;

    const cardStep = () => set / ITEMS.length;
    const apply = () => {
      const shift = b < -0.5 ? set : b >= set - 0.5 ? -set : 0;
      b += shift;
      if (goal !== null) goal += shift;
      track.style.transform = `translate3d(${-b}px, 0, 0)`;
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(50, now - last) / 1000;
      last = now;
      if (!started && root.hasAttribute("data-in")) {
        started = true;
        restUntil = now + ENTER_REST;
      }
      if (drag) return;
      if (goal !== null) {
        b += (goal - b) * (1 - Math.exp(-dt / 0.14));
        if (Math.abs(goal - b) < 0.5) {
          b = goal;
          goal = null;
        }
        v = 0;
        apply();
        return;
      }
      const stopped = !started || hoverField || focused || openRef.current || reduce.matches || now < restUntil;
      const target = stopped ? 0 : cardStep() / SECONDS_PER_CARD;
      // prędkość dochodzi do celu łagodnie – stąd miękkie zatrzymanie, rozbieg i wyhamowanie po rzucie
      v += (target - v) * (1 - Math.exp(-dt / (v < target ? 0.12 : 0.25)));
      if (stopped && Math.abs(v) < 1) v = 0;
      if (!v) return;
      b += v * dt;
      apply();
    };

    const go = (to: number) => {
      goal = to;
      if (!reduce.matches) return;
      b = to;
      goal = null;
      apply();
    };
    stepRef.current = (dir) => {
      const at = (goal ?? b) / cardStep();
      // 0.15: karta, która już prawie stoi równo z nagłówkiem, liczy się jako bieżąca
      const to = dir > 0 ? Math.floor(at + 0.15) + 1 : Math.ceil(at - 0.15) - 1;
      restUntil = performance.now() + ARROW_REST;
      go(to * cardStep());
    };

    /* Przeciąganie. Dotyk: pionowy gest zostaje przeglądarce (touch-action: pan-y) – wtedy przychodzi pointercancel. */
    const onDown = (e: PointerEvent) => {
      if (drag || e.button !== 0) return;
      drag = { id: e.pointerId, x: e.clientX, startX: e.clientX, t: e.timeStamp, moved: false };
      goal = null;
      v = 0;
      focused = false;
    };
    const onMove = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      if (e.pointerType === "mouse" && !e.buttons) return endDrag(e);
      if (!drag.moved) {
        const total = e.clientX - drag.startX;
        if (Math.abs(total) < DRAG_START) return;
        drag.moved = true;
        drag.x = drag.startX + Math.sign(total) * DRAG_START; // bez skoku o próg, ale reszta ruchu się liczy
        field.setPointerCapture(e.pointerId);
        field.setAttribute("data-drag", "");
      }
      const dx = drag.x - e.clientX;
      const dt = Math.max(1, e.timeStamp - drag.t) / 1000;
      v = v * 0.6 + (dx / dt) * 0.4;
      drag.x = e.clientX;
      drag.t = e.timeStamp;
      b += dx;
      apply();
    };
    const endDrag = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const { moved, t } = drag;
      drag = null;
      field.removeAttribute("data-drag");
      if (!moved || reduce.matches || e.timeStamp - t > 80) v = 0;
      v = Math.max(-2400, Math.min(2400, v));
      if (moved) {
        // przeciągnięcie to nie kliknięcie: połknij click, który przeglądarka wyśle zaraz po puszczeniu
        swallowClick = true;
        setTimeout(() => (swallowClick = false), 0);
      }
      if (e.pointerType === "touch") {
        restUntil = performance.now() + TOUCH_REST;
      } else {
        const r = field.getBoundingClientRect();
        hoverField = e.clientX >= r.left && e.clientX < r.right && e.clientY >= r.top && e.clientY < r.bottom;
        if (!hoverField) restUntil = 0;
      }
    };
    const onClick = (e: MouseEvent) => {
      if (!swallowClick) return;
      e.preventDefault();
      e.stopPropagation();
    };
    // bez fokusu od myszy: inaczej kliknięcie w kopię karty stawiałoby fokus w miejscu ukrytym dla czytnika ekranu
    const onMouseDown = (e: MouseEvent) => e.preventDefault();

    const onHover = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      hoverField = e.type === "pointerenter";
      if (!hoverField) restUntil = 0;
    };

    const onFocusIn = (e: FocusEvent) => {
      const t = e.target as HTMLElement;
      focused = t.matches(":focus-visible");
      const card = t.closest<HTMLElement>(".op-acCard");
      if (!focused || !card) return;
      const c = card.getBoundingClientRect();
      const f = field.getBoundingClientRect();
      if (c.left < f.left || c.right > f.right) go(Number(card.dataset.k) * cardStep());
    };
    const onFocusOut = (e: FocusEvent) => {
      if (!root.contains(e.relatedTarget as Node | null)) focused = false;
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.target !== field || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      stepRef.current(e.key === "ArrowRight" ? 1 : -1);
    };

    const ro = new ResizeObserver(() => {
      const w = group.getBoundingClientRect().width;
      if (!w || Math.abs(w - set) < 0.01) return;
      b *= w / set;
      if (goal !== null) goal *= w / set;
      set = w;
      apply();
    });
    ro.observe(group);

    // poza ekranem nic się nie liczy
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (!entry.isIntersecting) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    });
    io.observe(field);

    const ac = new AbortController();
    const { signal } = ac;
    field.addEventListener("pointerdown", onDown, { signal });
    field.addEventListener("pointermove", onMove, { signal });
    // na oknie: puszczenie poza kartami (zanim ruch stanie się przeciąganiem) też kończy gest
    window.addEventListener("pointerup", endDrag, { signal });
    window.addEventListener("pointercancel", endDrag, { signal });
    field.addEventListener("click", onClick, { signal, capture: true });
    field.addEventListener("mousedown", onMouseDown, { signal });
    field.addEventListener("keydown", onKey, { signal });
    // tylko karty: kursor zostawiony na strzałce po kliknięciu nie zatrzymuje ruchu
    field.addEventListener("pointerenter", onHover, { signal });
    field.addEventListener("pointerleave", onHover, { signal });
    root.addEventListener("focusin", onFocusIn, { signal });
    root.addEventListener("focusout", onFocusOut, { signal });
    return () => {
      ac.abort();
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [rootRef]);

  return useCallback((dir: 1 | -1) => stepRef.current(dir), []);
}

/**
 * Które cytaty są skrócone (id po przecinku) – tylko one dostają „Czytaj więcej”. Przy okazji zapisuje wysokość kart
 * przed rozwinięciem (--op-lock): gdy jedna opinia się rozwija, pozostałe zostają dokładnie takie, jakie były.
 * Na czas pomiaru data-measure pokazuje w CSS wszystkie karty zwinięte.
 */
function useCut(rootRef: RefObject<HTMLDivElement | null>) {
  const [cut, setCut] = useState("");
  useEffect(() => {
    const root = rootRef.current;
    const group = root?.querySelector<HTMLElement>(".op-acGroup:not([aria-hidden])");
    if (!root || !group) return;
    const measure = () => {
      root.setAttribute("data-measure", "");
      const cards = Array.from(group.querySelectorAll<HTMLElement>(".op-acCard"));
      const ids = cards.filter((c) => {
        const text = c.querySelector(".op-acText");
        return text && text.scrollHeight > text.clientHeight + 1;
      });
      const height = cards[0]?.getBoundingClientRect().height ?? 0;
      root.removeAttribute("data-measure");
      root.style.setProperty("--op-lock", `${height}px`);
      setCut(ids.map((c) => c.dataset.id).join(","));
    };
    const ro = new ResizeObserver(measure);
    ro.observe(group);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [rootRef]);
  return cut.split(",");
}

function Card({
  o,
  k,
  at,
  copy,
  cut,
  open,
  onToggle,
}: {
  o: Opinion;
  k: number;
  /** Miejsce od lewej w chwili wlotu (opóźnienie). */
  at: number;
  copy: boolean;
  cut: boolean;
  open: boolean;
  onToggle: () => void;
}) {
  const textId = `op-acText-${o.id}`;
  return (
    <li className="op-acCard" data-k={k} data-id={o.id} data-open={open || undefined} style={{ "--i": Math.max(0, at) } as CSSProperties}>
      <blockquote className="op-quote">
        <p id={copy ? undefined : textId} className="op-acText">
          „{o.title} {o.text}”
        </p>
      </blockquote>
      {cut && (
        <button
          type="button"
          className="op-acMore"
          tabIndex={copy ? -1 : undefined}
          aria-expanded={open}
          aria-controls={copy ? undefined : textId}
          aria-label={`${open ? "Zwiń" : "Czytaj więcej"} – opinia, ${o.name}`}
          onClick={onToggle}
        >
          {open ? "Zwiń" : "Czytaj więcej"}
          <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 5l4 4 4-4" />
          </svg>
        </button>
      )}
      <div className="op-person">
        <Avatar o={o} />
        <span className="op-who">
          <strong>{o.name}</strong>
          <span>
            {o.role}, {o.company}
          </span>
        </span>
      </div>
    </li>
  );
}

/** Sekcja „Opinie” (iteracja 4) – ta sama na „/” i w podglądzie /opinie. */
export function OpinieSection() {
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<string | null>(null);
  const cut = useCut(root);
  // po poszerzeniu okna cytat może już nie być skrócony – wtedy nie ma czego trzymać rozwiniętego
  const opened = open !== null && cut.includes(open) ? open : null;
  const step = useFlow(root, opened !== null);
  const shown = useInView(root);

  return (
    <section id="opinie" className="op" aria-labelledby="op-title">
      <div className="op-in i4-container">
        <Head />
      </div>
      <div
        ref={root}
        className="op-ac"
        data-in={shown || undefined}
        data-any={opened !== null || undefined}
        style={{ "--n": ITEMS.length } as CSSProperties}
      >
        <div className="op-acField" role="group" aria-roledescription="karuzela" aria-label="Opinie klientów – strzałki w lewo i w prawo przesuwają" tabIndex={0}>
          <div className="op-acTrack">
            {[-1, 0, 1].map((g) => (
              <ul key={g} className="op-acGroup" aria-hidden={g !== 0 || undefined}>
                {ITEMS.map((o, k) => (
                  <Card
                    key={o.id}
                    o={o}
                    k={k}
                    at={g * ITEMS.length + k}
                    copy={g !== 0}
                    cut={cut.includes(o.id)}
                    open={opened === o.id}
                    onToggle={() => setOpen(opened === o.id ? null : o.id)}
                  />
                ))}
              </ul>
            ))}
          </div>
        </div>
        <div className="op-acFoot i4-container">
          <ArrowNav onPrev={() => step(-1)} onNext={() => step(1)} label="opinie" />
        </div>
      </div>
    </section>
  );
}
