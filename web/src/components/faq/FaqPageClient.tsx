"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { ArrowNavBar } from "@/components/iteracja4/ArrowNav";
import { MONO_VAR } from "@/components/iteracja4/fonts";
import {
  FAQ_BACKGROUNDS,
  FAQ_INDEX_SUBS,
  FAQ_LAYOUTS,
  type FaqBgId,
  type FaqIndexSubId,
  type FaqLayoutId,
} from "./data";
import { FaqBackgroundLayer, FaqLogoTuner, useFaqLogoConfig } from "./FaqBackgrounds";
import {
  LayoutDarkSplit,
  LayoutEditorialTwoCol,
  LayoutGridFilter,
  LayoutKreskod,
} from "./FaqLayouts";
import { LayoutIndexVariants } from "./LayoutIndexVariants";

const LAYOUT_KEY = "k3flow-faq-layout";
const SUB3_KEY = "k3flow-faq-sub3";
const BG_KEY = "k3flow-faq-bg";
const CHANGE_EVENT = "k3flow-faq-change";

function isLayoutId(v: string | null): v is FaqLayoutId {
  return v === "1" || v === "2" || v === "3" || v === "4" || v === "5";
}

function isSub3Id(v: string | null): v is FaqIndexSubId {
  return v === "a" || v === "b" || v === "c" || v === "d" || v === "e";
}

function isBgId(v: string | null): v is FaqBgId {
  return v === "a" || v === "b" || v === "c" || v === "d" || v === "e";
}

function readFaqState(): string {
  try {
    const params = new URLSearchParams(window.location.search);
    const lParam = params.get("l");
    const subParam = params.get("sub");
    const bgParam = params.get("bg");
    const l: FaqLayoutId = isLayoutId(lParam)
      ? lParam
      : isLayoutId(localStorage.getItem(LAYOUT_KEY))
        ? (localStorage.getItem(LAYOUT_KEY) as FaqLayoutId)
        : "3";
    const sub3: FaqIndexSubId = isSub3Id(subParam)
      ? subParam
      : isSub3Id(localStorage.getItem(SUB3_KEY))
        ? (localStorage.getItem(SUB3_KEY) as FaqIndexSubId)
        : "a";
    const bg: FaqBgId = isBgId(bgParam)
      ? bgParam
      : isBgId(localStorage.getItem(BG_KEY))
        ? (localStorage.getItem(BG_KEY) as FaqBgId)
        : "a";
    return `${l}:${sub3}:${bg}`;
  } catch {
    return "3:a:a";
  }
}

function subscribeFaqState(onStoreChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onStoreChange);
  window.addEventListener("popstate", onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onStoreChange);
    window.removeEventListener("popstate", onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

const useFaqState = () => {
  const raw = useSyncExternalStore(subscribeFaqState, readFaqState, () => "3:a:a");
  return raw.split(":") as [FaqLayoutId, FaqIndexSubId, FaqBgId];
};

/**
 * Sekcja FAQ (2026-12-20) w układzie, wersji i tle wybranych w podglądzie /faq (domyślnie 3 · Indeks, 3A · Otwarty
 * split, A · Czyste) – ten sam komponent idzie na „/”. `children` – narzędzia tylko z podglądu (strojenie logo w tle B).
 */
export function FaqSection({ children }: { children?: ReactNode }) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const logo = useFaqLogoConfig();
  const [layout, sub3, bg] = useFaqState();
  const isDark = layout === "5";

  return (
    <div
      ref={stageRef}
      id="faq"
      className={`fq-stage ${MONO_VAR} ${isDark ? "is-dark" : ""}`}
      data-layout={layout}
      data-sub={layout === "3" ? sub3 : undefined}
      data-bg={bg}
    >
      <FaqBackgroundLayer bg={bg} hostRef={stageRef} logoCfg={logo.cfg} dark={isDark} />
      <div className="fq-main">
        {layout === "1" && <LayoutKreskod />}
        {layout === "2" && <LayoutGridFilter />}
        {layout === "3" && <LayoutIndexVariants sub={sub3} />}
        {layout === "4" && <LayoutEditorialTwoCol />}
        {layout === "5" && <LayoutDarkSplit />}
        {children}
      </div>
    </div>
  );
}

/**
 * Kontener /faq z niezależnymi przełącznikami:
 * - Układ treści (1–5, klawisze 1–5) + podwersje 3A–3D dla wariantu 3 · Indeks
 * - Tło i animacja (A–E, klawisze A–E)
 */
export function FaqPageClient() {
  const logo = useFaqLogoConfig();
  const [layout, sub3, bg] = useFaqState();
  const isDark = layout === "5";

  const write = useCallback((nextLayout: FaqLayoutId, nextSub3: FaqIndexSubId, nextBg: FaqBgId) => {
    try {
      localStorage.setItem(LAYOUT_KEY, nextLayout);
      localStorage.setItem(SUB3_KEY, nextSub3);
      localStorage.setItem(BG_KEY, nextBg);
      const url = new URL(window.location.href);
      url.searchParams.set("l", nextLayout);
      if (nextLayout === "3") url.searchParams.set("sub", nextSub3);
      else url.searchParams.delete("sub");
      url.searchParams.set("bg", nextBg);
      window.history.replaceState(null, "", url.toString());
    } catch {
      // ignore storage/history errors
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  const pickLayout = useCallback((id: FaqLayoutId) => write(id, sub3, bg), [write, sub3, bg]);
  const pickSub3 = useCallback((id: FaqIndexSubId) => write("3", id, bg), [write, bg]);
  const pickBg = useCallback((id: FaqBgId) => write(layout, sub3, id), [write, layout, sub3]);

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
      if (isLayoutId(key)) pickLayout(key);
      else if (isBgId(key)) pickBg(key);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pickLayout, pickBg]);

  const currentLayout = FAQ_LAYOUTS.find((x) => x.id === layout) ?? FAQ_LAYOUTS[0];
  const currentSub3 = FAQ_INDEX_SUBS.find((x) => x.id === sub3) ?? FAQ_INDEX_SUBS[0];
  const currentBg = FAQ_BACKGROUNDS.find((x) => x.id === bg) ?? FAQ_BACKGROUNDS[0];
  const activeDesc = layout === "3" ? currentSub3.note : currentLayout.note;
  const activeTitle = layout === "3" ? currentSub3.short : currentLayout.short;

  return (
    <main className="fq-previewMain">
      <FaqSection>
        {bg === "b" && <FaqLogoTuner cfg={logo.cfg} save={logo.save} patch={logo.patch} dark={isDark} />}
      </FaqSection>
      {/* Wygląd strzałek „poprzednie / następne” (wspólny z Opiniami) – pasek w prawym górnym rogu. */}
      <ArrowNavBar />

      <aside className="fq-switcherWrap" aria-label="Przełącznik układów i animacji tła FAQ">
        <div className="fq-switcher">
          <div className="fq-switchRow">
            <div className="fq-switchLinks">
              <Link href="/" className="fq-switchLink">
                ← Hero
              </Link>
              <Link href="/o-nas" className="fq-switchLink">
                O nas
              </Link>
              <Link href="/kontakt?w=4" className="fq-switchLink">
                Kontakt
              </Link>
            </div>

            <span className="fq-switchLabel">Układ:</span>
            <div className="fq-switchGroup" role="group" aria-label="Wybierz układ treści FAQ">
              {FAQ_LAYOUTS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={item.id === layout}
                  onClick={() => pickLayout(item.id)}
                  title={`${item.name} (klawisz ${item.id})`}
                  className={`fq-switchBtn ${item.id === layout ? "is-active" : ""}`}
                >
                  {item.short}
                </button>
              ))}
            </div>
          </div>

          {layout === "3" && (
            <div className="fq-switchRow fq-switchRowSub">
              <span className="fq-switchLabel">Wersja 3:</span>
              <div className="fq-switchGroup" role="group" aria-label="Wybierz podwersję układu 3">
                {FAQ_INDEX_SUBS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={item.id === sub3}
                    onClick={() => pickSub3(item.id)}
                    title={item.name}
                    className={`fq-switchSubBtn ${item.id === sub3 ? "is-active" : ""}`}
                  >
                    {item.short}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="fq-switchRow fq-switchRowBg">
            <span className="fq-switchLabel">Tło / ruch:</span>
            <div className="fq-switchGroup" role="group" aria-label="Wybierz animację lub tło FAQ">
              {FAQ_BACKGROUNDS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={item.id === bg}
                  onClick={() => pickBg(item.id)}
                  title={`${item.name} (klawisz ${item.id.toUpperCase()})`}
                  className={`fq-switchBgBtn ${item.id === bg ? "is-active" : ""}`}
                >
                  {item.short}
                </button>
              ))}
            </div>
            <p className="fq-switchNote">
              <strong>{activeTitle}</strong> + <strong>{currentBg.short}</strong> — {activeDesc}
            </p>
          </div>
        </div>
      </aside>
    </main>
  );
}
