"use client";

import Link from "next/link";
import { useCallback, useEffect, useSyncExternalStore } from "react";
import {
  DARK_SUB_VARIANTS,
  KONTAKT_VARIANTS,
  LIGHT_SUB_VARIANTS,
  type KontaktVariantId,
  type SubVariantId,
} from "./data";
import { VariantDarkFast } from "./VariantDarkFast";
import { VariantDarkGrid } from "./VariantDarkGrid";
import { VariantDarkSplit } from "./VariantDarkSplit";
import { VariantFastTrack } from "./VariantFastTrack";
import { VariantLightGrid, type LightGridEffect } from "./VariantLightGrid";

const STORAGE_KEY = "k3flow-kontakt-wariant";
const SUB1_KEY = "k3flow-kontakt-sub";
const SUB2_KEY = "k3flow-kontakt-sub2";
const CHANGE_EVENT = "k3flow-kontakt-change";

type ViewKey = "1a" | "1b" | "1c" | "2a" | "2b" | "2c" | "3" | "4";
const VIEW_ORDER: ViewKey[] = ["1a", "1b", "1c", "2a", "2b", "2c", "3", "4"];

const LIGHT_EFFECT_BY_SUB: Record<SubVariantId, LightGridEffect> = {
  a: "logo",
  b: "grid-pulse",
  c: "flow-canvas",
};

function isVariantId(v: string | null): v is KontaktVariantId {
  return v === "1" || v === "2" || v === "3" || v === "4";
}

function isSubId(v: string | null): v is SubVariantId {
  return v === "a" || v === "b" || v === "c";
}

/** Zwraca prymitywny klucz ("w:sub1:sub2"), żeby useSyncExternalStore miał stabilne porównanie ===. */
function readState(): string {
  try {
    const params = new URLSearchParams(window.location.search);
    const wParam = params.get("w");
    const subParam = params.get("sub");
    const w: KontaktVariantId = isVariantId(wParam)
      ? wParam
      : isVariantId(localStorage.getItem(STORAGE_KEY))
        ? (localStorage.getItem(STORAGE_KEY) as KontaktVariantId)
        : "4";
    const storedSub1 = localStorage.getItem(SUB1_KEY);
    const storedSub2 = localStorage.getItem(SUB2_KEY);
    const sub1: SubVariantId =
      w === "1" && isSubId(subParam) ? subParam : isSubId(storedSub1) ? storedSub1 : "a";
    const sub2: SubVariantId =
      w === "2" && isSubId(subParam) ? subParam : isSubId(storedSub2) ? storedSub2 : "a";
    return `${w}:${sub1}:${sub2}`;
  } catch {
    return "4:a:a";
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

const useKontaktState = () => {
  const raw = useSyncExternalStore(subscribeState, readState, () => "4:a:a");
  return raw.split(":") as [KontaktVariantId, SubVariantId, SubVariantId];
};

/**
 * Sekcja Kontakt (2026-12-21) w wariancie wybranym w podglądzie /kontakt (domyślnie 4 · Najlepsze) – ten sam
 * komponent idzie na „/” (pod FAQ). Przełącznik wariantów jest tylko w podglądzie.
 */
export function KontaktSection() {
  const [variant, sub1, sub2] = useKontaktState();
  const hasSub = variant === "1" || variant === "2";

  return (
    <div className="k4-stage" data-variant={variant} data-sub={hasSub ? (variant === "1" ? sub1 : sub2) : undefined}>
      <div className="k4-main">
        {variant === "1" && sub1 === "a" && <VariantDarkSplit />}
        {variant === "1" && sub1 === "b" && <VariantDarkGrid />}
        {variant === "1" && sub1 === "c" && <VariantDarkFast />}
        {variant === "2" && <VariantLightGrid effect={LIGHT_EFFECT_BY_SUB[sub2]} />}
        {variant === "3" && <VariantFastTrack />}
        {variant === "4" && (
          <VariantLightGrid effect="none" showTuner={false} refined />
        )}
      </div>
    </div>
  );
}

/**
 * Kontener strony /kontakt: sekcja (KontaktSection) + przełącznik 4 wariantów (1–4, w tym 4 · Najlepsze)
 * oraz podwersji dla Wersji 1 (1A–1C) i Wersji 2 (2A–2C).
 */
export function KontaktPageClient() {
  const [variant, sub1, sub2] = useKontaktState();

  const write = useCallback((nextW: KontaktVariantId, nextSub1: SubVariantId, nextSub2: SubVariantId) => {
    try {
      localStorage.setItem(STORAGE_KEY, nextW);
      localStorage.setItem(SUB1_KEY, nextSub1);
      localStorage.setItem(SUB2_KEY, nextSub2);
      const url = new URL(window.location.href);
      url.searchParams.set("w", nextW);
      if (nextW === "1") url.searchParams.set("sub", nextSub1);
      else if (nextW === "2") url.searchParams.set("sub", nextSub2);
      else url.searchParams.delete("sub");
      window.history.replaceState(null, "", url.toString());
    } catch {
      // ignore storage/history errors
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  const pickVariant = useCallback((id: KontaktVariantId) => write(id, sub1, sub2), [write, sub1, sub2]);

  const pickSub = useCallback(
    (nextSub: SubVariantId) => {
      if (variant === "1") write("1", nextSub, sub2);
      else write("2", sub1, nextSub);
    },
    [variant, write, sub1, sub2]
  );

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
      if (key === "1" || key === "2" || key === "3" || key === "4") {
        pickVariant(key);
        return;
      }
      if (key === "a" || key === "b" || key === "c") {
        pickSub(key);
        return;
      }
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        const currentView: ViewKey =
          variant === "1"
            ? (`1${sub1}` as ViewKey)
            : variant === "2"
              ? (`2${sub2}` as ViewKey)
              : variant;
        const idx = VIEW_ORDER.indexOf(currentView);
        const step = e.key === "ArrowRight" ? 1 : -1;
        const nextView = VIEW_ORDER[(idx + step + VIEW_ORDER.length) % VIEW_ORDER.length];
        if (nextView.startsWith("1")) write("1", nextView[1] as SubVariantId, sub2);
        else if (nextView.startsWith("2")) write("2", sub1, nextView[1] as SubVariantId);
        else write(nextView as KontaktVariantId, sub1, sub2);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pickVariant, pickSub, variant, sub1, sub2, write]);

  const hasSub = variant === "1" || variant === "2";
  const subList = variant === "1" ? DARK_SUB_VARIANTS : LIGHT_SUB_VARIANTS;
  const activeSub = variant === "1" ? sub1 : sub2;

  const currentMain = KONTAKT_VARIANTS.find((v) => v.id === variant) ?? KONTAKT_VARIANTS[0];
  const currentSub = subList.find((s) => s.id === activeSub) ?? subList[0];
  const activeNote = hasSub ? currentSub.note : currentMain.note;

  return (
    <>
      <main className="k4-previewMain">
        <KontaktSection />
      </main>

      <aside className="k4-switcherWrap" aria-label="Przełącznik wariantów sekcji kontakt">
        <div className={`k4-switcher ${hasSub ? "k4-switcherWithSub" : ""}`}>
          <div className="k4-switchTop">
            <Link href="/" className="k4-switchBack">
              ← Hero
            </Link>
            <Link href="/o-nas" className="k4-switchBack">
              O nas
            </Link>
            <Link href="/faq" className="k4-switchBack">
              FAQ →
            </Link>

            <div className="k4-switchGroup" role="group" aria-label="Wybierz główny wariant sekcji kontakt">
              {KONTAKT_VARIANTS.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  aria-pressed={v.id === variant}
                  onClick={() => pickVariant(v.id)}
                  title={`${v.name} (klawisz ${v.id})`}
                  className={`k4-switchBtn ${v.id === variant ? "is-active" : ""} ${v.id === "4" ? "k4-switchBtnBest" : ""}`}
                >
                  {v.short}
                </button>
              ))}
            </div>

            {!hasSub && <p className="k4-switchNote">{activeNote}</p>}
          </div>

          {hasSub && (
            <div className="k4-switchSubRow">
              <span className="k4-switchSubLabel">Wersja {variant}:</span>
              <div
                className="k4-switchGroup"
                role="group"
                aria-label={`Wybierz podwersję wariantu ${variant}`}
              >
                {subList.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={s.id === activeSub}
                    onClick={() => pickSub(s.id)}
                    title={`${s.name} (klawisz ${s.id.toUpperCase()})`}
                    className={`k4-switchSubBtn ${s.id === activeSub ? "is-active" : ""}`}
                  >
                    {s.short}
                  </button>
                ))}
              </div>
              <p className="k4-switchNote">{activeNote}</p>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
