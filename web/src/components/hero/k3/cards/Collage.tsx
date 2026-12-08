import type { CSSProperties } from "react";
import { WORKS } from "./data";
import { WorkCard } from "./WorkCard";

/*
 * 9 · Kolaż – karty różnej wielkości rozrzucone jak na stole / moodboardzie, lekko przekrzywione,
 * nachodzą na siebie tylko brzegami. Każda powoli unosi się i opada (inne tempo), pod kursorem wychodzi na wierzch
 * i lekko rośnie. Wejście: wsuwają się z prawego górnego rogu.
 * Układ w jednostce --u = min(1cqw, 1/66 wysokości) – kompozycja 100u × 66u, wyśrodkowana w polu, więc proporcje
 * zostają te same przy każdym rozmiarze ekranu. x, y, w w u; r = przechylenie w stopniach.
 */

const SPOTS = [
  { x: 3, y: 4, w: 44, r: -3, z: 3 },
  { x: 52, y: 0, w: 36, r: 4, z: 2 },
  { x: 56, y: 31, w: 41, r: -2, z: 4 },
  { x: 1, y: 38, w: 34, r: 3, z: 2 },
  { x: 31, y: 27, w: 30, r: -5, z: 5 },
];

export function CardCollage() {
  return (
    <div className="absolute inset-0 [container-type:size]" style={{ "--u": "min(1cqw, calc(100cqh / 66))" } as CSSProperties}>
      <ul aria-label="Realizacje" className="m-0 list-none p-0">
        {WORKS.map((w, i) => {
          const s = SPOTS[i];
          return (
            <li
              key={w.t}
              className="group/card absolute transition-[scale] duration-300 ease-out hover:z-10 hover:scale-[1.04]"
              style={{
                left: `calc((100cqw - 100 * var(--u)) / 2 + ${s.x} * var(--u))`,
                top: `calc((100cqh - 66 * var(--u)) / 2 + ${s.y} * var(--u))`,
                width: `calc(${s.w} * var(--u))`,
                rotate: `${s.r}deg`,
                zIndex: s.z,
              }}
            >
              <div className="k3-bob" style={{ animationDuration: `${5 + i * 0.7}s`, animationDelay: `-${i * 1.3}s` }}>
                <WorkCard work={w} priority={i === 0} className="k3-card-in" style={{ "--i": i } as CSSProperties} />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
