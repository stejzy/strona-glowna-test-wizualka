"use client";

import { useRef, useState } from "react";
import { AgencyWordmark, MARK_PATH } from "@/components/iteracja4/Logo";
import { Back, Close, dateKey, dateLabel, time } from "./shared";
import type { View } from "./types";
import "./atlas.css";

const week = ["Pn", "Wt", "Śr", "Cz", "Pt", "So", "Nd"];
const monthLabel = new Intl.DateTimeFormat("pl-PL", { month: "long", year: "numeric", timeZone: "UTC" });

// Obliczenia na datach kalendarzowych. Klucze są już w strefie Warszawy.
function monthDays(month: string) {
  const first = new Date(month + "-01T00:00:00Z");
  const offset = (first.getUTCDay() + 6) % 7;
  const length = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  return {
    label: monthLabel.format(first),
    offset,
    days: Array.from({ length }, (_, i) => month + "-" + String(i + 1).padStart(2, "0")),
  };
}

function Icon({ kind }: { kind: "calendar" | "phone" | "next" | "clock" }) {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      {kind === "calendar" && <>
        <rect x="3" y="5" width="18" height="16" rx="3" />
        <path d="M7.5 3v4m9-4v4M3 10h18m-13 5h.5m3.5 0h.5" />
      </>}
      {kind === "phone" && <path d="M8.2 4.1C7.2 2.4 5 2.7 3.8 4 1.4 6.7 4 12.1 8 16s9.3 6.6 12 4.2c1.3-1.2 1.6-3.4-.1-4.4l-3.2-1.9a2 2 0 0 0-2.5.4l-1 1a17 17 0 0 1-4.5-4.5l1-1a2 2 0 0 0 .4-2.5z" />}
      {kind === "next" && <path d="m9 6 6 6-6 6" />}
      {kind === "clock" && <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>}
    </svg>
  );
}

function Intro() {
  return (
    <div className="atlas-intro">
      <div className="atlas-brand" aria-label="K3Flow" role="img">
        <svg viewBox="0 0 100 100" fill="currentColor" aria-hidden="true"><path d={MARK_PATH} /></svg>
        <AgencyWordmark />
      </div>
      <p className="atlas-pitch">Bezpłatna rozmowa<span>.</span></p>
      <p className="atlas-facts"><Icon kind="clock" />15 minut<span />Przez telefon</p>
      <p className="atlas-summary">Zadzwoni do Ciebie inżynier K3Flow. Wspólnie ustalicie, od czego warto zacząć.</p>
      <div className="atlas-sea" aria-hidden="true" />
    </div>
  );
}

function Calendar({ v, day, select }: { v: View; day: string; select: (key: string) => void }) {
  const byDay = new Map<string, string[]>();
  const hours = useRef<HTMLDivElement>(null);
  const selectedDay = useRef<HTMLButtonElement>(null);
  for (const iso of v.slots) {
    const key = dateKey(iso);
    if (!byDay.has(key)) byDay.set(key, []);
    byDay.get(key)!.push(iso);
  }
  const dates = Array.from(byDay.keys());
  const active = byDay.has(day) ? day : dates[0];
  if (!active || v.loading) {
    return (
      <div className="atlas-empty" role="status">
        {v.loading ? "Sprawdzamy terminy…" : !v.error && (
          v.editing ? "Nie ma innych wolnych terminów." : "Brak wolnych terminów. Możesz poprosić o telefon."
        )}
      </div>
    );
  }
  const month = active.slice(0, 7);
  const { label, days, offset } = monthDays(month);
  const prev = dates.find(d => d.slice(0, 7) < month);
  const next = dates.find(d => d.slice(0, 7) > month);
  const times = byDay.get(active)!;
  function navigate(key: string, keyboard: boolean) {
    select(key);
    // Po zmianie miesiąca strzałka staje się nieaktywna. Fokus pozostaje na dacie.
    if (keyboard) requestAnimationFrame(() => selectedDay.current?.focus());
  }
  function onDateKey(event: React.KeyboardEvent<HTMLButtonElement>, key: string) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const index = dates.indexOf(key);
    let target: string | undefined;
    switch (event.key) {
      case "ArrowLeft": target = dates[index - 1]; break;
      case "ArrowRight": target = dates[index + 1]; break;
      case "ArrowUp":
      case "ArrowDown": {
        const date = new Date(key);
        date.setUTCDate(date.getUTCDate() + (event.key === "ArrowUp" ? -7 : 7));
        target = date.toISOString().slice(0, 10);
        break;
      }
      default: return;
    }
    event.preventDefault();
    if (target && byDay.has(target)) navigate(target, true);
  }
  function pickDay(key: string, keyboard: boolean) {
    select(key);
    if (keyboard) {
      // Enter przechodzi prosto do godzin. Tab nadal przechodzi po wszystkich terminach.
      requestAnimationFrame(() => hours.current?.querySelector("button")?.focus());
    } else if (window.matchMedia("(max-width: 700px)").matches) {
      // Wysokość listy zależy od liczby godzin w nowo wybranym dniu.
      requestAnimationFrame(() => hours.current?.scrollIntoView({
        block: "nearest",
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      }));
    }
  }
  return (
    <div className="atlas-pick">
      <div className="atlas-calendar">
        <div className="atlas-row">
          <h3 aria-live="polite">{label}</h3>
          {(prev || next) && <div className="atlas-months">
            <button type="button" disabled={!prev} aria-label="Poprzedni miesiąc" onClick={e => prev && navigate(prev, e.detail === 0)}><Icon kind="next" /></button>
            <button type="button" disabled={!next} aria-label="Następny miesiąc" onClick={e => next && navigate(next, e.detail === 0)}><Icon kind="next" /></button>
          </div>}
        </div>
        <div className="atlas-week" aria-hidden="true">
          {week.map(d => <span key={d}>{d}</span>)}
        </div>
        <div className="atlas-days" key={month} role="group" aria-label={label}>
          {days.map((key, index) => {
            const first = byDay.get(key)?.[0];
            const style = index === 0 ? { gridColumnStart: offset + 1 } : undefined;
            return first ? (
              <button type="button" key={key} style={style} aria-pressed={key === active}
                ref={key === active ? selectedDay : null} onKeyDown={e => onDateKey(e, key)}
                aria-label={dateLabel(first)} onClick={e => pickDay(key, e.detail === 0)}>{index + 1}</button>
            ) : <span aria-hidden="true" key={key} style={style}>{index + 1}</span>;
          })}
        </div>
      </div>
      <div className="atlas-hours" ref={hours}>
        <div className="atlas-row"><h3 aria-live="polite">{dateLabel(times[0])}</h3></div>
        <p className="atlas-zone">Czas w Polsce</p>
        <div className="atlas-times" key={active} role="group" aria-label="Dostępne godziny">
          {times.map(iso => (
            <button type="button" key={iso} disabled={v.busy} aria-current={iso === v.slot || undefined} onClick={() => v.choose(iso)}
              aria-label={`${dateLabel(iso)}, godzina ${time(iso)}`}>{time(iso)}</button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Atlas(v: View) {
  const [day, select] = useState(() => v.slot ? dateKey(v.slot) : "");
  const picking = v.step === "choose";
  const canGoBack = v.step === "callback" || v.step === "details" || (picking && v.editing);
  return (
    <div className="atlas" data-step={v.step}>
      <Intro />
      <div className="atlas-body">
        <div className="atlas-top">
          {canGoBack && <Back onClick={v.back} />}
          <h2 id="k3-title">
            {picking && !v.editing && <Icon kind="calendar" />}
            {v.title}
          </h2>
          {picking && !v.editing && (
            <button type="button" className="atlas-callback" onClick={v.callback}>
              <Icon kind="phone" />Oddzwońcie do mnie
            </button>
          )}
          <div className="atlas-close"><Close onClick={v.close} /></div>
        </div>
        <div className="atlas-page" key={v.step}>
          {picking ? (
            <>
              {v.error && <div className="atlas-error" role="alert">
                {v.error} <button type="button" disabled={v.loading} onClick={v.retry}>Spróbuj ponownie</button>
              </div>}
              <Calendar v={v} day={day} select={select} />
            </>
          ) : (
            <div className="atlas-content">
              {v.slot && <p className="atlas-choice"><Icon kind="calendar" /><span>{dateLabel(v.slot)}, <b>{time(v.slot)}</b></span></p>}
              {v.content}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
