"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { CONTACT } from "../kontakt/data";
import { CtaSubmit } from "../iteracja4/CtaButton";
import "../iteracja4/iteracja4.css";
import "./booking.css";
import { Atlas } from "./Atlas";
import { Panel } from "./Panel";
import { Wave } from "./Wave";
import type { View } from "./types";

const layouts = { a: Atlas, b: Panel, c: Wave };
type Variant = keyof typeof layouts;
const labels = { a: "Kalendarz", b: "Panel", c: "Pełny ekran" };
const storage = "k3flow-rozmowa";
function preference(): Variant {
  const request = new URLSearchParams(location.search).get("wariant");
  if (request === "a" || request === "b" || request === "c") return request;
  try {
    const saved = localStorage.getItem(storage);
    if (saved === "b" || saved === "c") return saved;
  } catch {}
  return "a";
}

type Result = {
  version: number;
  token: string;
  slot: string | null;
  slots: string[];
  booking?: { slot: string | null; status: string };
  sms: boolean;
};

class RequestError extends Error {
  constructor(public status: number, message: string, public code?: string) { super(message); }
}
async function request(method: string, token: string, data?: object, controller = new AbortController(), headers?: Record<string, string>): Promise<Result> {
  const timer = window.setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch("/api/rozmowy", {
      method, cache: "no-store", signal: controller.signal, redirect: "error",
      headers: {
        ...headers,
        ...(token && { Authorization: "Bearer " + token }),
        ...(data && { "Content-Type": "application/json" }),
      },
      body: data && JSON.stringify(data),
    });
    const result = await response.json();
    if (!response.ok) throw new RequestError(response.status, result.error, result.code);
    return result;
  } finally {
    window.clearTimeout(timer);
  }
}
const message = (e: unknown) => e instanceof RequestError ? e.message : "Sprawdź połączenie z internetem i spróbuj ponownie.";

type Props = { preview: boolean; token: string; dismiss: () => void };
export default function Booking({ preview, token: initial, dismiss }: Props) {
  const root = useRef<HTMLDialogElement>(null);
  const [variant, setVariant] = useState(preference);
  const [step, setStep] = useState<View["step"]>(initial ? "manage" : "choose");
  const [slot, setSlot] = useState<string | null>(null);
  const [slots, setSlots] = useState<string[]>([]);
  const [saved, setSaved] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [rescheduled, setRescheduled] = useState(false);
  const [token, setToken] = useState(initial);
  const [error, setError] = useState("");
  const [calendarError, setCalendarError] = useState("");
  const [invalid, setInvalid] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [closing, setClosing] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [sms, setSms] = useState(false);
  const [draft, setDraft] = useState({ name: "", phone: "", topic: "", email: "" });
  const [extra, setExtra] = useState(false);
  const controller = useRef<AbortController | null>(null);
  const submitting = useRef(false);
  const version = useRef<number | null>(null);
  const retry = useRef<{ payload: string; key: string } | null>(null);

  const refresh = useCallback(async (key = "", warning = "") => {
    controller.current?.abort();
    const abort = new AbortController();
    controller.current = abort;
    setLoading(true);
    const report = key ? setError : setCalendarError;
    setSlots([]);
    report(warning);
    try {
      const result = await request("GET", key, undefined, abort);
      if (abort !== controller.current) return;
      setSlots(result.slots);
      setSms(result.sms);
      if (result.booking) {
        if (result.booking.status === "cancelled") setError("");
        version.current = result.version;
        setSlot(result.booking.slot);
        setSaved(result.booking.slot);
        setStep(result.booking.status === "cancelled" ? "cancelled" : "manage");
      }
    } catch (e) {
      if (abort === controller.current) report(message(e));
    } finally {
      if (abort === controller.current) {
        controller.current = null;
        setLoading(false);
      }
    }
  }, []);

  useLayoutEffect(() => {
    const dialog = root.current!;
    const active = document.activeElement;
    const trigger = active?.closest("#i4-mobileMenu") ? document.querySelector(".i4-menu") : active;
    const html = document.documentElement;
    html.style.setProperty("--bk-scrollbar", (window.innerWidth - html.clientWidth) + "px");
    dialog.showModal();
    const id = requestAnimationFrame(() => void refresh(initial));
    return () => {
      controller.current?.abort();
      controller.current = null;
      cancelAnimationFrame(id);
      dialog.close();
      html.style.removeProperty("--bk-scrollbar");
      if (trigger instanceof HTMLElement && !trigger.closest("[inert]")) trigger.focus({ preventScroll: true });
    };
  }, [initial, refresh]);

  useEffect(() => {
    if (!preview) return;
    try { localStorage.setItem(storage, variant); } catch {}
    const url = new URL(location.href);
    url.searchParams.set("wariant", variant);
    history.replaceState(history.state, "", url);
  }, [variant, preview]);

  useLayoutEffect(() => {
    const title = root.current?.querySelector<HTMLElement>("#k3-title");
    if (root.current?.firstElementChild) root.current.firstElementChild.scrollTop = 0;
    if (title) {
      title.tabIndex = -1;
      title.focus({ preventScroll: true });
    }
  }, [step, variant, confirm]);

  function close() {
    if (busy || closing) return;
    setClosing(true);
    if (initial) history.replaceState(history.state, "", location.pathname + location.search);
    window.setTimeout(dismiss, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 260);
  }

  function go(next: View["step"], selected = slot) {
    if (busy || closing) return;
    setInvalid("");
    setSlot(selected);
    setStep(next);
    setError("");
    setConfirm(false);
  }
  function back() {
    if (busy || closing) return;
    if (editing && step === "choose") {
      setEditing(false);
      go("manage", saved);
    } else {
      go("choose");
      if (!slots.length && !loading && !calendarError) void refresh();
    }
  }

  async function submit(cancel = false) {
    if (submitting.current || closing) return;
    submitting.current = true;
    controller.current?.abort();
    controller.current = null;
    setLoading(false);
    setBusy(true);
    setError("");
    const method = cancel ? "DELETE" : editing ? "PATCH" : "POST";
    const data = cancel ? undefined : editing ? { slot } : {
      slot, variant, phone: draft.phone,
      ...(slot && { name: draft.name, ...(extra && { email: draft.email, topic: draft.topic }) }),
    };
    try {
      const headers: Record<string, string> = {};
      if (method === "POST") {
        const payload = JSON.stringify(data);
        if (retry.current?.payload !== payload) {
          const bytes = crypto.getRandomValues(new Uint8Array(32));
          retry.current = { payload, key: Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("") };
        }
        headers["Idempotency-Key"] = retry.current.key;
      } else {
        headers["If-Match"] = `"${version.current}"`;
      }
      const result = await request(method, token, data, undefined, headers);
      retry.current = null;
      setRescheduled(method === "PATCH");
      setConfirm(false);
      setEditing(false);
      if (cancel) {
        setStep("cancelled");
      } else {
        version.current = result.version;
        setSlot(result.slot);
        setSaved(result.slot);
        setToken(result.token);
        setSms(result.sms);
        setStep("success");
      }
    } catch (e) {
      if (e instanceof RequestError && (e.status === 412 || e.status === 410) && token) {
        setEditing(false);
        setConfirm(false);
        setSlot(null);
        setSaved(null);
        setStep("manage");
        void refresh(token, message(e));
      } else if (e instanceof RequestError && e.status === 409 && !cancel && e.code !== "active_phone") {
        setStep("choose");
        void refresh("", message(e));
      } else if (method === "POST" && !(e instanceof RequestError)) {
        setError("Nie udało się potwierdzić zapisu. Spróbuj ponownie bez zmiany danych.");
      } else setError(message(e));
    } finally {
      setBusy(false);
      submitting.current = false;
    }
  }
  const callback = step === "callback";
  function validate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    function warn(field: string, text: string) {
      setError(text);
      setInvalid(field);
      form.querySelector<HTMLInputElement>("input[name=" + field + "]")?.focus();
    }
    if (!editing) {
      if (!callback && !draft.name.trim()) return warn("name", "Podaj imię.");
      const number = draft.phone.replace(/[\s()-]/g, "");
      if (!number) return warn("phone", "Podaj numer telefonu.");
      if (!/^(?:\+48|0048|48)?[1-9]\d{8}$/.test(number)) {
        return warn("phone", "Podaj 9-cyfrowy numer telefonu.");
      }
      if (!callback && extra && draft.email && !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(draft.email.trim())) {
        return warn("email", "Popraw adres e-mail lub zostaw pole puste.");
      }
    }
    void submit();
  }
  const fieldState = (name: string) => invalid === name
    ? { "aria-invalid": true, "aria-describedby": "bk-error" } : {};
  const management = step === "manage" || step === "success";
  const cancelTitle = slot ? "Odwołać rozmowę?" : "Wycofać prośbę?";
  const title = ({
    choose: editing ? "Zmień termin" : "Wybierz termin",
    details: editing ? "Nowy termin" : "Twoje dane",
    callback: "Zostaw numer",
    success: confirm ? cancelTitle : rescheduled ? "Termin zmieniony" : slot ? "Rozmowa umówiona" : "Prośba przyjęta",
    manage: confirm ? cancelTitle : slot ? "Twoja rozmowa" : loading || error ? "Twoja rezerwacja" : "Prośba o telefon",
    cancelled: slot ? "Rozmowa odwołana" : "Prośba wycofana",
  })[step];
  const phone = <a href={CONTACT.phoneHref}>+48 {CONTACT.phoneDisplay}</a>;
  const err = error && <p id="bk-error" className="bk-error" role="alert">{error}</p>;
  const content = step === "details" || callback ? (
    <form className="bk-form" noValidate onInput={() => { setError(""); setInvalid(""); }} onSubmit={validate}>
      <fieldset disabled={busy}>
        {editing ? <p>Zwolnimy poprzedni termin, gdy potwierdzisz zmianę.</p> : <>
          {callback && <p>Oddzwonimy w dni robocze między 9:00 a 17:00.</p>}
          <div className="bk-pair">
            {!callback && <label>Imię<input {...fieldState("name")} required maxLength={80} autoComplete="given-name" name="name" placeholder="Twoje imię" value={draft.name} onChange={e => setDraft({ ...draft, name: e.target.value })} /></label>}
            <label>Numer telefonu<input {...fieldState("phone")} required type="tel" inputMode="tel" autoComplete="tel" maxLength={32} placeholder="+48 000 000 000" name="phone" value={draft.phone} onChange={e => setDraft({ ...draft, phone: e.target.value })} /></label>
          </div>
          {!callback && <>
            <button type="button" className="bk-more" aria-expanded={extra} aria-controls="bk-extra-fields" onClick={() => { setExtra(!extra); setError(""); setInvalid(""); }}>
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <path d="M3 8h10" /><path d="M8 3v10" />
              </svg>
              {extra ? "Pomiń temat i e-mail" : "Dodaj temat lub e-mail"}
            </button>
            <div className="bk-fold" id="bk-extra-fields" data-open={extra || undefined} inert={!extra}>
            <div><div className="bk-extra">
              <label>Temat rozmowy<input name="topic" maxLength={500} placeholder="Np. sklep internetowy" value={draft.topic} onChange={e => setDraft({ ...draft, topic: e.target.value })} /></label>
              <label>E-mail<input {...fieldState("email")} type="email" name="email" disabled={!extra} autoComplete="email" maxLength={254} placeholder="adres@firma.pl" value={draft.email} onChange={e => setDraft({ ...draft, email: e.target.value })} /></label>
            </div></div></div>
          </>}
        </>}
        {err}
        <CtaSubmit label={busy ? "Zapisujemy…" : editing ? "Potwierdź zmianę" : callback ? "Poproś o telefon" : "Umów rozmowę"} />
        {!editing && (!callback || sms) && <p className="bk-note">
          {!callback && "Zadzwonimy na podany numer w wybranym terminie."}
          {sms && (callback ? "Potwierdzenie wyślemy SMS-em." : " W SMS-ie znajdziesz link do zmiany terminu lub odwołania rozmowy.")}
        </p>}
      </fieldset>
    </form>
  ) : (
    <div className="bk-result" aria-live="polite">
      {err}
      {loading ? <p>Sprawdzamy rezerwację…</p> : step === "cancelled" ? <>
        <p>{slot ? "Możesz umówić nową rozmowę." : "Nie będziemy dzwonić w tej sprawie."}</p>
        <button className="bk-solid" onClick={close}>Gotowe</button>
      </> : management && (step === "success" || saved || !error || confirm) ? <>
        {confirm ? <>
          <p>{slot ? "Ten termin będzie dostępny dla innych osób." : "Jeśli wycofasz prośbę, nie oddzwonimy."}</p>
          <div className="bk-actions">
            <button className="bk-solid" disabled={busy} onClick={() => { setConfirm(false); setError(""); }}>Wróć</button>
            <button disabled={busy} onClick={() => void submit(true)}>{busy ? "Zapisujemy…" : slot ? "Tak, odwołaj" : "Tak, wycofaj"}</button>
          </div>
        </> : <>
          <svg className="bk-check" aria-hidden="true" viewBox="0 0 48 48"><path d="M10 24l9 9 19-19" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" pathLength="1" /></svg>
          <p>{slot ? <>Zadzwonimy z&nbsp;numeru {phone}.</> : <>Oddzwonimy w&nbsp;dni robocze między 9:00 a&nbsp;17:00. Nasz numer to {phone}.</>}</p>
          <div className="bk-actions">
            {slot && <button className="bk-solid" onClick={() => { setEditing(true); go("choose", null); void refresh(); }}>Zmień termin</button>}
            <button onClick={() => setConfirm(true)}>{slot ? "Odwołaj rozmowę" : "Wycofaj prośbę"}</button>
          </div>
        </>}
      </> : <p>Potrzebujesz pomocy? Zadzwoń pod {phone}.</p>}
    </div>
  );

  const Screen = layouts[variant];
  return <dialog ref={root} aria-labelledby="k3-title" className="i4-root bk-dialog" data-layout={variant}
    data-closing={closing || undefined} data-preview={preview || undefined} data-lenis-prevent=""
    onCancel={event => { event.preventDefault(); close(); }}
    onClick={event => { if (event.target === root.current) close(); }}>
    <Screen {...{ step, slot, slots, title, busy, loading, editing, close, back, content }}
      error={step === "choose" ? calendarError : error}
      choose={iso => go("details", iso)} callback={() => go("callback", null)} retry={() => void refresh()} />
    {preview && <nav data-variant-bar="" aria-label="Wariant rezerwacji" className="bk-switch">
      {(Object.keys(layouts) as Variant[]).map(id => (
        <button key={id} type="button" disabled={busy} aria-pressed={variant === id} onClick={() => setVariant(id)}>
          {id.toUpperCase()}<span> {labels[id]}</span>
        </button>
      ))}
    </nav>}
  </dialog>;
}
