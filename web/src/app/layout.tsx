import type { Metadata } from "next";
import { VariantsToggle } from "@/components/demo/VariantsToggle";
import { Launcher } from "@/components/rozmowa/Launcher";
import { SectionHeads } from "@/components/section-head/SectionHeads";
import { FONT_VARS } from "@/components/iteracja4/fonts";
import { HEAD_PRE_PAINT_SCRIPT } from "@/components/section-head/sectionHead";
import "./globals.css";

/** Domyślne dla każdej strony (strony nadpisują tytuł i opis): ikona karty – znak K3Flow. */
export const metadata: Metadata = {
  title: "K3Flow – strony, sklepy i aplikacje",
  description: "Strony, sklepy i aplikacje od pomysłu po wdrożenie. Umów bezpłatną rozmowę z zespołem K3Flow.",
  icons: { icon: "/iteracja4/logo-znak.svg" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pl" className={`${FONT_VARS} antialiased`} suppressHydrationWarning>
      <body>
        {/* Wejście nagłówków sekcji ([data-head]): znacznik w <html> przed pierwszym malowaniem – bez JS nagłówki od razu widoczne. */}
        <script dangerouslySetInnerHTML={{ __html: HEAD_PRE_PAINT_SCRIPT }} />
        <Launcher>{children}</Launcher>
        <VariantsToggle />
        <SectionHeads />
      </body>
    </html>
  );
}
