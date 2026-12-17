"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import {
  ONAS_FLOW_SUBS,
  ONAS_NADOL_SUBS,
  ONAS_VARIANTS,
  type OnasFlowSubId,
  type OnasNadolSubId,
  type OnasVariantId,
} from "./data";
import {
  VariantBakkenGrid,
  VariantFlipTiles,
  VariantGoodFella,
  VariantNadol,
  VariantObysIndex,
} from "./OnasVariants";

const STORAGE_KEY = "k3flow-onas-wariant";
const SUB2_STORAGE_KEY = "k3flow-onas-sub2";
const SUB5_STORAGE_KEY = "k3flow-onas-sub5";
const CHANGE_EVENT = "k3flow-onas-change";

function isVariantId(v: string | null): v is OnasVariantId {
  return v === "1" || v === "2" || v === "3" || v === "4" || v === "5";
}

function isSubId(v: string | null): v is "a" | "b" | "c" | "d" {
  return v === "a" || v === "b" || v === "c" || v === "d";
}

function readState(): string {
  try {
    const params = new URLSearchParams(window.location.search);
    const vParam = params.get("v");
    const subParam = params.get("sub");
    const savedV = localStorage.getItem(STORAGE_KEY);
    const v: OnasVariantId = isVariantId(vParam) ? vParam : isVariantId(savedV) ? savedV : "1";

    const savedSub2 = localStorage.getItem(SUB2_STORAGE_KEY);
    const sub2: OnasNadolSubId = v === "2" && isSubId(subParam) ? subParam : isSubId(savedSub2) ? savedSub2 : "a";

    const savedSub5 = localStorage.getItem(SUB5_STORAGE_KEY);
    const sub5: OnasFlowSubId = v === "5" && isSubId(subParam) ? subParam : isSubId(savedSub5) ? savedSub5 : "a";

    return `${v}:${sub2}:${sub5}`;
  } catch {
    return "1:a:a";
  }
}

function subscribeState(onStoreChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onStoreChange);
  window.addEventListener("popstate", onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onStoreChange);
    window.removeEventListener("popstate", onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

/**
 * Kontener strony /o-nas z przełącznikiem 5 wariantów (1–5, strzałki ← →),
 * podwariantami 2A–2D oraz Flow 5A–5D (klawisze A–D) i przyciskiem powtórki animacji.
 */
export function OnasPageClient() {
  const raw = useSyncExternalStore(subscribeState, readState, () => "1:a:a");
  const [variant, sub2, sub5] = raw.split(":") as [OnasVariantId, OnasNadolSubId, OnasFlowSubId];
  const [replayKey, setReplayKey] = useState(0);

  const write = useCallback((nextV: OnasVariantId, nextSub2: OnasNadolSubId, nextSub5: OnasFlowSubId) => {
    try {
      localStorage.setItem(STORAGE_KEY, nextV);
      localStorage.setItem(SUB2_STORAGE_KEY, nextSub2);
      localStorage.setItem(SUB5_STORAGE_KEY, nextSub5);
      const url = new URL(window.location.href);
      url.searchParams.set("v", nextV);
      if (nextV === "2") url.searchParams.set("sub", nextSub2);
      else if (nextV === "5") url.searchParams.set("sub", nextSub5);
      else url.searchParams.delete("sub");
      window.history.replaceState(null, "", url.toString());
    } catch {
      // ignore storage/history errors
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  const pickVariant = useCallback((id: OnasVariantId) => write(id, sub2, sub5), [write, sub2, sub5]);
  const pickSub2 = useCallback((id: OnasNadolSubId) => write("2", id, sub5), [write, sub5]);
  const pickSub5 = useCallback((id: OnasFlowSubId) => write("5", sub2, id), [write, sub2]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target;
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        (target instanceof HTMLElement && target.isContentEditable)
      ) {
        return;
      }
      const key = e.key.toLowerCase();
      if (isVariantId(key)) {
        pickVariant(key);
        return;
      }
      if (isSubId(key)) {
        if (variant === "2") pickSub2(key);
        else pickSub5(key);
        return;
      }
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        const idx = ONAS_VARIANTS.findIndex((v) => v.id === variant);
        const step = e.key === "ArrowRight" ? 1 : -1;
        pickVariant(ONAS_VARIANTS[(idx + step + ONAS_VARIANTS.length) % ONAS_VARIANTS.length].id);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pickVariant, pickSub2, pickSub5, variant]);

  const current = ONAS_VARIANTS.find((v) => v.id === variant) ?? ONAS_VARIANTS[0];
  const currentSub2 = ONAS_NADOL_SUBS.find((s) => s.id === sub2) ?? ONAS_NADOL_SUBS[0];
  const currentSub5 = ONAS_FLOW_SUBS.find((s) => s.id === sub5) ?? ONAS_FLOW_SUBS[0];
  const hasSub = variant === "2" || variant === "5";
  const activeNote = variant === "2" ? currentSub2.note : variant === "5" ? currentSub5.note : current.note;

  return (
    <div className="on-stage" data-variant={variant} data-sub={variant === "2" ? sub2 : variant === "5" ? sub5 : undefined}>
      <main className="on-main">
        {variant === "1" && <VariantGoodFella />}
        {variant === "2" && <VariantNadol sub={sub2} />}
        {variant === "3" && <VariantObysIndex />}
        {variant === "4" && <VariantBakkenGrid />}
        {variant === "5" && <VariantFlipTiles sub={sub5} replayKey={replayKey} />}
      </main>

      <aside className="on-switcherWrap" aria-label="Przełącznik wariantów sekcji O nas">
        <div className={`on-switcher ${hasSub ? "on-switcherWithSub" : ""}`}>
          <div className="on-switchTop">
            <nav className="on-switchLinks" aria-label="Podglądy">
              <Link href="/" className="on-switchLink">
                ← Hero
              </Link>
              <Link href="/faq" className="on-switchLink">
                FAQ
              </Link>
              <Link href="/kontakt?w=4" className="on-switchLink">
                Kontakt
              </Link>
            </nav>

            <div className="on-switchGroup" role="group" aria-label="Wybierz wariant sekcji O nas">
              {ONAS_VARIANTS.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  aria-pressed={v.id === variant}
                  onClick={() => pickVariant(v.id)}
                  title={`${v.name} (klawisz ${v.id})`}
                  className={`on-switchBtn ${v.id === variant ? "is-active" : ""}`}
                >
                  {v.short}
                </button>
              ))}
            </div>

            {!hasSub && <p className="on-switchNote">{activeNote}</p>}
          </div>

          {variant === "2" && (
            <div className="on-switchSubRow">
              <span className="on-switchSubLabel">Wersja 2:</span>
              <div className="on-switchGroup" role="group" aria-label="Wybierz układ dla wariantu 2 Nadol">
                {ONAS_NADOL_SUBS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={s.id === sub2}
                    onClick={() => pickSub2(s.id)}
                    title={`${s.name} (klawisz ${s.id.toUpperCase()})`}
                    className={`on-switchSubBtn ${s.id === sub2 ? "is-active" : ""}`}
                  >
                    {s.short}
                  </button>
                ))}
              </div>

              <p className="on-switchNote">{currentSub2.note}</p>
            </div>
          )}

          {variant === "5" && (
            <div className="on-switchSubRow">
              <span className="on-switchSubLabel">Wersja 5:</span>
              <div className="on-switchGroup" role="group" aria-label="Wybierz animację Flow dla wariantu 5">
                {ONAS_FLOW_SUBS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={s.id === sub5}
                    onClick={() => pickSub5(s.id)}
                    title={`${s.name} (klawisz ${s.id.toUpperCase()})`}
                    className={`on-switchSubBtn ${s.id === sub5 ? "is-active" : ""}`}
                  >
                    {s.short}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setReplayKey((k) => k + 1)}
                className="on-replayBtn"
                title="Odtwórz animację ponownie"
              >
                ↻ Powtórz
              </button>

              <p className="on-switchNote">{activeNote}</p>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
