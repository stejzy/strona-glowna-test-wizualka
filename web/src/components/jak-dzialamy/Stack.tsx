import Image from "next/image";
import { PhotoSlot } from "./PhotoSlot";
import { StepText } from "./StepText";
import { STEPS } from "./steps";

/**
 * Etapy na telefonie i tablecie („Stos kart”, wybrany 2026-12-29): karta zatrzymuje się u góry ekranu, a następna
 * nasuwa się na nią (sam CSS, position: sticky). Do 600 px zdjęcie stoi pod tekstem, powyżej – z prawej. Zdjęcia te same co na komputerze (steps.ts, `image`);
 * gdzie ich nie ma, stoi „Miejsce na zdjęcie”.
 */
export function Stack() {
  return (
    <ol className="jd-stack">
      {STEPS.map((step, i) => (
        <li key={step.title} style={{ top: `calc(var(--jd-stackTop) + ${i * 8}px)` }}>
          <StepText index={i} />
          <div className="jd-stackPhoto">
            {step.image ? <Image src={step.image} alt="" fill sizes="(max-width: 600px) 92vw, (max-width: 900px) 50vw, (max-height: 560px) 50vw, 1px" /> : <PhotoSlot />}
          </div>
        </li>
      ))}
    </ol>
  );
}
