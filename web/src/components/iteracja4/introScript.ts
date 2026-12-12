/**
 * Skrypt przed pierwszym malowaniem (wstawiany jako pierwsze dziecko .i4-root): wybiera wariant ładowania
 * z ?intro=1…5, potem z localStorage („i4-intro”), domyślnie 1, i zapisuje go w data-i4-variant – dzięki temu od
 * pierwszej klatki widać właściwy ekran (warstwy wszystkich wariantów są w HTML, CSS pokazuje tylko wybraną).
 * Przy „ogranicz ruch” od razu data-i4-intro="done": bez ekranu ładowania i bez wejścia.
 */
export const INTRO_STORAGE_KEY = "i4-intro";

export const INTRO_PRE_PAINT_SCRIPT = `(function(){var r=document.currentScript&&document.currentScript.parentElement;if(!r)return;var ok=/^[1-5]$/,v=new URLSearchParams(location.search).get("intro");if(!ok.test(v||"")){try{v=localStorage.getItem("${INTRO_STORAGE_KEY}")}catch(e){}}if(!ok.test(v||""))v="1";r.setAttribute("data-i4-variant",v);if(matchMedia("(prefers-reduced-motion: reduce)").matches)r.setAttribute("data-i4-intro","done")})()`;
