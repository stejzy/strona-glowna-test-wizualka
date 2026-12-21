"use client";

import { useRef, useState, type CSSProperties, type FormEvent } from "react";
import { CtaSubmit } from "@/components/iteracja4/CtaButton";
import { SentPanel } from "./ContactBits";
import { CONTACT } from "./data";
import {
  FlowLinesCanvas,
  LightLogoBackdrop,
  LightLogoTuner,
  useLightLogoConfig,
  type LightLogoConfig,
} from "./LightGridEffects";

/** "none" – samo jasne tło bez warstwy w tle (wersja 4 · Najlepsze od 2026-12-21). */
export type LightGridEffect = "logo" | "grid-pulse" | "flow-canvas" | "none";

/** Mały architektoniczny znacznik „+” na przecięciu linii siatki (podwersja 2B). */
function GridCross({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" width="13" height="13" viewBox="0 0 13 13" className={`k4-v2Cross ${className}`}>
      <path d="M6.5 0v13M0 6.5h13" stroke="currentColor" strokeWidth="1.25" />
    </svg>
  );
}

/**
 * Wariant 2: Jasna siatka redakcyjna (układ i napisy stałe w 2A, 2B i 2C).
 * Podwersje zmieniają wyłącznie warstwę tła / animacji:
 * - "logo" (2A): geometryczny znak K3Flow w tle reagujący na kursor + zwijany panel strojenia
 * - "grid-pulse" (2B): impulsy płynące po liniach siatki + krzyżyki na przecięciach + linia gotowości formularza
 * - "flow-canvas" (2C): kinetyczne błękitne linie przepływu (canvas 2D) nawiązujące do wstęgi z hero
 */
export function VariantLightGrid({
  effect = "logo",
  fixedLogo,
  showTuner = true,
  refined = false,
}: {
  effect?: LightGridEffect;
  /** Gdy podane (wersja 4 · Najlepsze), używa stałych parametrów logo zamiast stanu z suwaków. */
  fixedLogo?: LightLogoConfig;
  showTuner?: boolean;
  /** Wersja 4 · Najlepsze: skrócony główny tekst + przeniesiony czas odpowiedzi + powiększone bloki kontaktu. */
  refined?: boolean;
}) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const logo = useLightLogoConfig();
  const activeLogo = fixedLogo ?? logo.cfg;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !phone.trim()) {
      setError("Uzupełnij imię, e-mail i numer telefonu.");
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

  // Postęp gotowości formularza dla linii w 2B (0..1)
  const progress = sent
    ? 1
    : (name.trim() ? 0.45 : 0) + (email.trim() ? 0.225 : 0) + (phone.trim() ? 0.225 : 0) + (message.trim() ? 0.1 : 0);

  return (
    <section
      id="kontakt"
      aria-labelledby="k4-v2-title"
      className={`k4-v2 ${refined ? "k4-v2Refined" : ""}`}
      data-effect={effect}
    >
      <div ref={frameRef} className="i4-container k4-v2Frame">
        {effect === "logo" && <LightLogoBackdrop hostRef={frameRef} cfg={activeLogo} />}
        {effect === "flow-canvas" && <FlowLinesCanvas hostRef={frameRef} />}

        <div className="k4-v2Top">
          <div className="k4-head" data-head>
            <h2 id="k4-v2-title" className="k4-v2Title">
              Porozmawiajmy <span className="k4-acc">/ teraz.</span>
            </h2>
          </div>

          {effect === "grid-pulse" && (
            <>
              <span className="k4-v2PulseH" aria-hidden="true" />
              <span
                className="k4-v2Progress"
                style={{ ["--k4-prog" as string]: progress } as CSSProperties}
                aria-hidden="true"
              />
              <GridCross className="k4-v2CrossL" />
              <GridCross className="k4-v2CrossR" />
            </>
          )}
        </div>

        <div className="k4-v2Grid">
          <div className="k4-v2Left">
            {effect === "grid-pulse" && (
              <>
                <span className="k4-v2PulseV" aria-hidden="true" />
                <GridCross className="k4-v2CrossMid" />
              </>
            )}
            {refined ? (
              <p className="k4-v2Lead">
                Zostaw kontakt — wrócimy z&nbsp;konkretnym planem i&nbsp;wyceną. Odpowiadamy zwykle tego samego dnia
                roboczego.
              </p>
            ) : (
              <p className="k4-v2Lead">
                Strony, sklepy, systemy rezerwacji, asystenci AI i&nbsp;automatyzacje. Zostaw kontakt — wrócimy
                z&nbsp;konkretnym planem i&nbsp;wyceną.
              </p>
            )}

            <div className="k4-v2InfoBlocks">
              <div className="k4-v2Block">
                <p className="k4-v2BlockHead">
                  Bezpośredni kontakt
                </p>
                <div className="k4-v2Links">
                  <div className="k4-directRow">
                    <a href={CONTACT.emailHref} className="k4-v2Link">
                      {CONTACT.email}
                    </a>
                  </div>
                  <div className="k4-directRow">
                    <a href={CONTACT.phoneHref} className="k4-v2Link">
                      {CONTACT.phoneDisplay}
                    </a>
                  </div>
                </div>
              </div>

              <div className="k4-v2Block">
                <p className="k4-v2BlockHead">
                  Godziny rozmów
                </p>
                {refined ? (
                  <p className="k4-v2Meta">
                    Poniedziałek – Piątek
                    <br />
                    9:00 – 17:00
                  </p>
                ) : (
                  <>
                    <p className="k4-v2Meta">Poniedziałek – Piątek: 9:00 – 17:00</p>
                    <p className="k4-v2MetaMuted">Odpowiadamy zwykle tego samego dnia roboczego.</p>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="k4-v2Right">
            {sent ? (
              <SentPanel
                title="Dziękujemy za wiadomość"
                summary={`Odezwiemy się na ${email.trim()} lub pod numer ${phone.trim()} najszybciej jak to możliwe — zwykle tego samego dnia roboczego.`}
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

                {/* E-mail i telefon osobno (2026-12-21) – oba wymagane; obok siebie, na wąskim ekranie jedno pod drugim. */}
                <div className="k4-fieldPair">
                  <div className="k4-field">
                    <label htmlFor="v2-email" className="k4-label k4-labelLight">
                      E-mail <span className="k4-acc" aria-hidden="true">*</span>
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
                      required
                      className="k4-lineInput k4-lineInputLight"
                    />
                  </div>

                  <div className="k4-field">
                    <label htmlFor="v2-phone" className="k4-label k4-labelLight">
                      Telefon <span className="k4-acc" aria-hidden="true">*</span>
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
                      placeholder="518 094 521"
                      required
                      className="k4-lineInput k4-lineInputLight"
                    />
                  </div>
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

                <div className="k4-submitRow">
                  <CtaSubmit label="Wyślij wiadomość" />
                </div>

                <p className="k4-rodo k4-rodoLight">
                  Dane wykorzystamy wyłącznie do odpowiedzi na Twoje zapytanie. Bez spamu i&nbsp;bez zobowiązań.
                </p>
              </form>
            )}
          </div>
        </div>

        {effect === "logo" && showTuner && <LightLogoTuner cfg={logo.cfg} save={logo.save} patch={logo.patch} />}
      </div>
    </section>
  );
}
