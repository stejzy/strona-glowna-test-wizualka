/**
 * Tytuł w układzie do lewej (K3Flow 7–9): „Twoja / wizytówka / w sieci” – trzy linie, środkowa najszersza.
 * Krój ten sam co w klasycznym tytule (Archivo 62%), więc szerokość linii zależy tylko od słów.
 * `em` = szerokość najdłuższej linii w em (zmierzona w przeglądarce, z małym zapasem) – z niej liczy się
 * wielkość tytułu na telefonie, żeby najdłuższa linia mieściła się w ekranie.
 * `leading` = interlinia. Kreska nad Ó wymaga więcej miejsca niż domyślne 0,84 – inaczej dotyka „A” linii wyżej
 * (0,98 nie wystarczało na wąskim ekranie). Większa interlinia = wyższy blok = trochę mniejszy tytuł.
 * Po zmianie słów: zmierz najdłuższą linię (szerokość w px / wielkość fontu w px) i podmień `em`.
 */
export const TITLE_LEFT_TEXT: { lines: [string, string, string]; em: number; leading: number } = {
  lines: ["Twoja", "wizytówka", "w sieci"],
  em: 4.68, // zmierzone: 4,616
  leading: 1.06,
};
