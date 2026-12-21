import { STEPS } from "./steps";

/** Numer, tytuł i jedno zdanie etapu w układzie na telefon i tablet. */
export function StepText({ index }: { index: number }) {
  return (
    <div className="jd-mText">
      <h3 className="jd-mTitle">
        <span className="jd-num" aria-hidden="true">
          {String(index + 1).padStart(2, "0")}
        </span>
        {STEPS[index].title}
      </h3>
      <p>{STEPS[index].short}</p>
    </div>
  );
}
