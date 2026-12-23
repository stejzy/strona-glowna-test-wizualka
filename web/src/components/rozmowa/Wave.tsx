import { useLayoutEffect, useRef, useState } from "react";
import { AgencyWordmark, MARK_PATH } from "../iteracja4/Logo";
import { CtaArrow } from "../iteracja4/CtaButton";
import { CONTACT } from "../kontakt/data";
import { Back, Close, dateKey, dateLabel, time } from "./shared";
import type { View } from "./types";
import "./wave.css";

function Choice({ phone, title, detail, onClick }: { phone?: boolean; title: string; detail: string; onClick: () => void }) {
  return <button type="button" className="wv-row" onClick={onClick}>
    <svg className="wv-icon" width="36" height="36" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {phone ? <><path d="M7 4h3l3 7-3 3a19 19 0 0 0 8 8l3-3 7 3v3q0 4-5 3A25 25 0 0 1 4 9Q3 4 7 4Z"/><path d="M18 5a10 10 0 0 1 9 9M18 10a5 5 0 0 1 4 4"/></> :
        <><rect x="4" y="6" width="24" height="22" rx="4"/><path d="M10 3v6m12-6v6M4 13h24m-17 7 3.5 3.5L21 17"/></>}
    </svg>
    <span><strong>{title}</strong><small>{detail}</small></span>
    <span className="wv-end"><CtaArrow size={24} /></span>
  </button>;
}

function Times(v: View) {
  const days = new Map<string, string[]>();
  for (const iso of v.slots) {
    const key = dateKey(iso);
    if (!days.has(key)) days.set(key, []);
    days.get(key)!.push(iso);
  }
  const dates = [...days.keys()];
  const [picked, setPicked] = useState(() => v.slot ? dateKey(v.slot) : "");
  const index = Math.max(0, dates.indexOf(picked));
  const options = days.get(dates[index]);
  // Przy zmianie dnia strzałki zostają w miejscu niezależnie od liczby godzin.
  const rows = Math.ceil(Math.max(0, ...Array.from(days.values(), hours => hours.length)) / 4);
  function move(delta: number) {
    const next = dates[index + delta];
    if (next) setPicked(next);
  }
  if (v.loading) return <p role="status">Sprawdzamy terminy…</p>;
  return <>
    {v.error && <p className="bk-error" role="alert">{v.error}</p>}
    {options ? <>
      <div className="wv-day" onKeyDown={event => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          move(event.key === "ArrowLeft" ? -1 : 1);
        }
      }}>
        <h3 id="wv-date" aria-live="polite" aria-atomic="true">{dateLabel(options[0])}</h3>
        {dates.length > 1 && <>
          <button type="button" aria-label="Poprzedni dostępny dzień" aria-disabled={!index} tabIndex={index ? 0 : -1} onClick={() => move(-1)}><CtaArrow back /></button>
          <button type="button" aria-label="Następny dostępny dzień" aria-disabled={index === dates.length - 1} tabIndex={index === dates.length - 1 ? -1 : 0} onClick={() => move(1)}><CtaArrow /></button>
        </>}
      </div>
      <div className="wv-grid" key={dates[index]} role="group" aria-labelledby="wv-date"
        style={{ gridTemplateRows: `repeat(${rows}, var(--wv-hour))` }}>
        {options.map(iso => <button type="button" key={iso} aria-current={iso === v.slot || undefined} onClick={() => v.choose(iso)}>{time(iso)}</button>)}
      </div>
      <p className="wv-zone">Czas w Polsce</p>
    </> : <>
      {!v.error && <p role="status">{v.editing ? "Nie ma innych wolnych terminów." : "Brak wolnych terminów."}</p>}
      <p className="wv-contact">Zadzwoń pod <a href={CONTACT.phoneHref}>+48 {CONTACT.phoneDisplay}</a>.</p>
      {!v.editing && <button type="button" className="bk-solid" onClick={v.callback}>Oddzwońcie do mnie</button>}
      <button type="button" className="bk-more" onClick={v.retry}>Odśwież terminy</button>
    </>}
  </>;
}

export function Wave(v: View) {
  const [calendar, showCalendar] = useState(Boolean(v.slot && (v.step === "choose" || v.step === "details")));
  const headingRef = useRef<HTMLHeadingElement>(null);
  const choosing = v.step === "choose";
  const selectingDay = choosing && (calendar || v.editing);
  const welcome = choosing && !selectingDay;
  const back = v.step === "details" || v.step === "callback" || selectingDay;
  const first = !v.loading && !v.error && v.slots[0];
  const availability = first
    ? "Najbliższy termin · " + dateLabel(first).replace(/^[^,]+,\s*/, "") + ", " + time(first)
    : v.loading ? "Sprawdzamy terminy…" : v.error ? "Spróbuj ponownie" : "Brak wolnych terminów";
  useLayoutEffect(() => {
    if (!choosing) return;
    headingRef.current?.focus({ preventScroll:true });
    headingRef.current?.closest(".wv")?.scrollTo(0,0);
  }, [choosing, welcome]);
  const heading = welcome ? <>Kiedy możemy<br/><span>zadzwonić?</span></> : selectingDay ? <>{v.editing ? "Zmień " : "Wybierz "}<br/><span>termin.</span></> :
    v.title.endsWith("?") ? <>{v.title.slice(0, -1)}<span>?</span></> : <>{v.title}<span>.</span></>;
  return <div className="wv" data-start={welcome || undefined}>
    <div className="wv-wrap">
      <div className="wv-head">
        <div className="i4-logo" aria-hidden="true"><svg className="i4-logoMark" viewBox="0 0 100 99.6" fill="currentColor"><path d={MARK_PATH} /></svg><AgencyWordmark className="i4-logoAgency"/></div>
        {back && <Back onClick={() => {
          if (selectingDay || v.step === "callback") showCalendar(false);
          v.back();
        }} />}
        <Close onClick={v.close} />
      </div>
      <div className="wv-main">
        <div className="wv-art" aria-hidden="true" />
        <div className="wv-copy">
          <h2 ref={headingRef} id="k3-title" tabIndex={-1} key={welcome ? "intro" : v.step}
            aria-describedby={v.slot && !choosing ? "wv-selected" : undefined}>{heading}</h2>
          {choosing ? <p>W 15 minut ustalimy, od czego warto zacząć. Rozmowa z&nbsp;inżynierem K3Flow jest bezpłatna.</p>
            : v.slot && <p id="wv-selected" className="wv-selected">{dateLabel(v.slot)} <strong>{time(v.slot)}</strong></p>}
        </div>
        <div className="wv-side" key={welcome ? "intro" : v.step}>
          {welcome ? <>
            <Choice title="Wybiorę termin" detail={availability} onClick={() => {
              showCalendar(true);
              if (!v.loading && !first) v.retry();
            }} />
            <Choice phone title="Oddzwońcie do mnie" detail="Bez ustalania terminu" onClick={v.callback} />
          </> : selectingDay ? <Times {...v} retry={() => {
            headingRef.current?.focus();
            v.retry();
          }} /> : v.content}
        </div>
      </div>
    </div>
  </div>;
}
