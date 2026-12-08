import type { ComponentType } from "react";
import type { DemoVariant } from "@/components/demo/DemoBar";
import { CumoAsciiBackdrop, SparseWaveBackdrop } from "../backdrops/AsciiBackdrops";
import { BlueprintBackdrop } from "../backdrops/BlueprintBackdrop";
import { MarqueeBackdrop } from "../backdrops/MarqueeBackdrop";
import {
  DotsBackdrop,
  GlowBackdrop,
  GlowGrainBackdrop,
  GrainPaperBackdrop,
  TonalCloudBackdrop,
  TopLightBackdrop,
} from "../backdrops/MinimalBackdrops";
import { RasterBackdrop } from "../backdrops/RasterBackdrop";
import { TerminalBackdrop } from "../backdrops/TerminalBackdrop";
import { TopoCloudBackdrop, TopoSmoothBackdrop } from "../backdrops/TopoBackdrop";
import { HeroSection } from "../HeroSection";
import { AsciiHero } from "./a-ascii";

/**
 * Wariant hero = komponent sekcji + opcjonalne tło całego pierwszego ekranu (za nagłówkiem i hero).
 * Kolejne warianty dopisujemy tutaj.
 */
export type HeroVariant = DemoVariant & { Hero: ComponentType; Backdrop?: ComponentType };

const PlainHero = () => <HeroSection />;
/** Przy ruchliwym tle opis i link dostają jasny podkład. */
const BackedHero = () => <HeroSection textBackdrop />;

export const HERO_VARIANTS: HeroVariant[] = [
  {
    id: "A",
    name: "Fala ASCII",
    note: "Hero z iteracji 2: falujące tło ze znaków, pomarańczowy gorący punkt pod kursorem (sam wędruje, gdy nic się nie dzieje), plakietki z twardym cieniem.",
    Hero: AsciiHero,
  },
  {
    id: "B",
    name: "Kreślarski arkusz",
    note: "Papier milimetrowy, linie wymiarowe mierzące prawdziwy rozmiar tytułu (rysują się przy wejściu), znaczniki narożników i oś symetrii. Pod kursorem celownik z odczytem współrzędnych.",
    Hero: PlainHero,
    Backdrop: BlueprintBackdrop,
  },
  {
    id: "C",
    name: "Terminal",
    note: "Na marginesach przewijają się blade logi z „życia” wdrożeń: deploye, rezerwacje, zamówienia, odpowiedzi AI, uptime. Kluczowe liczby i ✓ na pomarańczowo, ku środkowi gasną.",
    Hero: BackedHero,
    Backdrop: TerminalBackdrop,
  },
  {
    id: "D",
    name: "Raster",
    note: "Siatka kropek jak druk rastrowy, większych przy krawędziach. Pod kursorem kropki rosną, robią się pomarańczowe i rozpychają jak pod lupą; bez ruchu myszy lupa sama wędruje.",
    Hero: PlainHero,
    Backdrop: RasterBackdrop,
  },
  {
    id: "E",
    name: "Chmurka",
    note: "Dawny znak Cumo – chmurka (z oczami, uśmiechem i piegami) zbudowana ze znaków: duża przy prawej krawędzi, mała w lewym górnym rogu. Oddycha i unosi się, obrys i piegi pomarańczowe, kursor ją rozwiewa.",
    Hero: BackedHero,
    Backdrop: CumoAsciiBackdrop,
  },
  {
    id: "F",
    name: "Taśma usług",
    note: "Wielkie, obrysowane, ledwo widoczne napisy: u góry usługi, na dole etapy pracy. Przesuwają się bardzo wolno w przeciwnych kierunkach.",
    Hero: BackedHero,
    Backdrop: MarqueeBackdrop,
  },
  {
    id: "G",
    name: "Fala ASCII 2.0",
    note: "Fala z A w spokojniejszej odsłonie: znaki tylko przy krawędziach, czysty środek, szerszy pomarańczowy „reflektor” pod kursorem (sam wędruje, gdy nic się nie dzieje).",
    Hero: BackedHero,
    Backdrop: SparseWaveBackdrop,
  },
  // ── Minimalistyczne, statyczne tła w stylu nagłówka ──
  {
    id: "H",
    name: "Poświata",
    note: "Ciepły papier i jedna duża, bardzo rozmyta brzoskwiniowa poświata nisko pod tytułem – jak wschód słońca. Zero tekstury. Statyczne.",
    Hero: PlainHero,
    Backdrop: GlowBackdrop,
  },
  {
    id: "I",
    name: "Ziarno",
    note: "Płaski ciepły papier z ledwo widocznym ziarnem, jak dobry papier drukarski. Faktura bez wzoru. Statyczne.",
    Hero: PlainHero,
    Backdrop: GrainPaperBackdrop,
  },
  {
    id: "J",
    name: "Chmura ton w ton",
    note: "Jedna wielka, gładka sylwetka chmurki (dawny znak Cumo), minimalnie ciemniejsza od papieru, wychodzi zza prawego dolnego rogu. Sam kształt, bez konturów. Statyczne.",
    Hero: PlainHero,
    Backdrop: TonalCloudBackdrop,
  },
  {
    id: "K",
    name: "Światło z góry",
    note: "Biel za nagłówkiem przechodząca łagodnie w ciepły papier ku dołowi. Najprostsza opcja. Statyczne.",
    Hero: PlainHero,
    Backdrop: TopLightBackdrop,
  },
  {
    id: "L",
    name: "Kropki",
    note: "Rzadka siatka kropek co 28 px na granicy widoczności, bez reakcji na kursor – ślad „inżynierskiego” porządku. Statyczne.",
    Hero: PlainHero,
    Backdrop: DotsBackdrop,
  },
  {
    id: "M",
    name: "Poświata + ziarno",
    note: "Polecane połączenie: papier, jedna miękka poświata pod tytułem i ziarno na granicy widoczności. Statyczne.",
    Hero: PlainHero,
    Backdrop: GlowGrainBackdrop,
  },
  // ── Warstwice (jak mapa topograficzna) w dwóch przeciwległych rogach ──
  {
    id: "N",
    name: "Warstwice gładkie",
    note: "Na białym tle, w lewym górnym i prawym dolnym rogu: nałożone warstwy od bladego kremu i różu do głębokiego pomarańczu, z płynnymi krawędziami i delikatnym cieniem między „stopniami”. Statyczne.",
    Hero: PlainHero,
    Backdrop: TopoSmoothBackdrop,
  },
  {
    id: "O",
    name: "Warstwice chmurkowe",
    note: "Te same warstwice, ale krawędzie każdej warstwy są z obłych kłębów, jak chmurka z dawnego znaku Cumo. Statyczne.",
    Hero: PlainHero,
    Backdrop: TopoCloudBackdrop,
  },
];
