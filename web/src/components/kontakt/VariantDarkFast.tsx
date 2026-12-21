"use client";

import { useState, type FormEvent } from "react";
import { RollLabel } from "@/components/iteracja4/RollLabel";
import { ArrowIcon, SentPanel } from "./ContactBits";
import { CALLBACK_SLOTS, CONTACT, SERVICES } from "./data";

type DarkMode = "message" | "callback";

/**
 * Podwersja 1C: Ciemny szybki start (ciemny klimat K3Flow + minimalne tarcie).
 * Dwie zakładki na czystym podkreśleniu (bez pigułki w pigułce):
 * 01 · Napisz krótko (tylko 1 pole wymagane) oraz 02 · Oddzwońcie do mnie (sam numer telefonu).
 */
export function VariantDarkFast() {
  const [mode, setMode] = useState<DarkMode>("message");
  const [topic, setTopic] = useState<string | null>(null);
  const [contact, setContact] = useState("");
  const [note, setNote] = useState("");
  const [phone, setPhone] = useState("");
  const [slot, setSlot] = useState<string>(CALLBACK_SLOTS[0]);
  const [error, setError] = useState<string | null>(null);
  const [sentSummary, setSentSummary] = useState<string | null>(null);

  const switchMode = (next: DarkMode) => {
    setMode(next);
    setError(null);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (mode === "message") {
      if (!contact.trim()) {
        setError("Zostaw e-mail lub numer telefonu — to jedyne wymagane pole.");
        return;
      }
      setError(null);
      setSentSummary(
        `Odezwiemy się na ${contact.trim()} zwykle w ciągu 1 dnia roboczego.${topic ? ` Temat: ${topic}.` : ""}`
      );
      return;
    }

    if (!phone.trim()) {
      setError("Podaj numer telefonu, na który mamy oddzwonić.");
      return;
    }
    setError(null);
    setSentSummary(`Oddzwonimy pod numer ${phone.trim()} (${slot.toLowerCase()}).`);
  };

  const reset = () => {
    setContact("");
    setNote("");
    setPhone("");
    setTopic(null);
    setError(null);
    setSentSummary(null);
  };

  return (
    <section id="kontakt" aria-labelledby="k4-v1c-title" className="k4-v1c">
      <div className="i4-container k4-v1cInner">
        <div className="k4-v1cLeft">
          <p className="k4-monoTag k4-monoTagDark">BEZPŁATNA KONSULTACJA · 15 MIN</p>
          <div className="k4-head" data-head>
            <h2 id="k4-v1c-title" className="k4-v1cTitle">
              Porozmawiajmy
              <br />
              o&nbsp;Twoim projekcie<span className="k4-acc">.</span>
            </h2>
            <p className="k4-v1Lead">
              Nie musisz pisać długiego briefu. Wystarczy jedno pole kontaktowe — resztę ustalimy w&nbsp;krótkiej
              rozmowie.
            </p>
          </div>

          <ul className="k4-v1cPerks">
            <li>Bez zobowiązań</li>
            <li>Konkretny plan i&nbsp;wycena</li>
            <li>Odpowiedź do 24 h</li>
          </ul>

          <div className="k4-v1Direct">
            <div className="k4-directRow">
              <a href={CONTACT.phoneHref} className="k4-v1Link">
                {CONTACT.phoneDisplay}
              </a>
            </div>
            <div className="k4-directRow">
              <a href={CONTACT.emailHref} className="k4-v1Link">
                {CONTACT.email}
              </a>
            </div>
          </div>
        </div>

        <div className="k4-v1cPanel">
          {sentSummary ? (
            <SentPanel
              dark
              title={mode === "callback" ? "Prośba o telefon przyjęta" : "Zgłoszenie wysłane"}
              summary={sentSummary}
              onReset={reset}
            />
          ) : (
            <>
              <div className="k4-v1cTabs" role="tablist" aria-label="Sposób kontaktu">
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "message"}
                  onClick={() => switchMode("message")}
                  className={`k4-v1cTab ${mode === "message" ? "is-active" : ""}`}
                >
                  <span className="k4-v1cTabNum" aria-hidden="true">01</span>
                  Napisz krótko
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "callback"}
                  onClick={() => switchMode("callback")}
                  className={`k4-v1cTab ${mode === "callback" ? "is-active" : ""}`}
                >
                  <span className="k4-v1cTabNum" aria-hidden="true">02</span>
                  Oddzwońcie do mnie
                </button>
              </div>

              <form onSubmit={handleSubmit} noValidate className="k4-form k4-v1cForm">
                {mode === "message" ? (
                  <>
                    <fieldset className="k4-fieldset">
                      <legend className="k4-label k4-labelDark">
                        Czego potrzebujesz? <span className="k4-opt">(opcjonalnie)</span>
                      </legend>
                      <div className="k4-chips">
                        {SERVICES.map((service) => {
                          const active = topic === service;
                          return (
                            <button
                              key={service}
                              type="button"
                              onClick={() => setTopic(active ? null : service)}
                              aria-pressed={active}
                              className={`k4-v1cChip ${active ? "is-active" : ""}`}
                            >
                              {service}
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>

                    <div className="k4-field">
                      <label htmlFor="v1c-contact" className="k4-label k4-labelDark">
                        Twój e-mail lub numer telefonu <span className="k4-acc" aria-hidden="true">*</span>
                      </label>
                      <input
                        id="v1c-contact"
                        name="contact"
                        type="text"
                        autoComplete="email"
                        required
                        value={contact}
                        onChange={(e) => {
                          setContact(e.target.value);
                          if (error) setError(null);
                        }}
                        placeholder="np. anna@firma.pl lub 518 094 521"
                        className="k4-darkInput"
                      />
                    </div>

                    <div className="k4-field">
                      <label htmlFor="v1c-note" className="k4-label k4-labelDark">
                        Jedno zdanie o projekcie <span className="k4-opt">(opcjonalnie)</span>
                      </label>
                      <textarea
                        id="v1c-note"
                        name="note"
                        rows={2}
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="Np. strona dla gabinetu z systemem rezerwacji"
                        className="k4-darkInput k4-textarea"
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <p className="k4-v1cCallNote">
                      Zostaw sam numer — oddzwonimy i&nbsp;w&nbsp;kilka minut podpowiemy najlepsze rozwiązanie dla
                      Twojej firmy.
                    </p>

                    <div className="k4-field">
                      <label htmlFor="v1c-phone" className="k4-label k4-labelDark">
                        Twój numer telefonu <span className="k4-acc" aria-hidden="true">*</span>
                      </label>
                      <input
                        id="v1c-phone"
                        name="phone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        required
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          if (error) setError(null);
                        }}
                        placeholder="np. 518 094 521"
                        className="k4-darkInput k4-darkInputBig"
                      />
                    </div>

                    <fieldset className="k4-fieldset">
                      <legend className="k4-label k4-labelDark">Kiedy najwygodniej porozmawiać?</legend>
                      <div className="k4-chips">
                        {CALLBACK_SLOTS.map((s) => {
                          const active = slot === s;
                          return (
                            <button
                              key={s}
                              type="button"
                              onClick={() => setSlot(s)}
                              aria-pressed={active}
                              className={`k4-v1cChip ${active ? "is-active" : ""}`}
                            >
                              {s}
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>
                  </>
                )}

                {error && (
                  <p className="k4-error k4-errorDark" role="alert">
                    {error}
                  </p>
                )}

                <button type="submit" className="k4-btnAzureDark k4-btnFull i4-roll">
                  <RollLabel text={mode === "callback" ? "Poproś o telefon" : "Umów bezpłatną rozmowę"} />
                  <span className="k4-btnDot k4-btnDotOnAzure">
                    <ArrowIcon />
                  </span>
                </button>

                <p className="k4-status k4-statusDark k4-v1cFoot">
                  <span className="k4-statusDot" aria-hidden="true" />
                  {mode === "callback"
                    ? "Oddzwaniamy tego samego dnia roboczego"
                    : "Wolne terminy · odpowiedź do 24 h"}
                </p>
              </form>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
