import { HeroCta } from "./HeroCta";

export function HeroCopy({ compactPortrait }: { compactPortrait: boolean }) {
  return (
    <div className="i4-copy i4-container">
      <p className={compactPortrait ? "i4-eyebrow i4-landscapeOnly" : "i4-eyebrow"}>
        Strony, sklepy i aplikacje – od pomysłu po{"\u00a0"}wdrożenie
      </p>
      <h1 className="i4-h1">
        <span>Zajmij się firmą, </span>
        <span>nam zostaw internet.</span>
      </h1>
      <div className="i4-row">
        {compactPortrait && <p className="i4-eyebrow i4-portraitOnly">Planujesz stronę, sklep lub aplikację?</p>}
        <p className="i4-h1 i4-accent">
          <span className="i4-accentWord">Porozmawiajmy</span>
          <span className="i4-accentDot">.</span>
        </p>
        <HeroCta />
      </div>
    </div>
  );
}
