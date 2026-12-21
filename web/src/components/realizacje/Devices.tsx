import type { CSSProperties } from "react";
import type { Kind, Project } from "./data";
import type { SwitchLook } from "./parts";

/** Kolory realizacji jako zmienne CSS (--rz-c – kolor, --rz-on – tekst na nim). */
export const tone = (p: Project) => ({ "--rz-c": p.color, "--rz-on": p.ink }) as CSSProperties;

/**
 * Zastępnik zrzutu ekranu: szkic strony w kolorze realizacji – na laptopie w oknie przeglądarki (pasek z adresem),
 * pod spodem menu, duży blok na górze i treść. Układ treści zależy od rodzaju: strona (trzy kafle), sklep
 * (siatka produktów), aplikacja (kalendarz).
 */
function Screen({ kind, phone = false }: { kind: Kind; phone?: boolean }) {
  return (
    <div className="rz-screen" data-kind={kind} data-phone={phone || undefined}>
      {!phone && (
        <div className="rz-sChrome">
          <i /> <i /> <i />
          <b />
        </div>
      )}
      <div className="rz-sPage">
        <div className="rz-sNav">
          <i className="rz-sLogo" />
          {!phone && (
            <>
              <i /> <i /> <i />
            </>
          )}
          <i className="rz-sBtn" />
        </div>
        {kind === "app" ? (
          <div className="rz-sApp">
            {!phone && <div className="rz-sSide" />}
            <div className="rz-sCal">
              {Array.from({ length: phone ? 8 : 15 }, (_, i) => (
                <i key={i} data-on={i % 4 === 1 || i % 7 === 3 || undefined} />
              ))}
            </div>
          </div>
        ) : (
          <>
            <div className="rz-sHero">
              <i className="rz-sH1" />
              <i className="rz-sH2" />
              <i className="rz-sPill" />
            </div>
            <div className="rz-sGrid" data-n={kind === "shop" ? (phone ? 4 : 8) : phone ? 2 : 3}>
              {Array.from({ length: kind === "shop" ? (phone ? 4 : 8) : phone ? 2 : 3 }, (_, i) => (
                <i key={i} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/** Podpis zastępnika: „Miejsce na zrzut ekranu”. */
export function ShotTag({ className }: { className?: string }) {
  return (
    <span className={className ? `rz-shotTag ${className}` : "rz-shotTag"}>
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="3" />
        <circle cx="9" cy="9" r="2" />
        <path d="m21 15-5-5L5 21" />
      </svg>
      Miejsce na zrzut ekranu
    </span>
  );
}

/**
 * Makieta: laptop z ekranem realizacji i telefon na jego prawym rogu. Rozmiar bierze z szerokości rodzica
 * (jednostki cqw), więc ta sama makieta pasuje do dużej karty i do małego kafla. Wygląd urządzeń (kontur albo
 * MacBook i iPhone) wybiera atrybut data-dev sekcji – realizacje.css.
 */
export function Devices({ project, label = true }: { project: Project; label?: boolean }) {
  return (
    <div className="rz-devices" style={tone(project)} aria-hidden="true">
      <div className="rz-laptop">
        <div className="rz-lid">
          <span className="rz-cam" />
          <Screen kind={project.kind} />
        </div>
        <div className="rz-base">
          <span className="rz-notch" />
        </div>
      </div>
      <div className="rz-phone">
        <span className="rz-island" />
        <Screen kind={project.kind} phone />
      </div>
      {label && <ShotTag />}
    </div>
  );
}

/**
 * Scena (2026-12-19): urządzenia stoją, przełączają się tylko ekrany – jak przełączanie aplikacji.
 * - Laptop: jak Cmd+Tab w macOS – na środku ekranu pojawia się pasek z ikonami realizacji, podświetlenie skacze na
 *   wybraną, a po puszczeniu okno wybranej realizacji wychodzi na wierzch.
 * - Telefon: jak przełącznik aplikacji w iPhonie – ekran zmniejsza się do karty, karty przesuwają się w bok do
 *   wybranej, a ta powiększa się z powrotem na cały ekran.
 * - `look="win"` (2026-12-20): laptop jak Alt+Tab w Windows 11 – na środku ekranu ciemny panel z miniaturami okien
 *   (ikona i nazwa nad każdą), wybraną otacza biała ramka, a po puszczeniu jej okno wychodzi na wierzch jak
 *   w Windows (lekko z dołu i z pomniejszenia). Telefon przełącza się tak samo jak przy macOS.
 * `active` – wybrana realizacja (pasek i karty telefonu idą za nią od razu), `win` – okno na wierzchu laptopa
 * (zmienia się dopiero po przełączeniu), `switching` – trwa przełączanie (pasek widoczny, karty zmniejszone).
 */
export function SwitchDevices({
  projects,
  active,
  win,
  switching,
  look = "mac",
}: {
  projects: Project[];
  active: number;
  win: number;
  switching: boolean;
  look?: SwitchLook;
}) {
  return (
    <div className="rz-devices" data-switching={switching || undefined} data-look={look} aria-hidden="true">
      <div className="rz-laptop">
        <div className="rz-lid">
          <span className="rz-cam" />
          <div className="rz-wins">
            {projects.map((q, i) => (
              <div key={q.id} className="rz-win" style={tone(q)} data-on={i === win || undefined}>
                <Screen kind={q.kind} />
              </div>
            ))}
            {look === "win" ? (
              <div className="rz-alttab">
                <ul className="rz-alttabBar" style={{ "--n": projects.length } as CSSProperties}>
                  {projects.map((q, i) => (
                    <li key={q.id} style={tone(q)} data-on={i === active || undefined}>
                      <span className="rz-alttabTitle">
                        <i>{q.client.charAt(0)}</i>
                        <span>{q.client}</span>
                      </span>
                      <span className="rz-alttabThumb">
                        <Screen kind={q.kind} />
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="rz-cmdtab">
                <ul className="rz-cmdtabBar" style={{ "--n": projects.length } as CSSProperties}>
                  {projects.map((q, i) => (
                    <li key={q.id} style={tone(q)} data-on={i === active || undefined}>
                      <i>{q.client.charAt(0)}</i>
                      <span>{q.client}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
        <div className="rz-base">
          <span className="rz-notch" />
        </div>
      </div>
      <div className="rz-phone">
        <span className="rz-island" />
        <div className="rz-pView">
          <div className="rz-pZoom">
            <div className="rz-pStrip" style={{ "--k": active } as CSSProperties}>
              {projects.map((q) => (
                <div key={q.id} className="rz-pCard" style={tone(q)}>
                  <Screen kind={q.kind} phone />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
