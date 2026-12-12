import { HomeHero } from "@/components/iteracja4/Hero";
import SiteFrame from "@/components/iteracja4/SiteFrame";

export { metadata } from "@/components/iteracja4/SiteFrame";

export default function Home() {
  return (
    <SiteFrame>
      <HomeHero />
    </SiteFrame>
  );
}
