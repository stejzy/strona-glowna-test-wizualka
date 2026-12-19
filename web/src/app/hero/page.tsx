import type { Metadata } from "next";
import { HomeHero } from "@/components/iteracja4/Hero";
import SiteFrame, { metadata as siteMetadata } from "@/components/iteracja4/SiteFrame";

export const metadata: Metadata = { ...siteMetadata, title: "Hero – K3Flow" };

/** Sama sekcja hero (2026-12-17) – do pracy nad nią osobno, z paskami wariantów; cała strona jest pod „/”. */
export default function HeroPage() {
  return (
    <SiteFrame heroBars>
      <HomeHero />
    </SiteFrame>
  );
}
