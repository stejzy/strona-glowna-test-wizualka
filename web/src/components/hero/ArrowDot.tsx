/** Kropka w kolorze akcentu (domyślnie pomarańczowa) ze strzałką ↗ w przyciskach CTA. Obraca się o 45° przy najechaniu na rodzica `.group`. */
export function ArrowDot({ size = 48 }: { size?: number }) {
  const icon = Math.round(size * 0.38);
  return (
    <span
      aria-hidden="true"
      className="flex flex-none items-center justify-center rounded-full bg-orange text-[var(--k3-on-accent,#111111)] [background-image:var(--k3-accent-fill,none)] transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:rotate-45"
      style={{ width: size, height: size }}
    >
      <svg width={icon} height={icon} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M4 12L12 4M6 4h6v6" />
      </svg>
    </span>
  );
}
