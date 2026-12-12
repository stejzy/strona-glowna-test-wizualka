import { ProcessDemo } from "@/components/ProcessDemo";

// Strona demo: sekcja „Jak działamy” z odstępem przed i po, żeby dało się ją przewinąć.
export default function ProcessDemoPage() {
  return (
    <main>
      <section className="flex min-h-[92vh] flex-col justify-between px-4 py-8 min-[821px]:px-8">
        <span className="font-mono text-sm text-muted">Prototyp · Kierunek 1 · Creative Engineering Studio</span>
        <div className="mx-auto w-full max-w-[1376px]">
          <h1 className="m-0 text-[clamp(64px,12vw,180px)] font-black uppercase leading-[0.84] text-orange-deep [font-stretch:62%]">
            Sekcja
            <br />
            „Jak działamy”
          </h1>
          <p className="mt-6 max-w-[540px] text-lg">
            Przewiń w dół. Ścieżka wypełnia się wraz ze scrollem, w kolejnych etapach pojawiają się znaczniki i opisy, a
            na końcu meta. Warianty A–D przełączasz paskiem na dole albo klawiszami 1–4 (← →).
          </p>
        </div>
        <span className="font-mono text-sm" aria-hidden="true">
          ↓ przewiń
        </span>
      </section>

      <div className="border-t border-ink" />
      <ProcessDemo />

      <section className="min-h-[90vh] border-t border-ink px-4 py-14 min-[821px]:px-8 min-[821px]:py-28">
        <div className="mx-auto max-w-[1376px]">
          <h2 className="m-0 text-[64px] font-black uppercase leading-[0.86] [font-stretch:62%] min-[821px]:text-[clamp(56px,8vw,120px)]">
            Co mówią
            <br />
            klienci
          </h2>
          <p className="mt-4 font-mono text-sm text-muted">[następna sekcja – tylko jako odstęp]</p>
        </div>
      </section>

    </main>
  );
}
