import { ribbonStartsEarly } from "./introShared";

/**
 * Ciężkie efekty (WebGL, canvas) startują dopiero, gdy hero zaczyna wejście (data-intro="play" na .i3-root)
 * i przeglądarka ma wolną chwilę – nie konkurują z ładowaniem ani z ekranem ładowania. Zwraca anulowanie.
 * early – wstęga w wariantach intro „Wstęga” i „Skan” jest częścią ekranu ładowania, więc rusza od razu.
 */
export function afterIntro(el: Element, start: () => void, early = false): () => void {
  const root = el.closest<HTMLElement>(".i3-root");
  let observer: MutationObserver | null = null;
  let idle = 0;
  let timer = 0;
  let scheduled = false;
  const schedule = () => {
    if (scheduled) return;
    scheduled = true;
    observer?.disconnect();
    // typeof zamiast `in`: `in` zawęża window do never w gałęzi else (TypeScript).
    if (typeof window.requestIdleCallback === "function") idle = window.requestIdleCallback(() => start(), { timeout: 600 });
    else timer = window.setTimeout(start, 200);
  };
  if (!root || root.dataset.intro === "play" || (early && ribbonStartsEarly(root))) {
    schedule();
  } else {
    observer = new MutationObserver(() => {
      if (root.dataset.intro === "play") schedule();
    });
    observer.observe(root, { attributes: true, attributeFilter: ["data-intro"] });
  }
  return () => {
    scheduled = true;
    observer?.disconnect();
    if (idle) window.cancelIdleCallback(idle);
    window.clearTimeout(timer);
  };
}
