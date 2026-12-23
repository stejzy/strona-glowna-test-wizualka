"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { AgencyWordmark, MARK_PATH } from "@/components/iteracja4/Logo";
import { CtaSubmit } from "@/components/iteracja4/CtaButton";

type Booking = {
  id: number;
  created_at: number;
  status: "active" | "cancelled" | "completed";
  slot: string | null;
  name: string;
  phone: string;
  email: string;
  topic: string;
};

type Page = {
  bookings: Booking[];
  failures: { booking_id: number; channel: "email" | "team" | "sms" }[];
};

const date = new Intl.DateTimeFormat("pl-PL", {
  timeZone: "Europe/Warsaw", day: "numeric", month: "short", year: "numeric",
});
const hour = new Intl.DateTimeFormat("pl-PL", {
  timeZone: "Europe/Warsaw", hour: "2-digit", minute: "2-digit",
});
const channels = { team: "e-mail zespołu", email: "e-mail klienta", sms: "SMS" };

function List({ items, failures, action }: {
  items: Booking[];
  failures: Page["failures"];
  action?: (item: Booking) => React.ReactNode;
}) {
  if (!items.length) return <p className="team-note">Brak zgłoszeń.</p>;
  return (
    <ul>
      {items.map((item) => {
        const when = new Date(item.slot ?? item.created_at);
        const failed = failures.filter((f) => f.booking_id === item.id);
        return (
          <li key={item.id}>
            <time dateTime={when.toISOString()}>
              <strong>{hour.format(when)}</strong>
              <span>{date.format(when)}</span>
            </time>
            <div>
              <strong>{item.name || "Prośba o telefon"}</strong>
              {item.status === "cancelled" && <p>Odwołano</p>}
              {item.status === "completed" && <p>Zakończono</p>}
              {item.topic && <p>{item.topic}</p>}
              {failed.length > 0 && (
                <p className="team-error">
                  Błąd wysyłki ({[...new Set(failed.map((f) => channels[f.channel]))].join(", ")})
                </p>
              )}
            </div>
            <div className="team-contact">
              <a href={`tel:${item.phone}`}>{item.phone.replace(/^(\+48)(\d{3})(\d{3})(\d{3})$/, "$1 $2 $3 $4")}</a>
              {item.email && (
                <a href={`mailto:${encodeURIComponent(item.email).replace("%40", "@")}`}>{item.email}</a>
              )}
              {action?.(item)}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function Inbox() {
  const token = useRef("");
  const request = useRef<AbortController | null>(null);
  const [data, setData] = useState<Page | null>(null);
  const [more, setMore] = useState(false);
  const [updated, setUpdated] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirmId, setConfirmId] = useState<number | null>(null);
  const [notice, setNotice] = useState("");
  const [outdated, setOutdated] = useState(false);
  const keyInput = useRef<HTMLInputElement>(null);
  const status = useRef<HTMLParagraphElement>(null);
  const message = useRef<HTMLParagraphElement>(null);
  const confirmCancel = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef<number | null>(null);

  function logout() {
    request.current?.abort();
    request.current = null;
    token.current = "";
    if (keyInput.current) keyInput.current.value = "";
    setData(null);
    setMore(false);
    setOutdated(false);
    setError("");
    setConfirmId(null);
    setNotice("");
    setBusy(false);
  }

  useEffect(() => {
    window.addEventListener("pagehide", logout);
    return () => {
      // Next może zachować stan ukrytej strony. Po powrocie wymagamy ponownego logowania.
      logout();
      window.removeEventListener("pagehide", logout);
    };
  }, []);

  const loggedIn = data !== null;
  const previousLogin = useRef(false);
  useEffect(() => {
    if (previousLogin.current !== loggedIn) {
      previousLogin.current = loggedIn;
      (loggedIn ? status : keyInput).current?.focus();
    } else if (error && !loggedIn) {
      keyInput.current?.focus();
    }
  }, [loggedIn, error]);

  useEffect(() => {
    if (confirmId) confirmCancel.current?.focus();
    else if (notice) message.current?.focus();
    else if (restoreFocus.current) {
      document.getElementById(`team-finish-${restoreFocus.current}`)?.focus();
    }
    restoreFocus.current = null;
  }, [confirmId, notice]);

  async function sync({ before, complete }: { before?: number; complete?: number } = {}) {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    const timeout = window.setTimeout(() => controller.abort(), 20_000);
    setBusy(true);
    setError("");
    if (!outdated) setNotice("");
    if (!complete) setConfirmId(null);
    try {
      const response = await fetch("/api/rozmowy/admin" + (before ? `?before=${before}` : ""), {
        method: complete ? "PATCH" : "GET",
        headers: {
          Authorization: `Bearer ${token.current}`,
          ...(complete && { "Content-Type": "application/json" }),
        },
        body: complete ? JSON.stringify({ id: complete, status: "completed" }) : undefined,
        signal: controller.signal,
        cache: "no-store",
        redirect: "error",
      });
      if (controller.signal.aborted) throw controller.signal.reason;
      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          logout();
          setError("Sprawdź klucz dostępu i spróbuj ponownie.");
          return;
        }
        if (response.status === 409 && complete) {
          setConfirmId(null);
          setOutdated(true);
          setNotice("Ktoś już zakończył lub wycofał to zgłoszenie.");
          return;
        }
        throw new Error();
      }
      if (complete) {
        setData((current) => current && ({
          bookings: current.bookings.map((item) => item.id === complete ? { ...item, status: "completed" } : item),
          failures: current.failures.filter((f) => f.booking_id !== complete),
        }));
        setConfirmId(null);
        setNotice("Zgłoszenie trafiło do historii.");
        return;
      }
      const page: Page = await response.json();
      if (controller.signal.aborted) throw controller.signal.reason;
      setMore(page.bookings.length === 100);
      setOutdated(false);
      setNotice("");
      setData(before && data ? {
        bookings: [...data.bookings, ...page.bookings],
        failures: page.failures,
      } : page);
      if (!before) setUpdated(Date.now());
    } catch {
      if (request.current !== controller) return;
      if (!data) token.current = "";
      if (complete) {
        setConfirmId(null);
        setOutdated(true);
        setNotice("Odśwież listę, żeby sprawdzić, czy zmiana się zapisała.");
      }
      else setError("Nie udało się pobrać zgłoszeń. Spróbuj ponownie.");
    } finally {
      window.clearTimeout(timeout);
      if (request.current === controller) {
        request.current = null;
        setBusy(false);
      }
    }
  }

  function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = keyInput.current;
    if (!input || request.current) return;
    token.current = input.value.trim();
    input.value = "";
    void sync();
  }

  const active = (item: Booking) => item.status === "active" &&
    (!item.slot || Date.parse(item.slot) + 15 * 60_000 > updated);
  const bookings = data?.bookings ?? [];
  const scheduled = bookings.filter((b): b is Booking & { slot: string } => active(b) && b.slot !== null)
    .sort((a, b) => Date.parse(a.slot) - Date.parse(b.slot));
  const callbacks = bookings.filter((b) => active(b) && !b.slot);
  const history = bookings.filter((b) => !active(b));

  return (
    <main className="i4-root team-inbox">
      <header>
        <Link href="/" className="i4-logo" aria-label="K3Flow Digital Agency – strona główna">
          <svg className="i4-logoMark" viewBox="0 0 100 99.6" fill="currentColor" aria-hidden="true">
            <path d={MARK_PATH} />
          </svg>
          <AgencyWordmark className="i4-logoAgency" />
        </Link>
        {data && (
          <div className="team-actions">
            <button type="button" disabled={busy} onClick={() => sync()}>Odśwież</button>
            <button type="button" onClick={logout}>Wyloguj</button>
          </div>
        )}
      </header>
      <h1>Rozmowy<span>.</span></h1>
      {!data && (
        <form onSubmit={login} autoComplete="off">
          <fieldset disabled={busy}>
            <label htmlFor="team-key">Klucz dostępu</label>
            <input id="team-key" ref={keyInput} type="password" autoComplete="off" required
              aria-describedby={error ? "team-error" : undefined} />
            <CtaSubmit label={busy ? "Wczytujemy…" : "Pokaż zgłoszenia"} />
          </fieldset>
        </form>
      )}
      {error && <p className="team-error" id="team-error" role="alert">{error}</p>}
      {data && (
        <>
          <p role="status" ref={status} tabIndex={-1} className="team-note">
            {busy && !confirmId ? "Wczytujemy…" : `Ostatnie odświeżenie · ${date.format(updated)}, ${hour.format(updated)} (czas w Polsce)`}
          </p>
          {more && <p className="team-note">Widzisz {bookings.length} najnowszych zgłoszeń. Starsze znajdziesz na dole strony.</p>}
          <section>
            <h2>Umówione rozmowy</h2>
            <List items={scheduled} failures={data.failures} />
          </section>
          <section>
            <h2>Do oddzwonienia</h2>
            <p role="status" ref={message} tabIndex={-1} className={outdated ? "team-error" : "team-note"}>{notice}</p>
            {outdated && <button type="button" disabled={busy} onClick={() => sync()}>Odśwież listę</button>}
            <List items={callbacks} failures={data.failures} action={({ id, phone }) => (
              confirmId === id ? (
                <div className="team-confirm" role="group" aria-label={`Przenieść zgłoszenie z numerem ${phone} do historii?`}>
                  <p>Przenieść do historii?</p>
                  <button type="button" disabled={busy} ref={confirmCancel}
                    onClick={() => { restoreFocus.current = id; setConfirmId(null); }}>Anuluj</button>
                  <button type="button" disabled={busy} onClick={() => sync({ complete: id })}>
                    {busy ? "Zapisujemy…" : "Potwierdź"}
                  </button>
                </div>
              ) : (
                <button type="button" disabled={busy || outdated} id={`team-finish-${id}`} aria-label={`Zakończ zgłoszenie z numerem ${phone}`}
                  onClick={() => { setConfirmId(id); setNotice(""); }}>
                  Zakończ zgłoszenie
                </button>
              )
            )} />
          </section>
          {history.length ? (
            <details>
              <summary>Historia ({history.length})</summary>
              <List items={history} failures={data.failures} />
            </details>
          ) : null}
          {more && (
            <button type="button" disabled={busy || outdated} onClick={() => sync({ before: data.bookings.at(-1)?.id })}>
              Pokaż starsze zgłoszenia
            </button>
          )}
        </>
      )}
    </main>
  );
}
