import type { Metadata } from "next";
import "@/components/iteracja4/iteracja4.css";
import { Inbox } from "./Inbox";
import "./inbox.css";

export const metadata: Metadata = {
  title: "Panel rozmów – K3Flow",
  robots: { index: false, follow: false, nocache: true },
  referrer: "no-referrer",
};

export default function TeamPage() {
  return <Inbox />;
}
