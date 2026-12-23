const zone = "Europe/Warsaw";
const key = new Intl.DateTimeFormat("sv-SE", { timeZone: zone });
const hour = new Intl.DateTimeFormat("pl-PL", { timeZone: zone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const label = new Intl.DateTimeFormat("pl-PL", { timeZone: zone, weekday: "long", day: "numeric", month: "long" });
export const dateKey = (iso: string) => key.format(new Date(iso));
export const time = (iso: string) => hour.format(new Date(iso));
export const dateLabel = (iso: string) => label.format(new Date(iso));

type Click = { onClick: () => void };
function RoundButton({ onClick, back }: Click & { back?: boolean }) {
  return <button type="button" className="bk-round" onClick={onClick} aria-label={back ? "Wróć" : "Zamknij"}>
    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={back ? "M20 12H4m7-7-7 7 7 7" : "M6 6l12 12M6 18 18 6"} />
    </svg>
  </button>;
}
export function Back(props: Click) { return <RoundButton back {...props} />; }
export function Close(props: Click) { return <RoundButton {...props} />; }
