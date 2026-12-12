import type { CSSProperties } from "react";

/**
 * Napis przycisku pod hover „Kurtyna i rolka” (klasa i4-roll na przycisku, iteracja4.css): dwa wiersze liter w jednej
 * komórce – A w spoczynku, B wjeżdża od dołu. --i – numer litery, --n – ostatni numer (rozrzut opóźnień nie zależy od
 * długości napisu). Czytniki ekranu dostają cały napis (i4-sr).
 */
function Letters({ text }: { text: string }) {
  const chars = Array.from(text);
  const n = Math.max(1, chars.length - 1);
  return chars.map((ch, i) => (
    <span key={i} className="i4-ch" style={{ "--i": i, "--n": n } as CSSProperties}>
      {ch === " " ? "\u00a0" : ch}
    </span>
  ));
}

export function RollLabel({ text }: { text: string }) {
  return (
    <>
      <span className="i4-ctaLabel" aria-hidden="true">
        <span className="i4-ctaRow i4-ctaRowA">
          <Letters text={text} />
        </span>
        <span className="i4-ctaRow i4-ctaRowB">
          <Letters text={text} />
        </span>
      </span>
      <span className="i4-sr">{text}</span>
    </>
  );
}
