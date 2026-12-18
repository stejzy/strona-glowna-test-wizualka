import { HeroCopy } from "./HeroCopy";
import { RibbonWide, type HeroProps } from "./RibbonWide";

export function HomeHero() {
  return <Hero variant="combined" mobile="c1" />;
}

export function Hero({ blackHeading, ...props }: HeroProps & { blackHeading?: boolean }) {
  return (
    <>
      <main className="i4-main" data-black-heading={blackHeading}>
        <HeroCopy compactPortrait={props.mobile === "c1" || props.mobile === "c2"} />
      </main>
      <RibbonWide {...props} />
    </>
  );
}
