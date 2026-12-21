"use client";

import { NUMBERS, useNumbers } from "./wariant";

/** Pasek wariantów – tylko w podglądzie /proces. */
export function VariantBar() {
  const numbers = useNumbers();
  return (
    <aside className="jd-bar" aria-label="Warianty sekcji">
      <div className="jd-barGroup" role="group" aria-label="Cyfry przy etapach">
        <span className="jd-barLabel">Cyfry</span>
        {NUMBERS.options.map(o => (
          <button key={o.id} type="button" className="jd-barBtn" aria-pressed={o.id === numbers} onClick={() => NUMBERS.write(o.id)}>
            {o.name}
          </button>
        ))}
      </div>
    </aside>
  );
}
