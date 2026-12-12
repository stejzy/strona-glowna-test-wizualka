"use client";

import Link from "next/link";
import { useState } from "react";
import { CopyButton } from "@/components/kontakt/ContactBits";
import { CONTACT } from "@/components/kontakt/data";
import { FAQ_CATEGORIES, FAQ_ITEMS, type FaqCategory } from "./data";

/** Minimalistyczny znak + / − obracający kreskę pionową przy otwarciu. */
function PlusMinus({ open }: { open: boolean }) {
  return (
    <span className={`fq-plus ${open ? "is-open" : ""}`} aria-hidden="true">
      <span className="fq-plusH" />
      <span className="fq-plusV" />
    </span>
  );
}

/* =========================================================
   1 · KLASYCZNY SPLIT (Kreskod × K3Flow)
   ========================================================= */

export function LayoutKreskod() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  return (
    <section aria-labelledby="fq-l1-title" className="fq-sec fq-l1">
      <div className="i4-container fq-l1Grid">
        <div className="fq-l1Left">
          <p className="fq-eyebrow">FAQ</p>
          <h1 id="fq-l1-title" className="fq-h1">
            Masz
            <br />
            pytania<span className="fq-acc">?</span>
          </h1>
          <p className="fq-lead">Najczęstsze rzeczy, o&nbsp;które pytają klienci przed rozpoczęciem projektu.</p>
          <div className="fq-fallback">
            <p className="fq-fallbackText">
              Nie ma tu Twojego pytania?{" "}
              <Link href="/kontakt" className="fq-inlineLink">
                Napisz
              </Link>{" "}
              albo wyślij maila na:
            </p>
            <div className="fq-fallbackRow">
              <a href={CONTACT.emailHref} className="fq-inlineLink">
                {CONTACT.email}
              </a>
              <CopyButton value={CONTACT.email} />
            </div>
          </div>
        </div>

        <div className="fq-l1Right" role="list">
          {FAQ_ITEMS.map((item) => {
            const open = openId === item.id;
            const panelId = `fq-l1-p-${item.id}`;
            return (
              <article key={item.id} role="listitem" className={`fq-row ${open ? "is-open" : ""}`}>
                <h2 className="fq-rowHeading">
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={() => setOpenId(open ? null : item.id)}
                    className="fq-rowTrigger"
                  >
                    <span className="fq-num">{item.num}</span>
                    <span className="fq-q">{item.question}</span>
                    <PlusMinus open={open} />
                  </button>
                </h2>
                <div id={panelId} className="fq-panel" aria-hidden={!open}>
                  <div className="fq-panelInner">
                    <p className="fq-a">{item.answer}</p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   2 · ARCHITEKTONICZNA SIATKA + FILTR (1:1 z wygranym /kontakt)
   ========================================================= */

export function LayoutGridFilter() {
  const [category, setCategory] = useState<FaqCategory>("wszystkie");
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  const items = category === "wszystkie" ? FAQ_ITEMS : FAQ_ITEMS.filter((i) => i.category === category);

  const pickCategory = (next: FaqCategory) => {
    setCategory(next);
    const first = next === "wszystkie" ? FAQ_ITEMS[0] : FAQ_ITEMS.find((i) => i.category === next);
    setOpenId(first?.id ?? null);
  };

  return (
    <section aria-labelledby="fq-l2-title" className="fq-sec fq-l2">
      <div className="i4-container fq-l2Frame">
        <div className="fq-l2Top">
          <h1 id="fq-l2-title" className="fq-l2Title">
            Masz pytania <span className="fq-acc">/ odpowiedzi.</span>
          </h1>
        </div>

        <div className="fq-l2Grid">
          <div className="fq-l2Left">
            <div>
              <p className="fq-l2Lead">
                Konkretne odpowiedzi przed pierwszą rozmową — bez żargonu i&nbsp;bez drobnego druku.
              </p>

              <div className="fq-catList" role="tablist" aria-label="Filtruj pytania według kategorii">
                {FAQ_CATEGORIES.map((cat) => {
                  const count =
                    cat.id === "wszystkie"
                      ? FAQ_ITEMS.length
                      : FAQ_ITEMS.filter((i) => i.category === cat.id).length;
                  const active = category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => pickCategory(cat.id)}
                      className={`fq-catBtn ${active ? "is-active" : ""}`}
                    >
                      <span>{cat.label}</span>
                      <span className="fq-catCount">{String(count).padStart(2, "0")}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="fq-l2Foot">
              <p className="fq-l2FootHead">
                <span className="fq-squares" aria-hidden="true" />
                Nadal masz wątpliwości?
              </p>
              <div className="fq-fallbackRow">
                <Link href="/kontakt" className="fq-inlineLink">
                  Przejdź do kontaktu →
                </Link>
              </div>
              <div className="fq-fallbackRow">
                <a href={CONTACT.emailHref} className="fq-l2Email">
                  {CONTACT.email}
                </a>
                <CopyButton value={CONTACT.email} />
              </div>
            </div>
          </div>

          <div className="fq-l2Right" role="list">
            {items.map((item) => {
              const open = openId === item.id;
              const panelId = `fq-l2-p-${item.id}`;
              return (
                <article key={item.id} role="listitem" className={`fq-row fq-rowFlush ${open ? "is-open" : ""}`}>
                  <h2 className="fq-rowHeading">
                    <button
                      type="button"
                      aria-expanded={open}
                      aria-controls={panelId}
                      onClick={() => setOpenId(open ? null : item.id)}
                      className="fq-rowTrigger fq-rowTriggerFlush"
                    >
                      <span className="fq-num">{item.num}</span>
                      <span className="fq-q">{item.question}</span>
                      <PlusMinus open={open} />
                    </button>
                  </h2>
                  <div id={panelId} className="fq-panel" aria-hidden={!open}>
                    <div className="fq-panelInner fq-panelInnerFlush">
                      <p className="fq-a">{item.answer}</p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   4 · DWUKOLUMNOWA GAZETA (Editorial 2-col, multi-open)
   ========================================================= */

export function LayoutEditorialTwoCol() {
  const [openIds, setOpenIds] = useState<string[]>([FAQ_ITEMS[0].id, FAQ_ITEMS[1].id]);

  const allOpen = openIds.length === FAQ_ITEMS.length;

  const toggle = (id: string) => {
    setOpenIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleAll = () => {
    setOpenIds(allOpen ? [] : FAQ_ITEMS.map((i) => i.id));
  };

  return (
    <section aria-labelledby="fq-l4-title" className="fq-sec fq-l4">
      <div className="i4-container">
        <div className="fq-l4Top">
          <div>
            <p className="fq-eyebrow">FAQ · {String(FAQ_ITEMS.length).padStart(2, "0")} PYTAŃ</p>
            <h1 id="fq-l4-title" className="fq-h1 fq-l4Title">
              Najczęstsze pytania<span className="fq-acc">.</span>
            </h1>
          </div>
          <div className="fq-l4Actions">
            <button type="button" onClick={toggleAll} className="fq-l4ToggleAll">
              {allOpen ? "Zwiń wszystkie" : "Rozwiń wszystkie"}
            </button>
            <Link href="/kontakt" className="fq-inlineLink">
              Masz inne pytanie? Napisz →
            </Link>
          </div>
        </div>

        <div className="fq-l4Grid" role="list">
          {FAQ_ITEMS.map((item) => {
            const open = openIds.includes(item.id);
            const panelId = `fq-l4-p-${item.id}`;
            return (
              <article key={item.id} role="listitem" className={`fq-l4Cell ${open ? "is-open" : ""}`}>
                <h2 className="fq-rowHeading">
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={() => toggle(item.id)}
                    className="fq-l4Trigger"
                  >
                    <span className="fq-l4Meta">
                      <span className="fq-num">{item.num}</span>
                      <span className="fq-l4Cat">{item.categoryLabel}</span>
                    </span>
                    <span className="fq-l4QRow">
                      <span className="fq-l4Q">{item.question}</span>
                      <PlusMinus open={open} />
                    </span>
                  </button>
                </h2>
                <div id={panelId} className="fq-panel" aria-hidden={!open}>
                  <div className="fq-panelInner fq-l4PanelInner">
                    <p className="fq-a">{item.answer}</p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="fq-l4Strip">
          <span>Wolisz zapytać bezpośrednio?</span>
          <a href={CONTACT.phoneHref} className="fq-inlineLink">
            {CONTACT.phoneDisplay}
          </a>
          <span className="fq-l4Sep" aria-hidden="true">
            ·
          </span>
          <div className="fq-fallbackRow">
            <a href={CONTACT.emailHref} className="fq-inlineLink">
              {CONTACT.email}
            </a>
            <CopyButton value={CONTACT.email} />
          </div>
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   5 · CIEMNY KONTRASTOWY BLOK (Ink #0b0f19)
   ========================================================= */

export function LayoutDarkSplit() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  return (
    <section aria-labelledby="fq-l5-title" className="fq-sec fq-l5">
      <div className="i4-container fq-l1Grid">
        <div className="fq-l1Left">
          <p className="fq-eyebrow fq-eyebrowDark">FAQ</p>
          <h1 id="fq-l5-title" className="fq-h1 fq-h1Dark">
            Masz
            <br />
            pytania<span className="fq-acc">?</span>
          </h1>
          <p className="fq-lead fq-leadDark">
            Najczęstsze rzeczy, o&nbsp;które pytają klienci przed rozpoczęciem projektu.
          </p>
          <div className="fq-fallback">
            <p className="fq-fallbackText fq-fallbackTextDark">
              Nie ma tu Twojego pytania?{" "}
              <Link href="/kontakt" className="fq-inlineLink fq-inlineLinkDark">
                Napisz
              </Link>{" "}
              albo wyślij maila na:
            </p>
            <div className="fq-fallbackRow">
              <a href={CONTACT.emailHref} className="fq-inlineLink fq-inlineLinkDark">
                {CONTACT.email}
              </a>
              <CopyButton value={CONTACT.email} dark />
            </div>
          </div>
        </div>

        <div className="fq-l1Right" role="list">
          {FAQ_ITEMS.map((item) => {
            const open = openId === item.id;
            const panelId = `fq-l5-p-${item.id}`;
            return (
              <article key={item.id} role="listitem" className={`fq-row fq-rowDark ${open ? "is-open" : ""}`}>
                <h2 className="fq-rowHeading">
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={() => setOpenId(open ? null : item.id)}
                    className="fq-rowTrigger fq-rowTriggerDark"
                  >
                    <span className="fq-num fq-numDark">{item.num}</span>
                    <span className="fq-q fq-qDark">{item.question}</span>
                    <PlusMinus open={open} />
                  </button>
                </h2>
                <div id={panelId} className="fq-panel" aria-hidden={!open}>
                  <div className="fq-panelInner">
                    <p className="fq-a fq-aDark">{item.answer}</p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
