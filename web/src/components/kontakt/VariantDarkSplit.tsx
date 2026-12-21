"use client";

import { useCallback, useEffect, useState, useSyncExternalStore, type CSSProperties, type FormEvent } from "react";
import { RollLabel } from "@/components/iteracja4/RollLabel";
import { ArrowIcon, SentPanel } from "./ContactBits";
import { CONTACT, SERVICES } from "./data";

type LogoConfig = {
  x: number; // % szerokości sekcji (-20..120)
  y: number; // % wysokości sekcji (-20..120)
  size: number; // px (160..1100)
  rotate: number; // deg (0..360)
  opacity: number; // % (1..16)
};

type LogoPreset = {
  id: string;
  label: string;
  cfg: LogoConfig;
};

const LOGO_PRESETS: LogoPreset[] = [
  { id: "bl", label: "Lewy dół", cfg: { x: 8, y: 88, size: 440, rotate: 0, opacity: 3.5 } },
  { id: "br", label: "Prawy dół", cfg: { x: 92, y: 88, size: 540, rotate: 28, opacity: 4 } },
  { id: "center", label: "Gigant środek", cfg: { x: 44, y: 54, size: 860, rotate: 15, opacity: 2.5 } },
  { id: "title", label: "Za tytułem", cfg: { x: 16, y: 28, size: 520, rotate: 342, opacity: 4 } },
  { id: "tr", label: "Prawa góra", cfg: { x: 94, y: 16, size: 480, rotate: 60, opacity: 3.5 } },
];

const DEFAULT_CFG = LOGO_PRESETS[0].cfg;
const LOGO_STORAGE_KEY = "k3flow-kontakt-v1-logo";
const LOGO_EVENT = "k3flow-kontakt-v1-logo-change";
const DEFAULT_SERIALIZED = JSON.stringify(DEFAULT_CFG);

function readLogoRaw(): string {
  try {
    const raw = localStorage.getItem(LOGO_STORAGE_KEY);
    if (!raw) return DEFAULT_SERIALIZED;
    const p = JSON.parse(raw) as Partial<LogoConfig>;
    const clean: LogoConfig = {
      x: typeof p.x === "number" ? p.x : DEFAULT_CFG.x,
      y: typeof p.y === "number" ? p.y : DEFAULT_CFG.y,
      size: typeof p.size === "number" ? p.size : DEFAULT_CFG.size,
      rotate: typeof p.rotate === "number" ? p.rotate : DEFAULT_CFG.rotate,
      opacity: typeof p.opacity === "number" ? p.opacity : DEFAULT_CFG.opacity,
    };
    return JSON.stringify(clean);
  } catch {
    return DEFAULT_SERIALIZED;
  }
}

function subscribeLogo(onStoreChange: () => void) {
  window.addEventListener(LOGO_EVENT, onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener(LOGO_EVENT, onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

function sameCfg(a: LogoConfig, b: LogoConfig) {
  return a.x === b.x && a.y === b.y && a.size === b.size && a.rotate === b.rotate && a.opacity === b.opacity;
}

/**
 * Wariant 1A: Ciemny blok (inspiracja: kreskod.pl × K3Flow) + podgląd ustawień logo w tle.
 * Kontrastowa sekcja w kolorze atramentu K3Flow (#0b0f19) – dobrze domyka jasną stronę główną.
 * Tylko 2 wymagane pola (imię + e-mail lub telefon), opcjonalne chipy usług i krótkie pole wiadomości.
 */
export function VariantDarkSplit() {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [topics, setTopics] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const [controlsOpen, setControlsOpen] = useState(true);
  const [copiedCfg, setCopiedCfg] = useState(false);

  const rawCfg = useSyncExternalStore(subscribeLogo, readLogoRaw, () => DEFAULT_SERIALIZED);
  const cfg = JSON.parse(rawCfg) as LogoConfig;

  const saveCfg = useCallback((next: LogoConfig) => {
    try {
      localStorage.setItem(LOGO_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
    window.dispatchEvent(new Event(LOGO_EVENT));
  }, []);

  const patchCfg = useCallback(
    (part: Partial<LogoConfig>) => {
      saveCfg({ ...cfg, ...part });
    },
    [cfg, saveCfg]
  );

  useEffect(() => {
    if (!copiedCfg) return;
    const t = window.setTimeout(() => setCopiedCfg(false), 1800);
    return () => window.clearTimeout(t);
  }, [copiedCfg]);

  const copySettings = async () => {
    const text = `Logo w tle (1A): X=${cfg.x}%, Y=${cfg.y}%, wielkość=${cfg.size}px, obrót=${cfg.rotate}°, widoczność=${cfg.opacity}%`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCfg(true);
    } catch {
      // ignore clipboard errors
    }
  };

  const toggleTopic = (topic: string) => {
    setTopics((prev) => (prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic]));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !contact.trim()) {
      setError("Podaj imię oraz e-mail lub numer telefonu, żebyśmy mogli wrócić z odpowiedzią.");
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

  const watermarkStyle: CSSProperties = {
    left: `${cfg.x}%`,
    top: `${cfg.y}%`,
    width: `${cfg.size}px`,
    opacity: cfg.opacity / 100,
    transform: `translate(-50%, -50%) rotate(${cfg.rotate}deg)`,
  };

  return (
    <section id="kontakt" aria-labelledby="k4-v1-title" className="k4-v1">
      {/* Geometryczny znak K3Flow w tle – sterowany na żywo presetami i suwakami poniżej. */}
      <svg
        className="k4-v1Watermark"
        style={watermarkStyle}
        viewBox="0 0 100 99.6"
        fill="currentColor"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M9.17 86.6A46.63 46.63 0 0 1 90.83 86.6L68.31 99.6L54.83 76.25A5.58 5.58 0 0 0 45.17 76.25L31.69 99.6ZM40.83 0A46.63 46.63 0 0 1 0 70.71L0 44.72L26.96 44.72A5.58 5.58 0 0 0 31.79 36.35L18.31 13ZM100 70.71A46.63 46.63 0 0 1 59.17 0L81.69 13L68.21 36.35A5.58 5.58 0 0 0 73.04 44.72L100 44.72Z" />
      </svg>

      <div className="i4-container k4-v1Inner">
        <div className="k4-v1Left">
          <p className="k4-monoTag k4-monoTagDark">KONTAKT</p>
          <div className="k4-head" data-head>
            <h2 id="k4-v1-title" className="k4-v1Title">
              Masz
              <br />
              projekt<span className="k4-acc">?</span>
            </h2>
            <p className="k4-v1Lead">
              Opowiedz krótko, czego potrzebujesz. Odezwiemy się i&nbsp;zaproponujemy konkretny plan — bez zobowiązań.
            </p>
          </div>

          <div className="k4-v1Direct">
            <div className="k4-directRow">
              <a href={CONTACT.emailHref} className="k4-v1Link">
                {CONTACT.email}
              </a>
            </div>
            <div className="k4-directRow">
              <a href={CONTACT.phoneHref} className="k4-v1Link">
                {CONTACT.phoneDisplay}
              </a>
            </div>
          </div>

          <p className="k4-status k4-statusDark">
            <span className="k4-statusDot" aria-hidden="true" />
            Wolne terminy na nowe projekty
          </p>
        </div>

        <div className="k4-v1Right">
          {sent ? (
            <SentPanel
              dark
              title="Wiadomość wysłana"
              summary={`Dzięki, ${name.trim()}! Odezwiemy się na ${contact.trim()} zwykle w ciągu 1 dnia roboczego.${
                topics.length > 0 ? ` Wybrany temat: ${topics.join(", ")}.` : ""
              }`}
              onReset={reset}
            />
          ) : (
            <form onSubmit={handleSubmit} noValidate className="k4-form">
              <div className="k4-v1FieldRow">
                <div className="k4-field">
                  <label htmlFor="v1-name" className="k4-label k4-labelDark">
                    Imię <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="v1-name"
                    name="name"
                    type="text"
                    autoComplete="given-name"
                    required
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="Jak mamy się do Ciebie zwracać?"
                    className="k4-lineInput k4-lineInputDark"
                  />
                </div>

                <div className="k4-field">
                  <label htmlFor="v1-contact" className="k4-label k4-labelDark">
                    E-mail lub telefon <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="v1-contact"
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
                  Czego potrzebujesz? <span className="k4-opt">(opcjonalnie)</span>
                </legend>
                <div className="k4-chips">
                  {SERVICES.map((service) => {
                    const active = topics.includes(service);
                    return (
                      <button
                        key={service}
                        type="button"
                        onClick={() => toggleTopic(service)}
                        aria-pressed={active}
                        className={`k4-chip k4-chipDark ${active ? "is-active" : ""}`}
                      >
                        {service}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <div className="k4-field">
                <label htmlFor="v1-msg" className="k4-label k4-labelDark">
                  Wiadomość <span className="k4-opt">(opcjonalnie)</span>
                </label>
                <textarea
                  id="v1-msg"
                  name="message"
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Czym się zajmujesz, co ma robić strona i na kiedy?"
                  className="k4-lineInput k4-lineInputDark k4-textarea"
                />
              </div>

              {error && (
                <p className="k4-error k4-errorDark" role="alert">
                  {error}
                </p>
              )}

              <div className="k4-submitRow">
                <button type="submit" className="k4-btnLight i4-roll">
                  <RollLabel text="Wyślij wiadomość" />
                  <span className="k4-btnDot k4-btnDotDark">
                    <ArrowIcon />
                  </span>
                </button>
                <p className="k4-responseHint k4-responseHintDark">
                  Odpowiadamy zwykle w&nbsp;ciągu 1&nbsp;dnia roboczego.
                </p>
              </div>

              <p className="k4-rodo k4-rodoDark">
                Administratorem danych jest K3Flow. Dane z formularza wykorzystamy wyłącznie do odpowiedzi na Twoje
                zapytanie i&nbsp;ustaleń z&nbsp;nim związanych.
              </p>
            </form>
          )}
        </div>
      </div>

      {/* Roboczy panel strojenia logo w tle (tylko do testów w 1A) */}
      <div className="i4-container k4-logoDock">
        <div className={`k4-logoStudio ${controlsOpen ? "is-open" : ""}`}>
          <div className="k4-logoStudioHead">
            <button
              type="button"
              onClick={() => setControlsOpen((o) => !o)}
              aria-expanded={controlsOpen}
              className="k4-logoStudioToggle"
            >
              <span className="k4-logoStudioTitle">Logo w tle</span>
              <span className="k4-logoStudioReadout">
                X {cfg.x}% · Y {cfg.y}% · {cfg.size}px · {cfg.rotate}° · {cfg.opacity}%
              </span>
              <span className="k4-logoStudioChevron" aria-hidden="true">
                {controlsOpen ? "Zwiń" : "Rozwiń"}
              </span>
            </button>

            <div className="k4-logoStudioActions">
              <button type="button" onClick={copySettings} className="k4-logoActionBtn">
                {copiedCfg ? "Skopiowano!" : "Kopiuj parametry"}
              </button>
              <button
                type="button"
                onClick={() => saveCfg(DEFAULT_CFG)}
                className="k4-logoActionBtn"
                disabled={sameCfg(cfg, DEFAULT_CFG)}
              >
                Reset
              </button>
            </div>
          </div>

          {controlsOpen && (
            <div className="k4-logoStudioBody">
              <div className="k4-logoPresets" role="group" aria-label="Gotowe ustawienia logo w tle">
                {LOGO_PRESETS.map((preset) => {
                  const active = sameCfg(cfg, preset.cfg);
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => saveCfg(preset.cfg)}
                      className={`k4-logoPresetBtn ${active ? "is-active" : ""}`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              <div className="k4-logoSliders">
                <label className="k4-sliderField">
                  <span className="k4-sliderHead">
                    <span>Pozycja X</span>
                    <strong>{cfg.x}%</strong>
                  </span>
                  <input
                    type="range"
                    min={-20}
                    max={120}
                    step={1}
                    value={cfg.x}
                    onChange={(e) => patchCfg({ x: Number(e.target.value) })}
                    className="k4-range"
                  />
                </label>

                <label className="k4-sliderField">
                  <span className="k4-sliderHead">
                    <span>Pozycja Y</span>
                    <strong>{cfg.y}%</strong>
                  </span>
                  <input
                    type="range"
                    min={-20}
                    max={120}
                    step={1}
                    value={cfg.y}
                    onChange={(e) => patchCfg({ y: Number(e.target.value) })}
                    className="k4-range"
                  />
                </label>

                <label className="k4-sliderField">
                  <span className="k4-sliderHead">
                    <span>Wielkość</span>
                    <strong>{cfg.size}px</strong>
                  </span>
                  <input
                    type="range"
                    min={160}
                    max={1100}
                    step={10}
                    value={cfg.size}
                    onChange={(e) => patchCfg({ size: Number(e.target.value) })}
                    className="k4-range"
                  />
                </label>

                <label className="k4-sliderField">
                  <span className="k4-sliderHead">
                    <span>Obrót</span>
                    <strong>{cfg.rotate}°</strong>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={360}
                    step={1}
                    value={cfg.rotate}
                    onChange={(e) => patchCfg({ rotate: Number(e.target.value) })}
                    className="k4-range"
                  />
                </label>

                <label className="k4-sliderField">
                  <span className="k4-sliderHead">
                    <span>Widoczność</span>
                    <strong>{cfg.opacity}%</strong>
                  </span>
                  <input
                    type="range"
                    min={1}
                    max={16}
                    step={0.5}
                    value={cfg.opacity}
                    onChange={(e) => patchCfg({ opacity: Number(e.target.value) })}
                    className="k4-range"
                  />
                </label>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
