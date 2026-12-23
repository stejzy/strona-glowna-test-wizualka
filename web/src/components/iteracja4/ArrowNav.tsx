import { CtaArrow } from "./CtaButton";

/**
 * Para przycisków „poprzedni / następny” (2026-12-21) – jeden wzór dla przechodzenia między elementami
 * (pytania w FAQ, opinie w karuzeli, realizacje). Same strzałki bez tła i napisu, na hover niebieskie i przesuwają się
 * w swoją stronę; opis dla czytnika ekranu w aria-label („Poprzednie pytanie”…). Strzałka ta sama co w całym systemie
 * (CtaArrow). Style: iteracja4.css, „Przyciski strzałek”. `tone` – „inverse” na ciemnym tle, bez niego na jasnym.
 * `canPrev`/`canNext` = false – przycisk wyszarzony.
 */
export function ArrowNav({
  onPrev,
  onNext,
  canPrev = true,
  canNext = true,
  label = "",
  tone,
  className,
}: {
  onPrev: () => void;
  onNext: () => void;
  canPrev?: boolean;
  canNext?: boolean;
  /** Dopisek do opisu przycisków, np. „pytanie” → „Poprzednie pytanie”. */
  label?: string;
  tone?: "inverse";
  className?: string;
}) {
  const suffix = label ? ` ${label}` : "";
  return (
    <div className={className ? `i4-arrowNav ${className}` : "i4-arrowNav"} data-tone={tone}>
      <button type="button" className="i4-arrowBtn" data-dir="prev" onClick={onPrev} disabled={!canPrev} aria-label={`Poprzednie${suffix}`}>
        <CtaArrow size={20} back />
      </button>
      <button type="button" className="i4-arrowBtn" data-dir="next" onClick={onNext} disabled={!canNext} aria-label={`Następne${suffix}`}>
        <CtaArrow size={20} />
      </button>
    </div>
  );
}
