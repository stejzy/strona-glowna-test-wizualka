import type { CSSProperties } from "react";
import { Icon, type IconName } from "./icons";

/**
 * Historia klienta w trzech zdaniach (2026-12-23): duży tekst, który zapala się słowo po słowie w tempie przewijania,
 * z ikonami wpisanymi w zdanie. Sam CSS (animation-timeline: view()) – bez wsparcia przeglądarki tekst jest po prostu
 * widoczny. Ikony to ozdoba (aria-hidden), zdanie czyta się bez nich.
 */
const TEXT: (string | { icon: IconName })[] = [
  "Ktoś", "właśnie", { icon: "search" }, "szuka", "tego,", "co\u00a0robisz.",
  "Wchodzi", { icon: "phone" }, "na\u00a0Twoją", "stronę,", "umawia", { icon: "calendar" }, "wizytę",
  "albo", "zamawia", { icon: "shop" }, "z\u00a0dostawą.",
];
const END = ["A\u00a0Ty", "w\u00a0tym", "czasie", "robisz", "swoje."];

export function Story() {
  const total = TEXT.length + END.length;
  const at = (i: number) => ({ "--i": i / total }) as CSSProperties;
  return (
    <section className="p2-story" aria-label="Co strona robi za Ciebie">
      <p className="p2-storyText i4-container">
        {TEXT.map((t, i) =>
          typeof t === "string" ? (
            <span key={i} style={at(i)}>
              {t}{" "}
            </span>
          ) : (
            <span key={i} className="p2-storyIcon" style={at(i)}>
              <Icon name={t.icon} size="0.56em" />
            </span>
          ),
        )}
        <span className="p2-storyEnd">
          {END.map((t, i) => (
            <span key={t} style={at(TEXT.length + i)}>
              {t}{" "}
            </span>
          ))}
        </span>
      </p>
    </section>
  );
}
