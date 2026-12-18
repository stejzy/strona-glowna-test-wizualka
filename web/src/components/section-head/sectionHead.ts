// Wejście nagłówków sekcji – „Odsłonięcie” (wybrane 2026-12-17 z sześciu wariantów). Nagłówek sekcji oznaczamy
// atrybutem data-head (pierwsze dziecko – tytuł, drugie – opis). Skrypt przed malowaniem wpisuje <html data-head-anim>
// – dopiero wtedy nagłówki czekają ukryte na wejście (bez JS są od razu widoczne). Animację uruchamia
// SectionHeads.tsx, gdy nagłówek wjeżdża w ekran. Style: section-head.css.
export const HEAD_PRE_PAINT_SCRIPT = `document.documentElement.dataset.headAnim="";`;
