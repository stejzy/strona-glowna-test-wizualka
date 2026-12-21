"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { MONO_VAR } from "@/components/iteracja4/fonts";
import {
  ONAS_FLOW_SUBS,
  ONAS_NADOL_SUBS,
  ONAS_V6_SUBS,
  ONAS_V7_SUBS,
  ONAS_V9_SUBS,
  ONAS_VARIANTS,
  type OnasFlowSubId,
  type OnasGlow,
  type OnasGridHoverSubId,
  type OnasNadolSubId,
  type OnasRadius,
  type OnasRoadmapBorderSubId,
  type OnasTeamAnimSubId,
  type OnasTone,
  type OnasVariantId,
} from "./data";
import {
  VariantBakkenGrid,
  VariantFlipTiles,
  VariantGoodFella,
  VariantNadol,
  VariantObysIndex,
} from "./OnasVariants";
import { VariantAugustRoadmap } from "./VariantAugustRoadmap";
import { VariantSonoraTeam } from "./VariantSonoraTeam";
import { VariantStrips } from "./VariantStrips";
import { VariantTeamGrid } from "./VariantTeamGrid";

const STORAGE_KEY = "k3flow-onas-wariant";
const SUB2_STORAGE_KEY = "k3flow-onas-sub2";
const SUB5_STORAGE_KEY = "k3flow-onas-sub5";
const SUB6_STORAGE_KEY = "k3flow-onas-sub6";
const SUB7_STORAGE_KEY = "k3flow-onas-sub7";
const SUB9_STORAGE_KEY = "k3flow-onas-sub9";
const TONE_STORAGE_KEY = "k3flow-onas-tone";
const RADIUS_STORAGE_KEY = "k3flow-onas-radius";
const GLOW_STORAGE_KEY = "k3flow-onas-glow";
const CHANGE_EVENT = "k3flow-onas-change";

/** Domyślnie (2026-12-21): wariant 9 · Siatka z gradientem 9F (ziarno + mała, obniżona poświata). */
const DEFAULT_VARIANT: OnasVariantId = "9";
const DEFAULT_SUB9: OnasGridHoverSubId = "f";
const DEFAULT_RAW = `${DEFAULT_VARIANT}:a:a:a:a:dark:rounded:bright:${DEFAULT_SUB9}`;

function isVariantId(v: string | null): v is OnasVariantId {
  return v === "1" || v === "2" || v === "3" || v === "4" || v === "5" || v === "6" || v === "7" || v === "8" || v === "9";
}

function isSubId(v: string | null): v is "a" | "b" | "c" | "d" {
  return v === "a" || v === "b" || v === "c" || v === "d";
}

function isSub6Id(v: string | null): v is OnasRoadmapBorderSubId {
  return v === "a" || v === "b";
}

function isSub9Id(v: string | null): v is OnasGridHoverSubId {
  return v === "a" || v === "b" || v === "c" || v === "d" || v === "e" || v === "f" || v === "g" || v === "h";
}

function isSub7Id(v: string | null): v is OnasTeamAnimSubId {
  return v === "a" || v === "b" || v === "c";
}

function isTone(v: string | null): v is OnasTone {
  return v === "dark" || v === "light";
}

function isRadius(v: string | null): v is OnasRadius {
  return v === "rounded" || v === "sharp";
}

function isGlow(v: string | null): v is OnasGlow {
  return v === "base" || v === "bright";
}

function readState(): string {
  try {
    const params = new URLSearchParams(window.location.search);
    const vParam = params.get("v");
    const subParam = params.get("sub");
    const toneParam = params.get("tone");
    const radiusParam = params.get("radius");
    const glowParam = params.get("glow");
    const savedV = localStorage.getItem(STORAGE_KEY);
    const v: OnasVariantId = isVariantId(vParam) ? vParam : isVariantId(savedV) ? savedV : DEFAULT_VARIANT;

    const savedSub2 = localStorage.getItem(SUB2_STORAGE_KEY);
    const sub2: OnasNadolSubId = v === "2" && isSubId(subParam) ? subParam : isSubId(savedSub2) ? savedSub2 : "a";

    const savedSub5 = localStorage.getItem(SUB5_STORAGE_KEY);
    const sub5: OnasFlowSubId = v === "5" && isSubId(subParam) ? subParam : isSubId(savedSub5) ? savedSub5 : "a";

    const savedSub6 = localStorage.getItem(SUB6_STORAGE_KEY);
    const sub6: OnasRoadmapBorderSubId =
      v === "6" && isSub6Id(subParam) ? subParam : isSub6Id(savedSub6) ? savedSub6 : "a";

    const savedSub7 = localStorage.getItem(SUB7_STORAGE_KEY);
    const sub7: OnasTeamAnimSubId =
      v === "7" && isSub7Id(subParam) ? subParam : isSub7Id(savedSub7) ? savedSub7 : "a";

    const savedTone = localStorage.getItem(TONE_STORAGE_KEY);
    const hasTone = v === "6" || v === "7";
    const tone: OnasTone = hasTone && isTone(toneParam) ? toneParam : isTone(savedTone) ? savedTone : "dark";

    const savedRadius = localStorage.getItem(RADIUS_STORAGE_KEY);
    const radius: OnasRadius =
      v === "7" && isRadius(radiusParam) ? radiusParam : isRadius(savedRadius) ? savedRadius : "rounded";

    const savedGlow = localStorage.getItem(GLOW_STORAGE_KEY);
    const glow: OnasGlow =
      v === "7" && isGlow(glowParam) ? glowParam : isGlow(savedGlow) ? savedGlow : "bright";

    const savedSub9 = localStorage.getItem(SUB9_STORAGE_KEY);
    const sub9: OnasGridHoverSubId =
      v === "9" && isSub9Id(subParam) ? subParam : isSub9Id(savedSub9) ? savedSub9 : DEFAULT_SUB9;

    return `${v}:${sub2}:${sub5}:${sub6}:${sub7}:${tone}:${radius}:${glow}:${sub9}`;
  } catch {
    return DEFAULT_RAW;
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

type OnasState = [
  OnasVariantId,
  OnasNadolSubId,
  OnasFlowSubId,
  OnasRoadmapBorderSubId,
  OnasTeamAnimSubId,
  OnasTone,
  OnasRadius,
  OnasGlow,
  OnasGridHoverSubId,
];

/** Wybór z /o-nas (adres ?v=… / localStorage) – czytany i przez podgląd, i przez sekcję na stronie głównej. */
function useOnasState(): OnasState {
  const raw = useSyncExternalStore(subscribeState, readState, () => DEFAULT_RAW);
  return raw.split(":") as OnasState;
}

/**
 * Sekcja O nas – ta sama na stronie głównej (/) i w podglądzie /o-nas. Pokazuje wariant wybrany na /o-nas
 * (domyślnie 9 · Siatka z gradientem 9F). `replayKey` – tylko przycisk „Powtórz” animacji wariantu 5 w podglądzie.
 */
export function OnasSection({ replayKey = 0 }: { replayKey?: number }) {
  const [variant, sub2, sub5, sub6, sub7, tone, radius, glow, sub9] = useOnasState();
  const hasTone = variant === "6" || variant === "7";
  const activeSub =
    variant === "2" ? sub2 : variant === "5" ? sub5 : variant === "6" ? sub6 : variant === "7" ? sub7 : undefined;
  return (
    <section
      id="o-nas"
      className={`on-stage on-section ${MONO_VAR}`}
      data-variant={variant}
      data-sub={activeSub}
      data-tone={hasTone ? tone : "light"}
      aria-label="O nas"
    >
      {variant === "1" && <VariantGoodFella />}
      {variant === "2" && <VariantNadol sub={sub2} />}
      {variant === "3" && <VariantObysIndex />}
      {variant === "4" && <VariantBakkenGrid />}
      {variant === "5" && <VariantFlipTiles sub={sub5} replayKey={replayKey} />}
      {variant === "6" && <VariantAugustRoadmap borderSub={sub6} />}
      {variant === "7" && <VariantSonoraTeam animSub={sub7} radius={radius} glow={glow} />}
      {variant === "8" && <VariantStrips />}
      {variant === "9" && <VariantTeamGrid hover={sub9} />}
    </section>
  );
}

/**
 * Kontener strony /o-nas z przełącznikiem 9 wariantów (1–9, strzałki ← →),
 * podwariantami 2A–2D, Flow 5A–5D, 6A–6B, 7A–7C (klawisze A–D), przełącznikiem tła
 * Ciemne/Jasne (T) dla wariantów 6–7, rogów zdjęć (R) i gradientu (G) dla wariantu 7, gradientu tła po najechaniu 9A–9H
 * (klawisze A–H) dla wariantu 9 oraz przyciskiem powtórki animacji.
 */
export function OnasPageClient() {
  const [variant, sub2, sub5, sub6, sub7, tone, radius, glow, sub9] = useOnasState();
  const [replayKey, setReplayKey] = useState(0);

  const write = useCallback(
    (
      nextV: OnasVariantId,
      nextSub2: OnasNadolSubId,
      nextSub5: OnasFlowSubId,
      nextSub6: OnasRoadmapBorderSubId,
      nextSub7: OnasTeamAnimSubId,
      nextTone: OnasTone,
      nextRadius: OnasRadius,
      nextGlow: OnasGlow
    ) => {
      try {
        localStorage.setItem(STORAGE_KEY, nextV);
        localStorage.setItem(SUB2_STORAGE_KEY, nextSub2);
        localStorage.setItem(SUB5_STORAGE_KEY, nextSub5);
        localStorage.setItem(SUB6_STORAGE_KEY, nextSub6);
        localStorage.setItem(SUB7_STORAGE_KEY, nextSub7);
        localStorage.setItem(TONE_STORAGE_KEY, nextTone);
        localStorage.setItem(RADIUS_STORAGE_KEY, nextRadius);
        localStorage.setItem(GLOW_STORAGE_KEY, nextGlow);
        const url = new URL(window.location.href);
        url.searchParams.set("v", nextV);
        if (nextV === "2") url.searchParams.set("sub", nextSub2);
        else if (nextV === "5") url.searchParams.set("sub", nextSub5);
        else if (nextV === "6") url.searchParams.set("sub", nextSub6);
        else if (nextV === "7") url.searchParams.set("sub", nextSub7);
        else if (nextV === "9") {
          const savedSub9 = localStorage.getItem(SUB9_STORAGE_KEY);
          url.searchParams.set("sub", isSub9Id(savedSub9) ? savedSub9 : DEFAULT_SUB9);
        } else url.searchParams.delete("sub");

        if (nextV === "6" || nextV === "7") url.searchParams.set("tone", nextTone);
        else url.searchParams.delete("tone");

        if (nextV === "7") {
          url.searchParams.set("radius", nextRadius);
          url.searchParams.set("glow", nextGlow);
        } else {
          url.searchParams.delete("radius");
          url.searchParams.delete("glow");
        }

        window.history.replaceState(null, "", url.toString());
      } catch {
        // ignore storage/history errors
      }
      window.dispatchEvent(new Event(CHANGE_EVENT));
    },
    []
  );

  const pickVariant = useCallback(
    (id: OnasVariantId) => write(id, sub2, sub5, sub6, sub7, tone, radius, glow),
    [write, sub2, sub5, sub6, sub7, tone, radius, glow]
  );
  const pickSub2 = useCallback(
    (id: OnasNadolSubId) => write("2", id, sub5, sub6, sub7, tone, radius, glow),
    [write, sub5, sub6, sub7, tone, radius, glow]
  );
  const pickSub5 = useCallback(
    (id: OnasFlowSubId) => write("5", sub2, id, sub6, sub7, tone, radius, glow),
    [write, sub2, sub6, sub7, tone, radius, glow]
  );
  const pickSub6 = useCallback(
    (id: OnasRoadmapBorderSubId) => write("6", sub2, sub5, id, sub7, tone, radius, glow),
    [write, sub2, sub5, sub7, tone, radius, glow]
  );
  const pickSub7 = useCallback(
    (id: OnasTeamAnimSubId) => write("7", sub2, sub5, sub6, id, tone, radius, glow),
    [write, sub2, sub5, sub6, tone, radius, glow]
  );
  // Gradient tła po najechaniu w wariancie 9 – zapisujemy go osobno, a write() bierze go z localStorage do adresu (?sub=).
  const pickSub9 = useCallback(
    (id: OnasGridHoverSubId) => {
      try {
        localStorage.setItem(SUB9_STORAGE_KEY, id);
      } catch {
        // ignore storage errors
      }
      write("9", sub2, sub5, sub6, sub7, tone, radius, glow);
    },
    [write, sub2, sub5, sub6, sub7, tone, radius, glow]
  );
  const pickTone = useCallback(
    (nextTone: OnasTone) => write(variant, sub2, sub5, sub6, sub7, nextTone, radius, glow),
    [write, variant, sub2, sub5, sub6, sub7, radius, glow]
  );
  const pickRadius = useCallback(
    (nextRadius: OnasRadius) => write("7", sub2, sub5, sub6, sub7, tone, nextRadius, glow),
    [write, sub2, sub5, sub6, sub7, tone, glow]
  );
  const pickGlow = useCallback(
    (nextGlow: OnasGlow) => write("7", sub2, sub5, sub6, sub7, tone, radius, nextGlow),
    [write, sub2, sub5, sub6, sub7, tone, radius]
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
      if (isVariantId(key)) {
        pickVariant(key);
        return;
      }
      if (key === "t" && (variant === "6" || variant === "7")) {
        pickTone(tone === "dark" ? "light" : "dark");
        return;
      }
      if (key === "r" && variant === "7") {
        pickRadius(radius === "rounded" ? "sharp" : "rounded");
        return;
      }
      if (key === "g" && variant === "7") {
        pickGlow(glow === "bright" ? "base" : "bright");
        return;
      }
      if (variant === "9" && isSub9Id(key)) {
        pickSub9(key);
        return;
      }
      if (isSubId(key)) {
        if (variant === "2") pickSub2(key);
        else if (variant === "5") pickSub5(key);
        else if (variant === "6" && isSub6Id(key)) pickSub6(key);
        else if (variant === "7" && isSub7Id(key)) pickSub7(key);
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
  }, [pickVariant, pickSub2, pickSub5, pickSub6, pickSub7, pickSub9, pickTone, pickRadius, pickGlow, variant, tone, radius, glow]);

  const current = ONAS_VARIANTS.find((v) => v.id === variant) ?? ONAS_VARIANTS[0];
  const currentSub2 = ONAS_NADOL_SUBS.find((s) => s.id === sub2) ?? ONAS_NADOL_SUBS[0];
  const currentSub5 = ONAS_FLOW_SUBS.find((s) => s.id === sub5) ?? ONAS_FLOW_SUBS[0];
  const currentSub6 = ONAS_V6_SUBS.find((s) => s.id === sub6) ?? ONAS_V6_SUBS[0];
  const currentSub7 = ONAS_V7_SUBS.find((s) => s.id === sub7) ?? ONAS_V7_SUBS[0];
  const currentSub9 = ONAS_V9_SUBS.find((s) => s.id === sub9) ?? ONAS_V9_SUBS[0];
  const hasTone = variant === "6" || variant === "7";
  const hasSub = variant === "2" || variant === "5" || variant === "9" || hasTone;
  const activeSub =
    variant === "2" ? sub2 : variant === "5" ? sub5 : variant === "6" ? sub6 : variant === "7" ? sub7 : undefined;
  const activeNote =
    variant === "2"
      ? currentSub2.note
      : variant === "5"
        ? currentSub5.note
        : variant === "6"
          ? currentSub6.note
          : variant === "7"
            ? currentSub7.note
            : variant === "9"
              ? currentSub9.note
              : current.note;

  return (
    <div
      className="on-stage"
      data-variant={variant}
      data-sub={activeSub}
      data-tone={hasTone ? tone : "light"}
    >
      <main className="on-main">
        <OnasSection replayKey={replayKey} />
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

              <p className="on-switchNote">{activeNote}</p>
            </div>
          )}

          {variant === "9" && (
            <div className="on-switchSubRow">
              <span className="on-switchSubLabel">Gradient:</span>
              <div className="on-switchGroup" role="group" aria-label="Wybierz gradient tła po najechaniu na osobę">
                {ONAS_V9_SUBS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={s.id === sub9}
                    onClick={() => pickSub9(s.id)}
                    title={`${s.name} (klawisz ${s.id.toUpperCase()})`}
                    className={`on-switchSubBtn ${s.id === sub9 ? "is-active" : ""}`}
                  >
                    {s.short}
                  </button>
                ))}
              </div>

              <p className="on-switchNote">{activeNote}</p>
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

          {hasTone && (
            <div className="on-switchSubRow">
              <span className="on-switchSubLabel">{variant === "6" ? "Obrys:" : "Animacja:"}</span>
              <div
                className="on-switchGroup"
                role="group"
                aria-label={variant === "6" ? "Wybierz obrys zdjęć dla wariantu 6" : "Wybierz animację tekstu dla wariantu 7"}
              >
                {(variant === "6" ? ONAS_V6_SUBS : ONAS_V7_SUBS).map((s) => {
                  const isActive = variant === "6" ? s.id === sub6 : s.id === sub7;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() =>
                        variant === "6"
                          ? pickSub6(s.id as OnasRoadmapBorderSubId)
                          : pickSub7(s.id as OnasTeamAnimSubId)
                      }
                      title={`${s.name} (klawisz ${s.id.toUpperCase()})`}
                      className={`on-switchSubBtn ${isActive ? "is-active" : ""}`}
                    >
                      {s.short}
                    </button>
                  );
                })}
              </div>

              <span className="on-switchDivider" aria-hidden="true" />

              {variant === "7" && (
                <>
                  <span className="on-switchSubLabel">Rogi:</span>
                  <div className="on-switchGroup" role="group" aria-label="Wybierz zaokrąglenie zdjęć">
                    <button
                      type="button"
                      aria-pressed={radius === "rounded"}
                      onClick={() => pickRadius("rounded")}
                      title="Zaokrąglone zdjęcia (klawisz R)"
                      className={`on-switchSubBtn ${radius === "rounded" ? "is-active" : ""}`}
                    >
                      Zaokrąglone
                    </button>
                    <button
                      type="button"
                      aria-pressed={radius === "sharp"}
                      onClick={() => pickRadius("sharp")}
                      title="Ostre narożniki (klawisz R)"
                      className={`on-switchSubBtn ${radius === "sharp" ? "is-active" : ""}`}
                    >
                      Ostre
                    </button>
                  </div>

                  <span className="on-switchDivider" aria-hidden="true" />

                  <span className="on-switchSubLabel">Gradient:</span>
                  <div className="on-switchGroup" role="group" aria-label="Wybierz jasność środka gradientu">
                    <button
                      type="button"
                      aria-pressed={glow === "base"}
                      onClick={() => pickGlow("base")}
                      title="Bazowy gradient radialny (klawisz G)"
                      className={`on-switchSubBtn ${glow === "base" ? "is-active" : ""}`}
                    >
                      Bazowy
                    </button>
                    <button
                      type="button"
                      aria-pressed={glow === "bright"}
                      onClick={() => pickGlow("bright")}
                      title="Jaśniejszy środek gradientu (klawisz G)"
                      className={`on-switchSubBtn ${glow === "bright" ? "is-active" : ""}`}
                    >
                      Jaśniejszy
                    </button>
                  </div>

                  <span className="on-switchDivider" aria-hidden="true" />
                </>
              )}

              <span className="on-switchSubLabel">Tło:</span>
              <div className="on-switchGroup" role="group" aria-label="Wybierz motyw tła">
                <button
                  type="button"
                  aria-pressed={tone === "dark"}
                  onClick={() => pickTone("dark")}
                  title="Ciemne tło (klawisz T)"
                  className={`on-switchSubBtn ${tone === "dark" ? "is-active" : ""}`}
                >
                  Ciemne
                </button>
                <button
                  type="button"
                  aria-pressed={tone === "light"}
                  onClick={() => pickTone("light")}
                  title="Jasne tło (klawisz T)"
                  className={`on-switchSubBtn ${tone === "light" ? "is-active" : ""}`}
                >
                  Jasne
                </button>
              </div>

              <p className="on-switchNote">{activeNote}</p>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
