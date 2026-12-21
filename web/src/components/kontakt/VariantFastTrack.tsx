"use client";

import { useState, type FormEvent } from "react";
import { RollLabel } from "@/components/iteracja4/RollLabel";
import { ArrowIcon, SentPanel } from "./ContactBits";
import { CALLBACK_SLOTS, CONTACT, SERVICES } from "./data";

type Mode = "message" | "callback";

const STEPS = [
  { num: "01", title: "Krótka rozmowa (15 min)", desc: "Poznajemy Twój biznes, cel i termin." },
  { num: "02", title: "Konkretny plan i wycena", desc: "Wiesz dokładnie, co powstanie i ile kosztuje." },
  { num: "03", title: "Start bez przeciągania", desc: "Przechodzimy od razu do projektu i wdrożenia." },
] as const;

/**
 * Wariant 3: Szybki start (maksymalna konwersja, minimalne tarcie).
 * Dwie błyskawiczne ścieżki: „Napisz krótko” (tylko 1 wymagane pole + opcjonalne chipy)
 * oraz „Oddzwońcie” (dosłownie sam numer telefonu + 1 klik na porę kontaktu).
 */
export function VariantFastTrack() {
  const [mode, setMode] = useState<Mode>("message");
  const [topic, setTopic] = useState<string | null>(null);
  const [contact, setContact] = useState("");
  const [note, setNote] = useState("");
  const [phone, setPhone] = useState("");
  const [slot, setSlot] = useState<string>(CALLBACK_SLOTS[0]);
  const [error, setError] = useState<string | null>(null);
  const [sentSummary, setSentSummary] = useState<string | null>(null);

  const switchMode = (next: Mode) => {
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
        `Odezwiemy się na ${contact.trim()} zwykle w ciągu kilku godzin.${topic ? ` Temat: ${topic}.` : ""}`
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
    <section id="kontakt" aria-labelledby="k4-v3-title" className="k4-v3">
      <div className="i4-container k4-v3Grid">
        <div className="k4-v3Left">
          <p className="k4-monoTag k4-monoTagLight">BEZPŁATNA KONSULTACJA</p>
          <div className="k4-head" data-head>
            <h2 id="k4-v3-title" className="k4-v3Title">
              Napisz w&nbsp;30&nbsp;sekund<span className="k4-acc">.</span>
            </h2>
            <p className="k4-v3Lead">
              Nie musisz pisać długiego briefu. Wystarczy jeden kontakt — resztę ustalimy w&nbsp;krótkiej rozmowie.
            </p>
          </div>

          <ol className="k4-steps">
            {STEPS.map((s) => (
              <li key={s.num} className="k4-step">
                <span className="k4-stepNum">{s.num}</span>
                <div>
                  <strong className="k4-stepTitle">{s.title}</strong>
                  <p className="k4-stepDesc">{s.desc}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="k4-v3Direct">
            <div className="k4-v3DirectItem">
              <span className="k4-v3DirectLabel">Zadzwoń od razu</span>
              <a href={CONTACT.phoneHref} className="k4-v3DirectLink">
                {CONTACT.phoneDisplay}
              </a>
            </div>
            <div className="k4-v3DirectItem">
              <span className="k4-v3DirectLabel">Lub napisz maila</span>
              <div className="k4-directRow">
                <a href={CONTACT.emailHref} className="k4-v3DirectLink">
                  {CONTACT.email}
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="k4-v3Card">
          {sentSummary ? (
            <SentPanel
              title={mode === "callback" ? "Prośba o telefon przyjęta" : "Zgłoszenie wysłane"}
              summary={sentSummary}
              onReset={reset}
            />
          ) : (
            <>
              <div className="k4-modeTabs" role="tablist" aria-label="Sposób kontaktu">
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "message"}
                  onClick={() => switchMode("message")}
                  className={`k4-modeTab ${mode === "message" ? "is-active" : ""}`}
                >
                  Napisz krótko
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "callback"}
                  onClick={() => switchMode("callback")}
                  className={`k4-modeTab ${mode === "callback" ? "is-active" : ""}`}
                >
                  Oddzwońcie do mnie
                </button>
              </div>

              <form onSubmit={handleSubmit} noValidate className="k4-form k4-v3Form">
                {mode === "message" ? (
                  <>
                    <fieldset className="k4-fieldset">
                      <legend className="k4-label k4-labelLight">
                        Czego szukasz? <span className="k4-optLight">(opcjonalnie)</span>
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
                              className={`k4-chip k4-chipLight ${active ? "is-active" : ""}`}
                            >
                              {service}
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>

                    <div className="k4-field">
                      <label htmlFor="v3-contact" className="k4-label k4-labelLight">
                        Twój e-mail lub numer telefonu <span className="k4-acc" aria-hidden="true">*</span>
                      </label>
                      <input
                        id="v3-contact"
                        name="contact"
                        type="text"
                        autoComplete="email"
                        required
                        value={contact}
                        onChange={(e) => {
                          setContact(e.target.value);
                          if (error) setError(null);
                        }}
                        placeholder="np. anna@salon.pl lub 518 094 521"
                        className="k4-boxInput"
                      />
                    </div>

                    <div className="k4-field">
                      <label htmlFor="v3-note" className="k4-label k4-labelLight">
                        Jedno zdanie o projekcie <span className="k4-optLight">(opcjonalnie)</span>
                      </label>
                      <textarea
                        id="v3-note"
                        name="note"
                        rows={2}
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="Np. potrzebuję nowej strony z rezerwacją online"
                        className="k4-boxInput k4-textarea"
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <p className="k4-v3CallbackIntro">
                      Zostaw numer — oddzwonimy bez żadnego formularza i&nbsp;w&nbsp;kilka minut podpowiemy najlepsze
                      rozwiązanie.
                    </p>

                    <div className="k4-field">
                      <label htmlFor="v3-phone" className="k4-label k4-labelLight">
                        Twój numer telefonu <span className="k4-acc" aria-hidden="true">*</span>
                      </label>
                      <input
                        id="v3-phone"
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
                        className="k4-boxInput k4-boxInputBig"
                      />
                    </div>

                    <fieldset className="k4-fieldset">
                      <legend className="k4-label k4-labelLight">Kiedy najwygodniej porozmawiać?</legend>
                      <div className="k4-chips">
                        {CALLBACK_SLOTS.map((s) => {
                          const active = slot === s;
                          return (
                            <button
                              key={s}
                              type="button"
                              onClick={() => setSlot(s)}
                              aria-pressed={active}
                              className={`k4-chip k4-chipLight ${active ? "is-active" : ""}`}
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
                  <p className="k4-error k4-errorLight" role="alert">
                    {error}
                  </p>
                )}

                <button type="submit" className="k4-btnPrimary k4-btnFull i4-roll">
                  <RollLabel text={mode === "callback" ? "Poproś o telefon" : "Umów bezpłatną rozmowę"} />
                  <span className="k4-btnDot">
                    <ArrowIcon />
                  </span>
                </button>

                <div className="k4-v3Foot">
                  <span className="k4-statusDot" aria-hidden="true" />
                  <span>
                    {mode === "callback"
                      ? "Oddzwaniamy zwykle tego samego dnia roboczego."
                      : "Odpowiedź w ciągu 24 h · Bez zobowiązań."}
                  </span>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
