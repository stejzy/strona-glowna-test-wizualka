"use client";

import { useState } from "react";
import "./gallery.css";

const options = [
  { id: "c1", label: "Mniejszy" },
  { id: "c2", label: "Niebieski" },
  { id: "c3", label: "Czarny" },
];

export function MobileComparison() {
  const [active, setActive] = useState("c1");
  return (
    <main className="i4-gallery" aria-label="Porównanie układów mobilnych K3Flow">
      <div className="i4-switcher" role="group" aria-label="Układ mobilny">
        {options.map(({ id, label }) => (
          <button type="button" key={id} aria-pressed={active === id}
            aria-controls={id} onClick={() => setActive(id)}>
            <b>{id.toUpperCase()}</b> {label}
          </button>
        ))}
      </div>
      {options.map(({ id, label }) => (
        <figure id={id} key={id} className="i4-phone" data-active={active === id}>
          <figcaption><b>{id.toUpperCase()}</b> {label}</figcaption>
          <iframe title={`K3Flow – układ ${id.toUpperCase()}, ${label}`}
            src={`/iteracja4/mobilka/${id}`} loading="lazy" />
        </figure>
      ))}
    </main>
  );
}
