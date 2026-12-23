"use client";

import { createContext, lazy, Suspense, useContext, useEffect, useState, type ReactNode } from "react";
import { CONTACT } from "../kontakt/data";

type Opening = { preview: boolean; token: string };
const Open = createContext<(input: Opening) => void>(() => {});
function Unavailable({ dismiss }: { dismiss: () => void }) {
  return <div role="alert" className="variants-hint bk-unavailable" data-show="">
    Nie udało się otworzyć formularza. <button onClick={() => location.reload()}>Odśwież stronę</button>
    {" "}lub zadzwoń pod <a href={CONTACT.phoneHref}>+48 {CONTACT.phoneDisplay}</a>.
    <button onClick={dismiss}>Zamknij</button>
  </div>;
}
const Booking = lazy(async () => {
  try { return await import("./Booking"); }
  catch { return { default: Unavailable }; }
});
const preload = () => { void import("./Booking").catch(() => undefined); };

export function Launcher({ children }: { children: ReactNode }) {
  const [dialog, open] = useState<Opening | null>(null);
  function dismiss() {
    if (location.pathname === "/rozmowa") location.replace("/");
    else open(null);
  }
  return (
    <Open.Provider value={open}>
      {children}
      {dialog && <Suspense fallback={<div role="status" className="variants-hint bk-opening" data-show="">Otwieramy formularz…</div>}>
        <Booking key={dialog.token} {...dialog} dismiss={dismiss} />
      </Suspense>}
    </Open.Provider>
  );
}

export function BookingLink({ children, ...props }: React.ComponentPropsWithoutRef<"a">) {
  const open = useContext(Open);
  return <a {...props} href="/rozmowa" aria-haspopup="dialog"
    onPointerEnter={preload} onFocus={preload}
    onClick={event => {
      if (event.ctrlKey || event.shiftKey || event.altKey || event.metaKey || event.button) return;
      event.preventDefault();
      open({ preview: false, token: "" });
    }}>{children}</a>;
}

export function StartPreview() {
  const open = useContext(Open);
  useEffect(() => {
    function show() {
      if (location.hash && !location.hash.startsWith("#rezerwacja=")) return;
      const token = new URLSearchParams(location.hash.slice(1)).get("rezerwacja") ?? "";
      const variant = new URLSearchParams(location.search).get("wariant");
      open({ preview: !token && (variant === "a" || variant === "b" || variant === "c"), token });
    }
    show();
    window.addEventListener("hashchange", show);
    return () => window.removeEventListener("hashchange", show);
  }, [open]);
  return null;
}
