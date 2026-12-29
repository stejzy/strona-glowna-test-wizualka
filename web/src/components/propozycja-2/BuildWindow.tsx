import type { CSSProperties, ReactNode } from "react";
import { Icon, type IconName } from "./icons";

/**
 * Okno, w którym te same klocki układają się w stronę, sklep i aplikację (2026-12-23). Każdy klocek ma trzy położenia
 * (x, y, szerokość, wysokość w % pola strony) i do trzech „twarzy”; faza zmienia zmienne CSS, a przejazd robi
 * transition (propozycja-2.css, .p2-block). Rozmiary w em, gdzie 1em = 1 % szerokości sceny – rysunek skaluje się cały.
 * Telefon obok pokazuje to samo oczami klienta. Całość to rysunek (aria-hidden), treść jest w liście obok.
 */
type Box = [x: number, y: number, w: number, h: number];

const EVENTS = ["Strzyżenie", "Koloryzacja", "Modelowanie", "Baleyage", "Strzyżenie", "Pielęgnacja"];
const PRODUCTS: [name: string, price: string, tone: string][] = [
  ["Brazylia", "42 zł", "#0a6aff"],
  ["Etiopia", "48 zł", "#0b0f19"],
  ["Kolumbia", "45 zł", "#4db8c4"],
  ["Kenia", "52 zł", "#001dd5"],
  ["Gwatemala", "46 zł", "#4b5363"],
  ["Zestaw", "120 zł", "#0a6aff"],
];
const SERVICES: [icon: IconName, name: string, time: string][] = [
  ["user", "Terapia manualna", "50 min"],
  ["support", "Masaż leczniczy", "45 min"],
  ["bolt", "Rehabilitacja", "60 min"],
];

/** Torebka kawy – rysunek produktu w sklepie. */
function Bag({ tone }: { tone: string }) {
  return (
    <svg className="p2-bag" viewBox="0 0 60 76" aria-hidden="true">
      <path d="M12 12h36l4 56a5 5 0 0 1-5 5H13a5 5 0 0 1-5-5l4-56Z" fill={tone} />
      <path d="M12 12h36V6a3 3 0 0 0-3-3H15a3 3 0 0 0-3 3v6Z" fill={tone} opacity="0.72" />
      <rect x="17" y="30" width="26" height="24" rx="3" fill="#fff" />
      <path d="M22 37h16M22 42h16M22 47h9" stroke={tone} strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

const Product = ({ i }: { i: number }) => {
  const [name, price, tone] = PRODUCTS[i];
  return (
    <div className="p2-face p2-product" data-f="1">
      <Bag tone={tone} />
      <div>
        <strong>{name}</strong>
        <span>{price}</span>
      </div>
      <i className="p2-add">
        <Icon name="plus" size="100%" />
      </i>
    </div>
  );
};

const Event = ({ i, hour }: { i: number; hour: string }) => (
  <div className="p2-face p2-event" data-f="2">
    <strong>{EVENTS[i]}</strong>
    <span>{hour}</span>
  </div>
);

const Tile = ({ i }: { i: number }) => {
  const [icon, name, time] = SERVICES[i];
  return (
    <div className="p2-face p2-tile" data-f="0">
      <span className="p2-tileIcon">
        <Icon name={icon} size="100%" />
      </span>
      <strong>{name}</strong>
      <span>{time}</span>
    </div>
  );
};

/** Klocki: położenie w każdej fazie [strona, sklep, aplikacja], tło w każdej fazie i zawartość. */
const BLOCKS: { id: string; at: [Box, Box, Box]; bg: [string, string, string]; hide?: number; body: ReactNode }[] = [
  {
    id: "lead",
    at: [[0, 0, 58, 52], [0, 0, 100, 22.5], [0, 0, 18, 100]],
    bg: ["linear-gradient(140deg, #3b8bff, #0a5be0)", "linear-gradient(100deg, #0b0f19, #27324a)", "#eef3fb"],
    body: (
      <>
        <div className="p2-face p2-siteHero" data-f="0">
          <strong>
            Wróć do formy
            <br />
            bez bólu.
          </strong>
          <span>Gabinet fizjoterapii blisko Ciebie</span>
        </div>
        <div className="p2-face p2-shopHero" data-f="1">
          <strong>Świeżo palona kawa</strong>
          <span>Wysyłka w 24 godziny</span>
        </div>
        <div className="p2-face p2-side" data-f="2">
          {(["calendar", "user", "bell", "sliders"] as const).map((n, i) => (
            <i key={n} data-on={i === 0 || undefined}>
              <Icon name={n} size="100%" />
            </i>
          ))}
        </div>
      </>
    ),
  },
  {
    id: "b1",
    at: [[60, 0, 40, 52], [0, 25, 31.9, 36.2], [21, 12, 14.8, 27]],
    bg: ["linear-gradient(160deg, #d8e8ff, #9cc8ff)", "#f1f5fb", "#0a6aff"],
    body: (
      <>
        <div className="p2-face p2-pic" data-f="0">
          <svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMax slice">
            <circle cx="142" cy="58" r="30" fill="#fff" />
            <path d="M-10 170c40-60 78-64 112-30s70 26 110-18v90H-10Z" fill="#5fa2ff" />
            <path d="M-10 190c50-44 92-40 128-14s60 14 94-10v50H-10Z" fill="#0a6aff" />
            <path d="M62 176c-4-30 2-52 22-66 6 24-2 48-22 66Z" fill="#0b3f9e" />
            <path d="M60 178c-14-14-32-20-48-16 6 14 24 22 48 16Z" fill="#0b3f9e" opacity="0.75" />
          </svg>
        </div>
        <Product i={0} />
        <Event i={0} hour="9:00" />
      </>
    ),
  },
  {
    id: "b2",
    at: [[0, 55, 31.9, 45], [34.05, 25, 31.9, 36.2], [37.05, 30, 14.8, 21]],
    bg: ["#f1f5fb", "#f1f5fb", "#cfe0ff"],
    body: (
      <>
        <Tile i={0} />
        <Product i={1} />
        <Event i={1} hour="10:30" />
      </>
    ),
  },
  {
    id: "b3",
    at: [[34.05, 55, 31.9, 45], [68.1, 25, 31.9, 36.2], [53.1, 12, 14.8, 33]],
    bg: ["#f1f5fb", "#f1f5fb", "#0b0f19"],
    body: (
      <>
        <Tile i={1} />
        <Product i={2} />
        <Event i={2} hour="9:00" />
      </>
    ),
  },
  {
    id: "b4",
    at: [[68.1, 55, 31.9, 45], [0, 63.8, 31.9, 36.2], [21, 43, 14.8, 32]],
    bg: ["#f1f5fb", "#f1f5fb", "#bfeef2"],
    body: (
      <>
        <Tile i={2} />
        <Product i={3} />
        <Event i={3} hour="12:00" />
      </>
    ),
  },
  {
    id: "b5",
    at: [[34.05, 55, 31.9, 45], [34.05, 63.8, 31.9, 36.2], [69.15, 18, 14.8, 25]],
    bg: ["#f1f5fb", "#f1f5fb", "#cfe0ff"],
    hide: 0,
    body: (
      <>
        <Product i={4} />
        <Event i={4} hour="9:30" />
      </>
    ),
  },
  {
    id: "b6",
    at: [[68.1, 55, 31.9, 45], [68.1, 63.8, 31.9, 36.2], [85.2, 12, 14.8, 22]],
    bg: ["#f1f5fb", "#f1f5fb", "#0a6aff"],
    hide: 0,
    body: (
      <>
        <Product i={5} />
        <Event i={5} hour="9:00" />
      </>
    ),
  },
  {
    // Przycisk „Umów wizytę” → koszyk → świeża rezerwacja w kalendarzu: to samo działanie klienta w trzech miejscach.
    id: "act",
    at: [[3.6, 36, 23, 10.5], [67, 5.2, 30, 12], [53.1, 53, 30.85, 17]],
    bg: ["#ffffff", "#ffffff", "#0a6aff"],
    body: (
      <>
        <div className="p2-face p2-pill" data-f="0">
          Umów wizytę
        </div>
        <div className="p2-face p2-pill" data-f="1">
          <Icon name="shop" size="1.5em" /> W koszyku: 2
        </div>
        <div className="p2-face p2-event p2-fresh" data-f="2">
          <strong>Nowa rezerwacja</strong>
          <span>Anna, 17:30</span>
        </div>
      </>
    ),
  },
];

const SITES = [
  { url: "twojafirma.pl", name: "Gabinet" },
  { url: "sklep.twojafirma.pl", name: "Palarnia" },
  { url: "rezerwacje.twojafirma.pl", name: "Salon" },
];
const DAYS = ["Pon", "Wt", "Śr", "Czw", "Pt"];

function boxVars(b: (typeof BLOCKS)[number], phase: number, i: number): CSSProperties {
  const [x, y, w, h] = b.at[phase];
  return {
    left: `${x}%`,
    top: `${y}%`,
    width: `${w}%`,
    height: `${h}%`,
    "--bg": b.bg[phase],
    "--n": i,
    opacity: b.hide === phase ? 0 : 1,
  } as CSSProperties;
}

export function BuildWindow({ phase }: { phase: number }) {
  return (
    <div className="p2-stage" data-phase={phase} aria-hidden="true">
      <span className="p2-stageGlow" />
      <div className="p2-win">
        <div className="p2-chrome">
          <i />
          <i />
          <i />
          <div className="p2-url">
            {SITES.map((s, i) => (
              <span key={s.url} data-on={i === phase || undefined}>
                {s.url}
              </span>
            ))}
          </div>
        </div>
        <div className="p2-siteNav">
          <b />
          <div className="p2-siteName">
            {SITES.map((s, i) => (
              <span key={s.name} data-on={i === phase || undefined}>
                {s.name}
              </span>
            ))}
          </div>
          <u />
          <u />
          <u />
        </div>
        <div className="p2-field">
          <div className="p2-days">
            {DAYS.map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>
          {BLOCKS.map((b, i) => (
            <div key={b.id} className="p2-block" data-block={b.id} style={boxVars(b, phase, i)}>
              {/* Tło każdej fazy osobno – gradienty nie mają przejścia, więc się przenikają. */}
              {b.bg.map((bg, f) => (
                <span key={f} className="p2-blockBg" data-on={f === phase || undefined} style={{ background: bg }} />
              ))}
              {b.body}
            </div>
          ))}
        </div>
      </div>

      <div className="p2-tel">
        <span className="p2-telIsland" />
        <div className="p2-telScreen" data-on={phase === 0 || undefined}>
          <span className="p2-telIcon">
            <Icon name="calendar" size="100%" />
          </span>
          <strong>Umów wizytę</strong>
          <span>Wolne dziś: 15:00</span>
          <b className="p2-telBtn">Zadzwoń</b>
        </div>
        <div className="p2-telScreen" data-on={phase === 1 || undefined}>
          <span className="p2-telIcon" data-ok="">
            <Icon name="check" size="100%" />
          </span>
          <strong>Zapłacono</strong>
          <span>Paczka już w drodze</span>
          <b className="p2-telBtn">Śledź paczkę</b>
        </div>
        <div className="p2-telScreen" data-on={phase === 2 || undefined}>
          <span className="p2-telIcon" data-ok="">
            <Icon name="check" size="100%" />
          </span>
          <strong>Do zobaczenia</strong>
          <span>Czwartek, 17:30</span>
          <b className="p2-telBtn">Dodaj do kalendarza</b>
        </div>
      </div>
    </div>
  );
}
