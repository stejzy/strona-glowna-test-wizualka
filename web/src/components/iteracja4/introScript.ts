// Panel porównawczy dotychczasowych wersji pozostaje dostępny pod ?intro=1…5.
export const INTRO_STORAGE_KEY = "i4-intro";
export const INTRO_PRE_PAINT_SCRIPT = `(function(){
  var r=document.currentScript.parentElement,v=new URLSearchParams(location.search).get("intro");
  if(!/^[1-5]$/.test(v||""))return;
  r.dataset.i4Preview="true";
  r.dataset.i4Variant=v;
  if(!matchMedia("(prefers-reduced-motion: reduce)").matches)r.dataset.i4Intro="wait";
})()`;
