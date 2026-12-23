import { CtaButton } from "@/components/iteracja4/CtaButton";
import { TEAM_MEMBERS } from "./data";

/** Dokąd prowadzi karta „Zobacz więcej o zespole” (na razie podstrona O nas). */
const TEAM_MORE_HREF = "/o-nas";

function LinkedInIcon() {
  return (
    <svg width={15} height={15} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M19 3A2 2 0 0 1 21 5v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}

/**
 * Sekcja „O nas” (siatka zespołu, 2026-12-21) – ta sama na „/” i w podglądzie /o-nas.
 * Siatka 3×2: pierwsza karta to tytuł „Zespół K3Flow” z krótkim wstępem, potem cztery osoby
 * (zdjęcie na szarym studyjnym tle, pod nim imię, rola i LinkedIn), a na końcu karta „Więcej o zespole”.
 * Po najechaniu szare tło za osobą przechodzi w niebieski gradient z ziarnem i małą białą poświatą (.on-tgGlow w onas.css).
 */
export function OnasSection() {
  return (
    <section id="o-nas" className="on-section" aria-label="O nas">
      <article className="i4-container on-tg">
        <ul className="on-tgGrid" aria-label="Zespół K3Flow">
          <li className="on-tgIntro">
            <div data-head>
              <h2 className="on-tgTitle">Zespół K3Flow</h2>
              <p className="on-tgLead">
                Cztery osoby, które projektują, programują i wdrażają. Rozmawiasz bezpośrednio z nami – bez handlowców
                i pośredników po drodze.
              </p>
            </div>
          </li>

          {TEAM_MEMBERS.map((m) => (
            <li key={m.id} className="on-tgCard" data-member={m.id}>
              <div className="on-tgPhotoBox">
                <span className="on-tgGlow" aria-hidden="true" />
                {/* eslint-disable-next-line @next/next/no-img-element -- lokalne zdjęcie, na etapie projektu bez next/image */}
                <img className="on-tgPhoto" src={m.cutoutPhoto ?? m.photo} alt={m.alt} draggable={false} />
              </div>
              <div className="on-tgCaption">
                <div className="on-tgWho">
                  <h3 className="on-tgName">{m.fullName}</h3>
                  <p className="on-tgRole">{m.role}</p>
                </div>
                <a
                  className="on-tgLinkedIn"
                  href={m.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`LinkedIn – ${m.fullName}, ${m.role}`}
                >
                  <LinkedInIcon />
                </a>
              </div>
            </li>
          ))}

          <li className="on-tgMore">
            <p className="on-tgMoreTitle">Chcesz wiedzieć, jak pracujemy?</p>
            <p className="on-tgMoreText">Poznaj nasze podejście, zasady współpracy i to, kto za co odpowiada.</p>
            <CtaButton href={TEAM_MORE_HREF} label="Więcej o zespole" size="page" tone="light" />
          </li>
        </ul>
      </article>
    </section>
  );
}
