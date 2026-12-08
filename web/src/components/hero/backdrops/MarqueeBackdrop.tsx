const ROWS = [
  {
    words: ["Strony internetowe", "Sklepy", "Systemy rezerwacji", "Asystenci AI", "Automatyzacje"],
    pos: "top-[13%]",
    dir: "left",
    dur: 90,
  },
  {
    words: ["Rozmowa", "Projekt", "Wdrożenie", "Wsparcie", "Inżynieria"],
    pos: "bottom-[16%]",
    dir: "right",
    dur: 110,
  },
] as const;

/** Jeden przebieg napisów; renderujemy go dwa razy obok siebie, żeby pętla była bez szwu. */
function Run({ words }: { words: readonly string[] }) {
  return (
    <span className="flex flex-none items-center">
      {words.map((w) => (
        <span key={w} className="flex items-center">
          <span className="px-[0.18em] text-transparent [-webkit-text-stroke:1.5px_rgba(17,17,17,0.14)]">{w}</span>
          <span className="mx-[0.12em] inline-block size-[0.12em] rounded-full bg-orange/70" />
        </span>
      ))}
    </span>
  );
}

/**
 * F · Taśma usług: wielkie, obrysowane, ledwo widoczne napisy z usługami (góra) i etapami pracy (dół),
 * przesuwające się bardzo wolno w przeciwnych kierunkach za tytułem.
 */
export function MarqueeBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 select-none overflow-hidden">
      <style>{`@keyframes mq-left{from{transform:translateX(0)}to{transform:translateX(-50%)}}
@keyframes mq-right{from{transform:translateX(-50%)}to{transform:translateX(0)}}
@media (prefers-reduced-motion:reduce){.mq-track{animation:none !important}}`}</style>
      {ROWS.map((row) => (
        <div key={row.pos} className={`absolute inset-x-0 ${row.pos}`}>
          <div
            className="mq-track flex w-max whitespace-nowrap text-[clamp(80px,11vw,170px)] font-black uppercase leading-none [font-stretch:62%]"
            style={{ animation: `mq-${row.dir} ${row.dur}s linear infinite` }}
          >
            <Run words={row.words} />
            <Run words={row.words} />
          </div>
        </div>
      ))}
    </div>
  );
}
