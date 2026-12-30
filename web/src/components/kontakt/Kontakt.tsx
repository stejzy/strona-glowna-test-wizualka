"use client";

import { useState, type FormEvent } from "react";
import { CtaSubmit } from "@/components/iteracja4/CtaButton";
import { SentPanel } from "./ContactBits";
import { CONTACT } from "./data";

/** Ikona w przyciskach „Zadzwoń” i „Napisz” (tylko na telefonie). */
function DirectIcon({ kind }: { kind: "phone" | "mail" }) {
  return (
    <svg className="k4-directIcon" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {kind === "phone" ? (
        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92Z" />
      ) : (
        <>
          <rect x="2" y="4" width="20" height="16" rx="3" />
          <path d="m3 7 9 6 9-6" />
        </>
      )}
    </svg>
  );
}

/**
 * Sekcja Kontakt (iteracja 4) – ta sama na „/” i w podglądzie /kontakt: z lewej kontakt i godziny, z prawej formularz.
 * Wystarczy e-mail albo telefon. Wysyłka jest na razie udawana (makieta) – pokazuje tylko podziękowanie.
 */
export function KontaktSection() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const hasContact = Boolean(email.trim() || phone.trim());
    if (!name.trim() || !hasContact) {
      setError(
        hasContact
          ? "Uzupełnij imię."
          : `${name.trim() ? "Podaj" : "Uzupełnij imię i podaj"} e-mail albo numer telefonu – wystarczy jedno z nich.`,
      );
      return;
    }
    if (email.trim() && !/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError("Sprawdź adres e-mail – wygląda na niepełny.");
      return;
    }
    setError(null);
    setSent(true);
  };

  const reset = () => {
    setName("");
    setEmail("");
    setPhone("");
    setMessage("");
    setError(null);
    setSent(false);
  };

  // Potwierdzenie wymienia tylko to, co ktoś podał (e-mail, telefon albo jedno i drugie).
  const replyTo = [email.trim() && `na ${email.trim()}`, phone.trim() && `pod numer ${phone.trim()}`]
    .filter(Boolean)
    .join(" lub ");

  return (
    <div className="k4-stage">
      <section id="kontakt" aria-labelledby="k4-v2-title" className="k4-v2">
        <div className="i4-container k4-v2Frame">
          <div className="k4-v2Top">
            <div className="k4-head" data-head>
              <h2 id="k4-v2-title" className="k4-v2Title">
                Porozmawiajmy <span className="k4-acc k4-nowrap">/ teraz.</span>
              </h2>
            </div>
          </div>

          <div className="k4-v2Grid">
            <div className="k4-v2Left">
              <p className="k4-v2Lead">
                Napisz, czego potrzebujesz. Zwykle odpowiadamy tego samego dnia roboczego i&nbsp;umawiamy krótką,
                bezpłatną rozmowę.
              </p>

              <div className="k4-v2InfoBlocks">
                <div className="k4-v2Block">
                  <p className="k4-v2BlockHead">
                    Bezpośredni kontakt
                  </p>
                  {/* Na telefonie (do 600 px) te same linki są przyciskami „Zadzwoń” i „Napisz” – ikona i napis tylko tam. */}
                  <div className="k4-v2Links">
                    <a href={CONTACT.emailHref} className="k4-v2Link" data-kind="mail">
                      <DirectIcon kind="mail" />
                      <span className="k4-directLabel">Napisz</span>
                      <span className="k4-directValue">{CONTACT.email}</span>
                    </a>
                    <a href={CONTACT.phoneHref} className="k4-v2Link" data-kind="phone">
                      <DirectIcon kind="phone" />
                      <span className="k4-directLabel">Zadzwoń</span>
                      <span className="k4-directValue">{CONTACT.phoneDisplay}</span>
                    </a>
                  </div>
                </div>

                <div className="k4-v2Block">
                  <p className="k4-v2BlockHead">
                    Godziny rozmów
                  </p>
                  <p className="k4-v2Meta">
                    Poniedziałek – Sobota
                    <br />
                    9:00 – 19:00
                  </p>
                </div>
              </div>
            </div>

            <div className="k4-v2Right">
              {sent ? (
                <SentPanel
                  title="Dziękujemy za wiadomość"
                  summary={`Odezwiemy się ${replyTo} najszybciej jak to możliwe — zwykle tego samego dnia roboczego.`}
                  onReset={reset}
                />
              ) : (
                <form onSubmit={handleSubmit} noValidate className="k4-form k4-v2Form">
                  <div className="k4-field">
                    <label htmlFor="v2-name" className="k4-label k4-labelLight">
                      Imię <span className="k4-acc" aria-hidden="true">*</span>
                    </label>
                    <input
                      id="v2-name"
                      name="name"
                      type="text"
                      autoComplete="given-name"
                      required
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="Jan Kowalski"
                      className="k4-lineInput k4-lineInputLight"
                    />
                  </div>

                  {/* E-mail i telefon osobno (2026-12-21); od 2026-12-23 wystarczy jedno z nich. Obok siebie, na wąskim
                      ekranie jedno pod drugim. */}
                  <div className="k4-fieldPair" role="group" aria-describedby="v2-contact-hint">
                    <div className="k4-field">
                      <label htmlFor="v2-email" className="k4-label k4-labelLight">
                        E-mail
                      </label>
                      <input
                        id="v2-email"
                        name="email"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (error) setError(null);
                        }}
                        placeholder="jan@twojafirma.pl"
                        className="k4-lineInput k4-lineInputLight"
                      />
                    </div>

                    <div className="k4-field">
                      <label htmlFor="v2-phone" className="k4-label k4-labelLight">
                        Telefon
                      </label>
                      <input
                        id="v2-phone"
                        name="phone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          if (error) setError(null);
                        }}
                        placeholder="000 000 000"
                        className="k4-lineInput k4-lineInputLight"
                      />
                    </div>

                    <p id="v2-contact-hint" className="k4-pairHint">
                      Wystarczy jedno z nich <span className="k4-acc" aria-hidden="true">*</span>
                    </p>
                  </div>

                  <div className="k4-field">
                    <label htmlFor="v2-msg" className="k4-label k4-labelLight">
                      Wiadomość <span className="k4-optLight">(opcjonalnie)</span>
                    </label>
                    <textarea
                      id="v2-msg"
                      name="message"
                      rows={2}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Napisz w dwóch zdaniach, czego potrzebujesz..."
                      className="k4-lineInput k4-lineInputLight k4-textarea"
                    />
                  </div>

                  {error && (
                    <p className="k4-error k4-errorLight" role="alert">
                      {error}
                    </p>
                  )}

                  {/* Tekst z lewej, przycisk z prawej; gdy brakuje miejsca (telefon) – tekst nad przyciskiem. */}
                  <div className="k4-submitRow">
                    <p className="k4-rodo k4-rodoLight">
                      Dane wykorzystamy wyłącznie do odpowiedzi na Twoje zapytanie. Bez spamu i&nbsp;bez zobowiązań.
                    </p>
                    <CtaSubmit label="Wyślij wiadomość" />
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
