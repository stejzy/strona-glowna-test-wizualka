// Dane sekcji „Jak działamy”. Kolejność = kolejność na ścieżce.
// `anchor` to punkt na ścieżce desktopowej (w jednostkach viewBox), w który wbija się pinezka.
// `tilt` to obrót dymka z opisem (jak w projekcie).

export type ProcessStep = {
  id: string;
  label: string;
  title: string;
  text: string;
  anchor: { x: number; y: number };
  tilt: number;
};

export const DESKTOP_VIEWBOX = { w: 1440, h: 1300 };

// Ścieżka z projektu K1, przedłużona o odcinek do mety.
export const DESKTOP_PATH =
  "M 0 60 C 300 60, 250 200, 330 200 C 600 200, 900 250, 1080 330 C 1300 420, 1220 530, 900 530 C 600 530, 300 560, 380 680 C 450 780, 900 760, 1120 840 C 1340 920, 1300 1010, 1000 1010 C 650 1010, 380 1040, 440 1120 C 480 1170, 600 1150, 780 1150";

export const FINISH_ANCHOR = { x: 780, y: 1150 };

export const MOBILE_VIEWBOX = { w: 48, h: 1000 };
export const MOBILE_PATH =
  "M 24 0 C 4 120, 44 200, 24 300 C 4 400, 44 500, 24 600 C 4 700, 44 800, 24 1000";

export const STEPS: ProcessStep[] = [
  {
    id: "rozmowa",
    label: "Etap 1",
    title: "Rozmowa",
    text: "Bezpłatna konsultacja. Poznajemy firmę i cel, dostajesz plan i wycenę.",
    anchor: { x: 330, y: 200 },
    tilt: -3,
  },
  {
    id: "projekt",
    label: "Etap 2",
    title: "Projekt",
    text: "Widzisz projekt strony, zanim powstanie kod. Poprawiamy, aż będzie dobrze.",
    anchor: { x: 1080, y: 330 },
    tilt: 2,
  },
  {
    id: "wdrozenie",
    label: "Etap 3",
    title: "Wdrożenie",
    text: "Programujemy, testujemy na telefonach i komputerach, uruchamiamy.",
    anchor: { x: 380, y: 680 },
    tilt: -2,
  },
  {
    id: "wsparcie",
    label: "Etap 4",
    title: "Wsparcie",
    text: "Po starcie zostajemy: poprawki, rozwój i opieka techniczna.",
    anchor: { x: 1120, y: 840 },
    tilt: 3,
  },
];

export const FINISH = {
  label: "Meta",
  title: "Gotowy projekt",
  text: "Działa, jest Twój i pracuje na firmę.",
};
