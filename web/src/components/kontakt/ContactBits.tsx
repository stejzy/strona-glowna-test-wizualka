/** Minimalistyczne potwierdzenie po wysłaniu formularza (symulacja do testów UX). */
export function SentPanel({
  title,
  summary,
  onReset,
}: {
  title: string;
  summary: string;
  onReset: () => void;
}) {
  return (
    <div className="k4-sent" role="status" aria-live="polite">
      <div className="k4-sentIcon" aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <h2 className="k4-sentTitle">{title}</h2>
      <p className="k4-sentDesc">{summary}</p>
      <button type="button" onClick={onReset} className="k4-sentReset">
        Wyślij kolejną wiadomość
      </button>
    </div>
  );
}
