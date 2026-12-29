/**
 * Ikony propozycji 2 (2026-12-23) – jeden komplet: siatka 24, kreska 1,6, zaokrąglone końce. Każda ma część główną
 * w kolorze tekstu i jeden szczegół w kolorze akcentu (--p2-ic), żeby wszystkie wyglądały na jedną rodzinę.
 * pathLength=1 pozwala „narysować” ikonę samym CSS (.p2-draw w propozycja-2.css).
 */
const circle = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;

const ICONS = {
  site: { d: ["M6 4h12a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3Z", "M3 9h18"], a: ["M7 13h6", "M7 16.2h9"] },
  shop: { d: ["M5.4 8h13.2a1 1 0 0 1 1 .9l.9 10a2 2 0 0 1-2 2.1H5.5a2 2 0 0 1-2-2.1l.9-10a1 1 0 0 1 1-.9Z"], a: ["M8.5 11V7a3.5 3.5 0 0 1 7 0v4"] },
  app: { d: ["M4.5 4h5a.5.5 0 0 1 .5.5v5a.5.5 0 0 1-.5.5h-5a.5.5 0 0 1-.5-.5v-5a.5.5 0 0 1 .5-.5Z", "M14.5 4h5a.5.5 0 0 1 .5.5v5a.5.5 0 0 1-.5.5h-5a.5.5 0 0 1-.5-.5v-5a.5.5 0 0 1 .5-.5Z", "M4.5 14h5a.5.5 0 0 1 .5.5v5a.5.5 0 0 1-.5.5h-5a.5.5 0 0 1-.5-.5v-5a.5.5 0 0 1 .5-.5Z"], a: ["M17 14v6", "M14 17h6"] },
  search: { d: [circle(10.5, 10.5, 6.5)], a: ["m15.4 15.4 5.1 5.1"] },
  phone: { d: ["M9.5 2.5h5A2.5 2.5 0 0 1 17 5v14a2.5 2.5 0 0 1-2.5 2.5h-5A2.5 2.5 0 0 1 7 19V5a2.5 2.5 0 0 1 2.5-2.5Z"], a: ["M10.7 18.2h2.6"] },
  call: { d: ["M20.5 16.4v2.4a2 2 0 0 1-2.2 2A16.6 16.6 0 0 1 3.2 5.7a2 2 0 0 1 2-2.2h2.4a1.5 1.5 0 0 1 1.5 1.3l.5 2.9a1.5 1.5 0 0 1-.4 1.3L8 10.2a13 13 0 0 0 5.8 5.8l1.2-1.2a1.5 1.5 0 0 1 1.3-.4l2.9.5a1.5 1.5 0 0 1 1.3 1.5Z"], a: ["M14.5 3.5a6 6 0 0 1 6 6", "M14.5 7a2.5 2.5 0 0 1 2.5 2.5"] },
  calendar: { d: ["M6 5h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z", "M4 9.8h16", "M8.2 3v3.5", "M15.8 3v3.5"], a: ["m9 14.8 2.2 2.2 4-4.2"] },
  message: { d: ["M6 4.5h12a2.5 2.5 0 0 1 2.5 2.5v7a2.5 2.5 0 0 1-2.5 2.5H9.5L4.5 20.5a.6.6 0 0 1-1-.5V7A2.5 2.5 0 0 1 6 4.5Z"], a: ["M8 9h8", "M8 12.3h5"] },
  truck: { d: ["M4 6h9.5v11H9.7M5.3 17H3.5a.5.5 0 0 1-.5-.5V7a1 1 0 0 1 1-1Z", "M13.5 10h3.7a1 1 0 0 1 .8.4l2.8 3.7a1 1 0 0 1 .2.6v1.8a.5.5 0 0 1-.5.5h-1.3M14.8 17h-1.3"], a: [circle(7.5, 17.5, 2), circle(17, 17.5, 2)] },
  card: { d: ["M6 5h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3Z", "M3 10h18"], a: ["M7 15h4"] },
  pen: { d: ["m4 20 1-4.2L16.2 4.6a1.6 1.6 0 0 1 2.3 0l.9.9a1.6 1.6 0 0 1 0 2.3L8.2 19 4 20Z"], a: ["m14 6.8 3.2 3.2"] },
  sliders: { d: ["M4 7.5h8.5", "M17.5 7.5H20", "M4 16.5h2.5", "M11.5 16.5H20"], a: [circle(15, 7.5, 2.5), circle(9, 16.5, 2.5)] },
  user: { d: ["M4.5 20c.8-3.7 3.7-5.7 7.5-5.7s6.7 2 7.5 5.7"], a: [circle(12, 8, 4)] },
  bolt: { d: ["M13 3 5.5 13.3a.5.5 0 0 0 .4.8H11l-1 6.9 7.5-10.3a.5.5 0 0 0-.4-.8H12l1-6.9Z"], a: [] },
  plug: { d: ["M7 8.5h10a.5.5 0 0 1 .5.5v2.2a5.5 5.5 0 0 1-11 0V9a.5.5 0 0 1 .5-.5Z", "M9 3.5v5", "M15 3.5v5"], a: ["M12 16.7v4"] },
  bell: { d: ["M6.3 10a5.7 5.7 0 0 1 11.4 0c0 4.7 1.8 6 1.8 6h-15s1.8-1.3 1.8-6Z"], a: ["M10 19.5a2.2 2.2 0 0 0 4 0"] },
  talk: { d: ["M5 3.5h9A1.5 1.5 0 0 1 15.5 5v5.5A1.5 1.5 0 0 1 14 12H8l-3.6 2.8a.5.5 0 0 1-.9-.4V5A1.5 1.5 0 0 1 5 3.5Z"], a: ["M18.5 8.5h.5a1.5 1.5 0 0 1 1.5 1.5v9.8a.5.5 0 0 1-.8.4L16.5 17.5H11A1.5 1.5 0 0 1 9.5 16v-.5"] },
  doc: { d: ["M7.5 3h6L19 8.5V19a2 2 0 0 1-2 2H7.5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z", "M13.5 3v5.5H19"], a: ["M9 13h6", "M9 16.7h3.5"] },
  layers: { d: ["m12 3.5 8.5 4.5-8.5 4.5L3.5 8 12 3.5Z"], a: ["m3.5 12.2 8.5 4.5 8.5-4.5", "m3.5 16.2 8.5 4.5 8.5-4.5"] },
  rocket: { d: ["M12 2.8c3.7 2.2 5.5 5.7 5.5 9.7L15 16H9l-2.5-3.5c0-4 1.8-7.5 5.5-9.7Z", "M6.5 12.5 4 15.5V19l4-2", "M17.5 12.5l2.5 3V19l-4-2"], a: [circle(12, 9.5, 1.8), "M12 18.7v2.6"] },
  support: { d: [circle(12, 12, 8.8), "m5.8 5.8 3.7 3.7", "m14.5 14.5 3.7 3.7", "m18.2 5.8-3.7 3.7", "m9.5 14.5-3.7 3.7"], a: [circle(12, 12, 3.5)] },
  check: { d: ["m5 12.8 4.5 4.5L19 7.5"], a: [] },
  plus: { d: ["M12 5v14", "M5 12h14"], a: [] },
} as const satisfies Record<string, { d: string[]; a: string[] }>;

export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 24, className }: { name: IconName; size?: number | string; className?: string }) {
  const icon = ICONS[name];
  return (
    <svg
      className={className ? `p2-icon ${className}` : "p2-icon"}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {icon.d.map((d) => (
        <path key={d} d={d} pathLength={1} />
      ))}
      {icon.a.map((d) => (
        <path key={d} d={d} pathLength={1} className="p2-iconAcc" />
      ))}
    </svg>
  );
}
