import { SECTION, initials, type Opinion } from "./data";

/** Nagłówek sekcji – jak w „Usługach” i „Realizacjach” (tytuł z lewej, wstęp z prawej, wejście „Odsłonięcie”). */
export function Head() {
  return (
    <header className="op-head" data-head>
      <h2 id="op-title" className="op-title">
        {SECTION.title}
      </h2>
      <p className="op-lead">{SECTION.lead}</p>
    </header>
  );
}

/** Kółko z inicjałami – zastępnik zdjęcia osoby (kolor z data.ts). */
export function Avatar({ o }: { o: Opinion }) {
  return (
    <span className="op-avatar" aria-hidden="true" style={{ background: o.color, color: o.ink }}>
      {initials(o.name)}
    </span>
  );
}
