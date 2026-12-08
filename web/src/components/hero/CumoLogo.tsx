/** Dawny znak Cumo (przed zmianą nazwy na K3Flow) – chmurka z buzią. Zostaje dla wariantów tła i loaderów z chmurką. Kolor chmurki dziedziczy z `currentColor`. */
export function CumoMark({ className = "", face = "#F4F2ED" }: { className?: string; face?: string }) {
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className={`block ${className}`}>
      <g transform="translate(100 100) scale(.84) translate(-104 -93)">
        <ellipse cx="104" cy="96" rx="64" ry="50" fill="currentColor" />
        <circle cx="84" cy="52" r="30" fill="currentColor" />
        <circle cx="124" cy="50" r="31" fill="currentColor" />
        <circle cx="54" cy="70" r="28" fill="currentColor" />
        <circle cx="154" cy="70" r="28" fill="currentColor" />
        <circle cx="44" cy="100" r="28" fill="currentColor" />
        <circle cx="164" cy="100" r="28" fill="currentColor" />
        <circle cx="58" cy="128" r="28" fill="currentColor" />
        <circle cx="150" cy="128" r="28" fill="currentColor" />
        <circle cx="88" cy="138" r="28" fill="currentColor" />
        <circle cx="120" cy="138" r="28" fill="currentColor" />
        {/* Piegi i buzia w osobnych grupach – loader może nimi ruszać („rozglądanie się”). */}
        <g data-cheeks>
          <circle cx="58" cy="106" r="3" fill="#FF4D00" />
          <circle cx="66" cy="112" r="3" fill="#FF4D00" />
          <circle cx="56" cy="116" r="3" fill="#FF4D00" />
          <circle cx="150" cy="106" r="3" fill="#FF4D00" />
          <circle cx="142" cy="112" r="3" fill="#FF4D00" />
          <circle cx="152" cy="116" r="3" fill="#FF4D00" />
        </g>
        <g data-face>
          <ellipse cx="80" cy="90" rx="7.5" ry="11" fill={face} />
          <ellipse cx="128" cy="90" rx="7.5" ry="11" fill={face} />
          <path d="M88 108 Q104 124 120 108" fill="none" stroke={face} strokeWidth="5.5" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}
