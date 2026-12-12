"use client";

import { useState, type FormEvent } from "react";
import { RollLabel } from "@/components/iteracja4/RollLabel";
import { ArrowIcon, CopyButton, SentPanel } from "./ContactBits";
import { CONTACT, SERVICES } from "./data";

/**
 * Podwersja 1B: Architektoniczna siatka (ciemny blok z precyzyjnymi podziałami 1 px).
 * Surowy, inżynieryjny charakter bez powtarzalnych obłości: kanciaste tagi 4 px z numeracją 01–06,
 * specyfikacyjna tabela kontaktu po lewej i ostry przycisk CTA z kwadratem strzałki.
 */
export function VariantDarkGrid() {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [topics, setTopics] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const toggleTopic = (topic: string) => {
    setTopics((prev) => (prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic]));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !contact.trim()) {
      setError("Podaj imię oraz e-mail lub numer telefonu.");
      return;
    }
    setError(null);
    setSent(true);
  };

  const reset = () => {
    setName("");
    setContact("");
    setTopics([]);
    setMessage("");
    setError(null);
    setSent(false);
  };

  return (
    <section id="kontakt" aria-labelledby="k4-v1b-title" className="k4-v1b">
      <div className="i4-container">
        <div className="k4-v1bFrame">
          <div className="k4-v1bBar">
            <span className="k4-monoTag k4-monoTagDark k4-v1bBarTag">KONTAKT / K3FLOW</span>
            <span className="k4-status k4-statusDark">
              <span className="k4-statusDot" aria-hidden="true" />
              Wolne terminy na nowe projekty
            </span>
          </div>

          <div className="k4-v1bGrid">
            <div className="k4-v1bLeft">
              <div>
                <h1 id="k4-v1b-title" className="k4-v1bTitle">
                  Zacznijmy
                  <br />
                  Twój projekt<span className="k4-acc">.</span>
                </h1>
                <p className="k4-v1bLead">
                  Krótki opis wystarczy. Wrócimy z&nbsp;konkretnym planem, terminem i&nbsp;wyceną — bez zobowiązań.
                </p>
              </div>

              <dl className="k4-v1bSpec">
                <div className="k4-v1bSpecRow">
                  <dt>E-mail</dt>
                  <dd className="k4-directRow">
                    <a href={CONTACT.emailHref} className="k4-v1bSpecLink">
                      {CONTACT.email}
                    </a>
                    <CopyButton value={CONTACT.email} dark />
                  </dd>
                </div>
                <div className="k4-v1bSpecRow">
                  <dt>Telefon</dt>
                  <dd>
                    <a href={CONTACT.phoneHref} className="k4-v1bSpecLink">
                      {CONTACT.phoneDisplay}
                    </a>
                  </dd>
                </div>
                <div className="k4-v1bSpecRow">
                  <dt>Odpowiedź</dt>
                  <dd className="k4-v1bSpecText">Zwykle w&nbsp;ciągu 24 h (Pon–Pt)</dd>
                </div>
              </dl>
            </div>

            <div className="k4-v1bRight">
              {sent ? (
                <SentPanel
                  dark
                  title="Wiadomość wysłana"
                  summary={`Dzięki, ${name.trim()}! Wrócimy z odpowiedzią na ${contact.trim()} zwykle w ciągu 1 dnia roboczego.${
                    topics.length > 0 ? ` Zakres: ${topics.join(", ")}.` : ""
                  }`}
                  onReset={reset}
                />
              ) : (
                <form onSubmit={handleSubmit} noValidate className="k4-form k4-v1bForm">
                  <div className="k4-v1FieldRow">
                    <div className="k4-field">
                      <label htmlFor="v1b-name" className="k4-label k4-labelDark">
                        Imię <span aria-hidden="true">*</span>
                      </label>
                      <input
                        id="v1b-name"
                        name="name"
                        type="text"
                        autoComplete="given-name"
                        required
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (error) setError(null);
                        }}
                        placeholder="Twoje imię"
                        className="k4-lineInput k4-lineInputDark"
                      />
                    </div>

                    <div className="k4-field">
                      <label htmlFor="v1b-contact" className="k4-label k4-labelDark">
                        E-mail lub telefon <span aria-hidden="true">*</span>
                      </label>
                      <input
                        id="v1b-contact"
                        name="contact"
                        type="text"
                        autoComplete="email"
                        required
                        value={contact}
                        onChange={(e) => {
                          setContact(e.target.value);
                          if (error) setError(null);
                        }}
                        placeholder="np. jan@firma.pl lub 518..."
                        className="k4-lineInput k4-lineInputDark"
                      />
                    </div>
                  </div>

                  <fieldset className="k4-fieldset">
                    <legend className="k4-label k4-labelDark">
                      Zakres <span className="k4-opt">(opcjonalnie)</span>
                    </legend>
                    <div className="k4-v1bTags">
                      {SERVICES.map((service, idx) => {
                        const active = topics.includes(service);
                        return (
                          <button
                            key={service}
                            type="button"
                            onClick={() => toggleTopic(service)}
                            aria-pressed={active}
                            className={`k4-v1bTag ${active ? "is-active" : ""}`}
                          >
                            <span className="k4-v1bTagNum" aria-hidden="true">
                              {String(idx + 1).padStart(2, "0")}
                            </span>
                            <span>{service}</span>
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  <div className="k4-field">
                    <label htmlFor="v1b-msg" className="k4-label k4-labelDark">
                      Krótko o projekcie <span className="k4-opt">(opcjonalnie)</span>
                    </label>
                    <textarea
                      id="v1b-msg"
                      name="message"
                      rows={2}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Branża, cel strony i orientacyjny termin..."
                      className="k4-lineInput k4-lineInputDark k4-textarea"
                    />
                  </div>

                  {error && (
                    <p className="k4-error k4-errorDark" role="alert">
                      {error}
                    </p>
                  )}

                  <div className="k4-submitRow">
                    <button type="submit" className="k4-btnSharp i4-roll">
                      <RollLabel text="Wyślij zapytanie" />
                      <span className="k4-btnSharpBox">
                        <ArrowIcon />
                      </span>
                    </button>
                  </div>

                  <p className="k4-rodo k4-rodoDark">
                    Administratorem danych jest K3Flow. Dane wykorzystamy wyłącznie do odpowiedzi na Twoje zapytanie.
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
