"use client";

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { CtaArrow } from "@/components/iteracja4/CtaButton";
import { OPINIONS, SECTION, type Opinion } from "./data";
import { Arrows, Avatar, Company, Head, Person, Quote, QuoteMark, Stars, Story, Track, useTrack } from "./parts";

/** Podsumowanie ocen: duża liczba, gwiazdki, ile opinii i skąd. */
function Rating({ big = false }: { big?: boolean }) {
  const { value, count, source } = SECTION.rating;
  return (
    <div className="op-rating" data-big={big || undefined}>
      <strong className="op-ratingValue">{value}</strong>
      <Stars size={big ? 20 : 16} />
      <span className="op-ratingCount">
        <b>{count}</b> {source}
      </span>
    </div>
  );
}

/** Link do wszystkich opinii (wizytówka Google – adresu jeszcze nie ma). */
function AllLink({ label = SECTION.all }: { label?: string }) {
  return (
    <a href="#opinie" className="op-all i4-arrowLink">
      {label}
      <CtaArrow size={16} />
    </a>
  );
}

/* ---------------------------------------------------------------------------------------------------------------
 * 1 · Karuzela (inspiracja: „What Our Clients Say”). Wysokie karty w rzędzie: u góry zdjęcie osoby i firma
 * w pigułce (miejsce na logo), niebieski cudzysłów, najważniejsze zdanie dużym krojem, reszta mniejsza, na dole
 * imię i rola z kreską. Taśma przewija się w bok (gest, gładzik, strzałki); czwarta karta wystaje, żeby było
 * widać, że jest więcej.
 * ------------------------------------------------------------------------------------------------------------- */
export function Carousel() {
  const track = useRef<HTMLUListElement>(null);
  const nav = useTrack(track);
  return (
    <div className="op-in i4-container">
      <Head />
      <div className="op-carousel">
        <Track trackRef={track} className="op-cTrack">
          {OPINIONS.map((o) => (
            <li key={o.id} className="op-cCard">
              <div className="op-cTop">
                <Avatar o={o} />
                <Company o={o} />
              </div>
              <QuoteMark />
              <Quote o={o} />
              <Person o={o} line />
            </li>
          ))}
        </Track>
        <div className="op-foot">
          <AllLink />
          <Arrows {...nav} />
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------------------------------------------------
 * 2 · Ocena i opinie (inspiracja: Missive). Jeden pas w cienkiej ramce: pierwsza komórka stoi – średnia ocena
 * z Google, gwiazdki i liczba opinii; obok przewijane komórki z cytatem, osobą i linkiem do realizacji.
 * Strzałki pod spodem, z lewej.
 * ------------------------------------------------------------------------------------------------------------- */
export function Board() {
  const track = useRef<HTMLUListElement>(null);
  const nav = useTrack(track);
  return (
    <div className="op-in i4-container">
      <Head />
      <div className="op-boardWrap">
        <div className="op-board">
          <div className="op-bRating">
            <Rating big />
            <p className="op-bNote">Średnia ocen z wizytówki Google</p>
          </div>
          <Track trackRef={track} className="op-bTrack">
            {OPINIONS.map((o) => (
              <li key={o.id} className="op-bCell">
                <blockquote className="op-quote">
                  <p className="op-qText">
                    „{o.title} {o.text}”
                  </p>
                </blockquote>
                <Person o={o} />
                <Story o={o} />
              </li>
            ))}
          </Track>
        </div>
        <div className="op-foot" data-start>
          <Arrows {...nav} tone="light" />
          <AllLink />
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------------------------------------------------
 * 3 · Wachlarz (inspiracja: Brand Appart). Na jasnym polu leży stos kart; przy przewijaniu w dół karty rozjeżdżają
 * się w wachlarz – każda trochę przechylona, na innej wysokości, jak rozrzucone na stole. Najechanie prostuje
 * i podnosi kartę. Nad kartami: „40+ lokalnych firm nam zaufało”. Na telefonie – taśma przewijana w bok.
 * ------------------------------------------------------------------------------------------------------------- */
const FAN = [
  { r: -7, y: 34, r0: -3 },
  { r: -3.5, y: 6, r0: 2 },
  { r: 2.5, y: 26, r0: -1.5 },
  { r: -2, y: -4, r0: 3 },
  { r: 4, y: 20, r0: -2.5 },
  { r: 7.5, y: 44, r0: 1 },
];

/** Postęp przewijania sekcji (0 – dół pola dopiero wjeżdża w ekran, 1 – pole na środku) w --op-p. */
function useScrollProgress(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.setProperty("--op-p", "1");
      return;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const start = vh * 0.95; // góra pola tuż nad dołem ekranu
      const end = vh * 0.5 - r.height * 0.5; // środek pola na środku ekranu
      const p = Math.min(1, Math.max(0, (start - r.top) / (start - end)));
      el.style.setProperty("--op-p", p.toFixed(3));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [ref]);
}

/** Raz na wejście: true, gdy pole pokaże się w ekranie w ok. 1/4 (potem już zostaje). */
export function useInView(ref: RefObject<HTMLElement | null>) {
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

export function Fan() {
  const field = useRef<HTMLDivElement>(null);
  useScrollProgress(field);
  return (
    <div className="op-in i4-container">
      <Head />
      <div ref={field} className="op-fan" style={{ "--n": OPINIONS.length } as CSSProperties}>
        <div className="op-fanTrust">
          <p>
            <strong>{SECTION.trust.value}</strong> {SECTION.trust.label}
          </p>
          <Rating />
        </div>
        <ul className="op-fanCards" tabIndex={0} aria-label="Opinie klientów">
          {OPINIONS.map((o, i) => {
            const f = FAN[i % FAN.length];
            return (
              <li
                key={o.id}
                className="op-fCard"
                style={{ "--i": i, "--r": `${f.r}deg`, "--r0": `${f.r0}deg`, "--y": `${f.y}px` } as CSSProperties}
              >
                <div className="op-fTop">
                  <Stars size={14} />
                  <span className="op-fService">{o.service}</span>
                </div>
                <Quote o={o} />
                <Person o={o} />
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------------------------------------------------
 * 6 · Wachlarz – stos (2026-12-20, na podstawie Wachlarza). Bez szarego pola i bez paska „40+ lokalnych firm”.
 * Stos kart: z lewej karta z oceną z Google i linkiem „Zobacz wszystkie opinie w Google”, na nią i na siebie
 * nawzajem najeżdżają opinie – z każdej karty widać mniej więcej dwie trzecie (dlatego tylko FAN_SCROLL_MAX opinii –
 * reszta jest pod linkiem). Gdy sekcja wjedzie w ekran, karty wlatują z prawej jedna po drugiej i kładą się na
 * poprzednich. Najechanie wysuwa kartę przed szereg: sąsiadki rozsuwają się na boki, a karta wychodzi do przodu.
 * Poniżej 1200 px i na ekranach dotykowych zamiast stosu siatka: ocena na całą szerokość, opinie po dwie w wierszu.
 * ------------------------------------------------------------------------------------------------------------- */
const FAN_SCROLL_MAX = 4;

/**
 * Tablet i telefon (2026-12-20): każda karta osobno dostaje data-seen, gdy jej góra minie 88% wysokości ekranu –
 * w CSS wtedy pojawia się z boku (tablet: lewa kolumna z lewej, prawa z prawej; telefon: na zmianę). Liczy się tylko
 * położenie w pionie: karty czekają przesunięte w bok, więc IntersectionObserver uznałby je za niewidoczne. Atrybut ustawiany wprost na elemencie, bez stanu Reacta.
 * Na komputerze atrybut nic nie robi (tam wlot zależy od data-in całego pola).
 */
function useCardsSeen(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const check = () => {
      frame = 0;
      const line = window.innerHeight * 0.88;
      let left = 0;
      for (const c of Array.from(el.children)) {
        if (c.hasAttribute("data-seen")) continue;
        if (c.getBoundingClientRect().top < line) c.setAttribute("data-seen", "");
        else left++;
      }
      if (!left) stop();
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    const stop = () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      stop();
      cancelAnimationFrame(frame);
    };
  }, [ref]);
}

/**
 * Siatka (tablet, 2026-12-20): profil osoby ma się zmieścić w dwóch liniach – imię i nazwisko, pod nim „rola, firma”.
 * Gdy w dwóch kolumnach którakolwiek z tych linii się nie mieści (w CSS mają white-space: nowrap, więc wystają),
 * lista dostaje data-one i opinie układają się po jednej w wierszu. Sprawdzane przy zmianie szerokości i po
 * wczytaniu fontów; poza siatką (stos na komputerze) atrybut jest zdejmowany.
 */
function useOneColumn(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let lastWidth = -1;
    const check = () => {
      el.removeAttribute("data-one");
      if (getComputedStyle(el).display !== "grid") return;
      const lines = el.querySelectorAll<HTMLElement>(".op-who strong, .op-fsMeta");
      const tooLong = Array.from(lines).some((n) => n.scrollWidth > n.clientWidth + 1);
      if (tooLong) el.setAttribute("data-one", "");
    };
    const ro = new ResizeObserver(([entry]) => {
      const w = Math.round(entry.contentRect.width);
      if (w === lastWidth) return; // tylko zmiana szerokości – zmiana wysokości to skutek samego przełączenia
      lastWidth = w;
      check();
    });
    ro.observe(el.parentElement ?? el);
    document.fonts?.ready.then(check);
    return () => ro.disconnect();
  }, [ref]);
}

export function FanScroll() {
  const field = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const shown = useInView(field);
  useCardsSeen(list);
  useOneColumn(list);
  const { value, count, source } = SECTION.rating;
  return (
    <div className="op-in i4-container">
      <Head />
      <div ref={field} className="op-fs" data-in={shown || undefined}>
        <ul ref={list} className="op-fsCards" tabIndex={0} aria-label="Opinie klientów" style={{ "--m": FAN_SCROLL_MAX } as CSSProperties}>
          <li className="op-fsCard op-fsRating" style={{ "--i": 0, "--r": "-1.5deg", "--y": "0px" } as CSSProperties}>
            <strong className="op-fsValue">{value}</strong>
            <Stars size={22} />
            <span className="op-ratingCount">
              <b>{count}</b> {source}
            </span>
            <p className="op-bNote">Średnia ocen z wizytówki Google</p>
            <AllLink label={SECTION.allSee} />
          </li>
          {OPINIONS.slice(0, FAN_SCROLL_MAX).map((o, i) => {
            const n = i + 1; // miejsce w stosie (0 – karta z oceną)
            const f = FAN[n % FAN.length];
            const r = f.r * 0.5;
            const y = f.y * 0.5;
            return (
              <li key={o.id} className="op-fsCard" style={{ "--i": n, "--r": `${r}deg`, "--y": `${y}px` } as CSSProperties}>
                {/* Na telefonie (do 640 px) zostaje tylko najważniejsze zdanie – reszta cytatu (op-fsRest)
                    chowa się w CSS. */}
                <blockquote className="op-quote">
                  <p className="op-qText">
                    „{o.title}
                    <span className="op-fsRest"> {o.text}</span>”
                  </p>
                </blockquote>
                <div className="op-person">
                  <Avatar o={o} />
                  <span className="op-who">
                    <strong>{o.name}</strong>
                    {/* rola i firma: na tablecie i komputerze w jednej linii po przecinku, na telefonie w osobnych */}
                    <span className="op-fsMeta">
                      <span>{o.role}</span>
                      <span className="op-fsSep">, </span>
                      <span>{o.company}</span>
                    </span>
                  </span>
                </div>
                <Story o={o} />
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------------------------------------------------
 * 4 · Wyróżniona. Jedna opinia naraz, bardzo dużo – czyta się jak hasło. Z prawej lista osób: kliknięcie pokazuje
 * ich opinię, a pasek pod aktywną osobą odlicza czas do następnej (zmienia się sama co 8 s, stoi, gdy kursor jest
 * nad sekcją, gdy sekcji nie widać albo gdy system prosi o ograniczenie ruchu).
 * ------------------------------------------------------------------------------------------------------------- */
export function Featured() {
  const [active, setActive] = useState(0);
  const [visible, setVisible] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const o: Opinion = OPINIONS[active];

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div className="op-in i4-container">
      <Head />
      <div ref={box} className="op-feat" data-paused={visible ? undefined : ""}>
        <figure key={o.id} className="op-featMain" aria-live="polite">
          <QuoteMark />
          <blockquote className="op-quote">
            <p className="op-qTitle">{o.title}</p>
            <p className="op-qText">{o.text}</p>
          </blockquote>
          <figcaption className="op-featCap">
            <Person o={o} />
            <Story o={o} />
          </figcaption>
        </figure>
        <aside className="op-featSide">
          <ul className="op-featList" aria-label="Wybierz opinię">
            {OPINIONS.map((q, i) => (
              <li key={q.id}>
                <button type="button" className="op-featBtn" aria-pressed={i === active} onClick={() => setActive(i)}>
                  <Avatar o={q} />
                  <span className="op-who">
                    <strong>{q.name}</strong>
                    <span>{q.company}</span>
                  </span>
                  {i === active && (
                    <i className="op-featBar" aria-hidden="true" onAnimationEnd={() => setActive((a) => (a + 1) % OPINIONS.length)} />
                  )}
                </button>
              </li>
            ))}
          </ul>
          <Rating />
        </aside>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------------------------------------------------
 * 5 · Ściana. Dwa rzędy kart płyną powoli w przeciwne strony przez całą szerokość ekranu (brzegi wygaszone);
 * najechanie zatrzymuje rząd, żeby spokojnie przeczytać. Pod spodem ocena z Google i link do wszystkich opinii.
 * Przy ograniczeniu ruchu rzędy stoją i przewija się je w bok.
 * ------------------------------------------------------------------------------------------------------------- */
function WallCard({ o }: { o: Opinion }) {
  return (
    <li className="op-wCard">
      <Stars size={14} />
      <Quote o={o} />
      <Person o={o} />
    </li>
  );
}

function WallRow({ items, reverse = false }: { items: Opinion[]; reverse?: boolean }) {
  return (
    <div className="op-wRow" data-reverse={reverse || undefined} tabIndex={0} aria-label="Opinie klientów">
      <div className="op-wMove">
        <ul className="op-wGroup">
          {items.map((o) => (
            <WallCard key={o.id} o={o} />
          ))}
        </ul>
        {/* Druga kopia – żeby rząd płynął bez przerwy; czytnik ekranu jej nie czyta. */}
        <ul className="op-wGroup" aria-hidden="true">
          {items.map((o) => (
            <WallCard key={o.id} o={o} />
          ))}
        </ul>
      </div>
    </div>
  );
}

export function Wall() {
  const second = [...OPINIONS.slice(3), ...OPINIONS.slice(0, 3)];
  return (
    <>
      <div className="op-in i4-container">
        <Head />
      </div>
      <div className="op-wall">
        <WallRow items={OPINIONS} />
        <WallRow items={second} reverse />
      </div>
      <div className="op-wallFoot i4-container">
        <Rating />
        <AllLink />
      </div>
    </>
  );
}
