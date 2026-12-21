"use client";

import { useEffect, useRef } from "react";
import { TEAM_MEMBERS } from "./data";

/** Odstęp (px) między podpisem a „Zobacz szczegóły”, gdy liczymy, czy karta się mieści. */
const INFO_GAP = 28;

function LinkedInIcon() {
  return (
    <svg width={16} height={16} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M19 3A2 2 0 0 1 21 5v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}

/**
 * Wariant 8 · Paski zespołu.
 * Cztery szare pionowe paski ze zdjęciami. Po najechaniu (albo fokusie klawiaturą) pasek nabiera koloru
 * na niebieskim tle i – tylko gdy jest za wąski na podpis – rozszerza się kosztem pozostałych.
 * Na dole: imię i nazwisko z rolą po lewej, „Zobacz szczegóły” z linkiem do LinkedIna po prawej.
 */
export function VariantStrips() {
  const trackRef = useRef<HTMLUListElement>(null);

  // Ile ma urosnąć otwarty pasek (flex-grow), żeby zmieścił się najdłuższy podpis; 1 = mieści się bez rozwijania.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const n = TEAM_MEMBERS.length;
    const update = () => {
      // Szerokość potrzebna na najdłuższy podpis: imię/rola + „Zobacz szczegóły” + marginesy karty.
      let need = 0;
      track.querySelectorAll<HTMLElement>(".on-stInfo").forEach((info) => {
        const who = info.querySelector<HTMLElement>(".on-stWho");
        const link = info.querySelector<HTMLElement>(".on-stLink");
        const pad = parseFloat(getComputedStyle(info).paddingLeft) || 0;
        need = Math.max(need, (who?.scrollWidth ?? 0) + (link?.offsetWidth ?? 0) + INFO_GAP + 2 * pad);
      });
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      const avail = track.clientWidth - gap * (n - 1);
      const base = avail / n;
      const grow = base >= need || avail <= need ? 1 : ((n - 1) * need) / (avail - need);
      track.style.setProperty("--st-open-grow", grow.toFixed(3));
      track.dataset.expands = grow > 1 ? "true" : "false";
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(track);
    document.fonts?.ready.then(update); // po wczytaniu fontów tekst ma docelową szerokość
    return () => ro.disconnect();
  }, []);

  return (
    <article className="i4-container on-st">
      <header className="on-stHead" data-head>
        <h2 className="on-stTitle">Zespół K3Flow</h2>
        <p className="on-stLead">
          Cztery osoby, które projektują, programują i wdrażają – bez pośredników po drodze.
        </p>
      </header>

      <ul ref={trackRef} className="on-stTrack" aria-label="Członkowie zespołu K3Flow">
        {TEAM_MEMBERS.map((m) => (
          <li key={m.id} className="on-stCard" data-member={m.id}>
            {/* eslint-disable-next-line @next/next/no-img-element -- podgląd wariantu, jak w pozostałych wariantach O nas */}
            <img className="on-stPhoto" src={m.cutoutPhoto ?? m.photo} alt={m.alt} draggable={false} />

            <div className="on-stInfo">
              <div className="on-stWho">
                <h3 className="on-stName">{m.fullName}</h3>
                <p className="on-stRole">{m.role}</p>
              </div>
              <a
                className="on-stLink"
                href={m.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Zobacz szczegóły na LinkedInie – ${m.fullName}, ${m.role}`}
              >
                <span className="on-stLinkText">Zobacz szczegóły</span>
                <span className="on-stLinkIcon">
                  <LinkedInIcon />
                </span>
              </a>
            </div>
          </li>
        ))}
      </ul>
    </article>
  );
}
