"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowNav } from "@/components/iteracja4/ArrowNav";
import { CtaArrow } from "@/components/iteracja4/CtaButton";
import { AgencyWordmark, MARK_PATH } from "@/components/iteracja4/Logo";
import { CONTACT } from "@/components/kontakt/data";
import { Back, Close, dateKey, dateLabel, time } from "./shared";
import type { View } from "./types";
import "./panel.css";

const WEEK = ["niedz.", "pon.", "wt.", "śr.", "czw.", "pt.", "sob."];
const MONTH = ["sty", "lut", "mar", "kwi", "maj", "cze", "lip", "sie", "wrz", "paź", "lis", "gru"];
const VISIBLE = 5;

/** Jedna oś z samymi wolnymi dniami. Zmiana miesiąca nie wymaga zmiany widoku. */
function DayRail({ slots, slot, choose, busy }: View) {
  const [picked, setPicked] = useState(slot ? dateKey(slot) : "");
  const touch = useRef<{ x: number; y: number } | null>(null);
  const rail = useRef<HTMLDivElement>(null);
  const focusDay = useRef(false);
  const days = new Map<string, string[]>();
  for (const iso of slots) {
    const key = dateKey(iso);
    if (!days.has(key)) days.set(key, []);
    days.get(key)!.push(iso);
  }
  const dates = [...days.keys()];
  const selected = Math.max(0, dates.indexOf(picked));
  const hours = days.get(dates[selected])!;
  // Ostatni odcinek może zachodzić na pierwszy. Kliknięcie dnia na styku
  // zmienia wyłącznie listę godzin, bez skoku na poprzedni odcinek.
  const [start, setStart] = useState(() => Math.floor(selected / VISIBLE) * VISIBLE);
  const last = Math.max(0, dates.length - VISIBLE);
  const offset = Math.min(last, selected, Math.max(start, selected - VISIBLE + 1));
  // Po zmianie odcinka przycisk nawigacji staje się nieaktywny. Przenieś
  // fokus na dzień dopiero wtedy, gdy React zdejmie z niego inert.
  useLayoutEffect(() => {
    if (!focusDay.current) return;
    focusDay.current = false;
    rail.current?.querySelector<HTMLButtonElement>('[aria-checked="true"]')?.focus({ preventScroll: true });
  }, [selected]);
  function move(day: number, focus = true) {
    focusDay.current = focus;
    setStart(Math.min(last, day));
    setPicked(dates[day]);
  }
  const style = {
    "--days": Math.min(VISIBLE, dates.length),
    "--offset": offset,
    "--selected": selected,
  } as CSSProperties;

  return (
    <>
      <div className="rp-caption">
        <h3>Wybierz dzień</h3>
        {dates.length > VISIBLE && (
          <ArrowNav label="dni" onPrev={() => move(Math.max(0, offset - VISIBLE))} onNext={() => move(offset + VISIBLE)}
            canPrev={offset > 0} canNext={offset < last} />
        )}
      </div>
      <div
        className="rp-dates"
        ref={rail}
        role="radiogroup"
        aria-label="Dni z wolnymi terminami"
        onKeyDown={event => {
          if (event.altKey || event.metaKey || event.ctrlKey) return;
          let index: number;
          switch (event.key) {
            case "ArrowLeft": case "ArrowUp": index = (selected + dates.length - 1) % dates.length; break;
            case "ArrowRight": case "ArrowDown": index = (selected + 1) % dates.length; break;
            case "Home": index = 0; break;
            case "End": index = dates.length - 1; break;
            default: return;
          }
          event.preventDefault();
          if (index !== selected) {
            focusDay.current = true;
            setPicked(dates[index]);
          }
        }}
        onTouchStart={event => {
          const point = event.touches[0];
          touch.current = event.touches.length === 1 ? { x: point.clientX, y: point.clientY } : null;
        }}
        onTouchCancel={() => { touch.current = null; }}
        onTouchEnd={event => {
          if (!touch.current) return;
          const point = event.changedTouches[0];
          const dx = point.clientX - touch.current.x;
          const dy = point.clientY - touch.current.y;
          touch.current = null;
          if (Math.abs(dx) > Math.max(42, Math.abs(dy) * 1.5)) {
            if (dx < 0 && offset < last) move(offset + VISIBLE, false);
            if (dx > 0 && offset > 0) move(Math.max(0, offset - VISIBLE), false);
          }
        }}
      >
        <div className="rp-track" style={style}>
          {dates.map((day, i) => {
            const date = new Date(day);
            return (
              <button
                type="button" key={day} aria-label={dateLabel(days.get(day)![0])}
                role="radio" aria-checked={i === selected} tabIndex={i === selected ? 0 : -1}
                inert={i < offset || i >= offset + VISIBLE}
                onClick={() => setPicked(day)}
              >
                {WEEK[date.getUTCDay()]}
                <strong>{date.getUTCDate()}</strong>
                {MONTH[date.getUTCMonth()]}
              </button>
            );
          })}
        </div>
      </div>
      <div className="rp-caption">
        <h3>Wybierz godzinę</h3>
        <span>Czas w Polsce</span>
      </div>
      <span className="sr-only" aria-live="polite">{dateLabel(hours[0])}. Najbliższa wolna godzina to {time(hours[0])}.</span>
      <div className="rp-hours" key={hours[0]} role="group" aria-label={dateLabel(hours[0])}>
        {hours.map(iso => (
          <button type="button" key={iso} onClick={() => choose(iso)} disabled={busy} aria-current={iso === slot || undefined}>
            {time(iso)}
          </button>
        ))}
      </div>
    </>
  );
}

function Schedule(v: View) {
  return (
    <>
      <p className="rp-intro">Rozmowa z&nbsp;inżynierem K3Flow jest bezpłatna i&nbsp;trwa około 15&nbsp;minut.</p>
      {v.error && (
        <div className="rp-alert" role="alert">
          {v.error} <button type="button" onClick={v.retry} disabled={v.loading}>Odśwież terminy</button>
        </div>
      )}
      {v.loading ? (
        <p className="rp-message" role="status">Sprawdzamy terminy…</p>
      ) : v.slots.length ? (
        <DayRail {...v} />
      ) : !v.error && (
        <p className="rp-message" role="status">{v.editing ? "Nie ma innych wolnych terminów." : "Brak wolnych terminów."} Zadzwoń pod <a href={CONTACT.phoneHref}>+48 {CONTACT.phoneDisplay}</a>.</p>
      )}
      {!v.editing && (
        <button type="button" className="rp-call" onClick={v.callback} disabled={v.busy}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M7 3H4a2 2 0 0 0-2 2C2 13.5 10.5 22 19 22a2 2 0 0 0 2-2v-3l-5-2-2.5 2a15 15 0 0 1-6.5-6.5L9 8Z" />
            <path className="rp-wave" d="M14 7a3 3 0 0 1 3 3M14 3a7 7 0 0 1 7 7" />
          </svg>
          <span>Żaden termin Ci nie pasuje?<strong>Oddzwońcie do mnie</strong></span>
          <CtaArrow size={26} />
        </button>
      )}
    </>
  );
}

export function Panel(v: View) {
  const panel = useRef<HTMLDivElement>(null);
  const choosing = v.step === "choose";
  const canBack = v.step === "details" || v.step === "callback" || (choosing && v.editing);
  useLayoutEffect(() => {
    if (panel.current) panel.current.scrollTop = 0;
  }, [v.step]);

  return (
    <div ref={panel} className="rp-panel">
      <div className="rp-top">
        {canBack ? <Back onClick={v.back} /> : (
          <span className="i4-logo" aria-hidden="true">
            <svg className="i4-logoMark" viewBox="0 0 100 99.6" fill="currentColor"><path d={MARK_PATH} /></svg>
            <AgencyWordmark className="i4-logoAgency" />
          </span>
        )}
        <Close onClick={v.close} />
      </div>
      <div className="rp-step" key={v.step}>
        <h2 id="k3-title" tabIndex={-1}>{choosing && !v.editing ? <>Kiedy zadzwonić<span>?</span></> : v.title}</h2>
        {choosing ? <Schedule {...v} /> : (
          <>
            {v.slot && v.step !== "callback" && (
              <div className="rp-when">
                <strong>{time(v.slot)}</strong><span>{dateLabel(v.slot)}</span>
              </div>
            )}
            <div className="rp-content">{v.content}</div>
          </>
        )}
      </div>
    </div>
  );
}
