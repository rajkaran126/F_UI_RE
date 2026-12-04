/** Stylised capital M symbol + Nexora wordmark. Only the symbol turns purple on hover (see .brand in CSS). */
export function LogoMark({ size = 26 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden focusable="false" className="brand-mark">
      <path
        d="M4 22.5V7.2c0-1 1.24-1.46 1.9-.7L14 15.8l8.1-9.3c.66-.76 1.9-.3 1.9.7v15.3"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="14" cy="22.4" r="1.9" fill="currentColor" />
    </svg>
  );
}

export default function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className="text-[22px] font-bold leading-none tracking-[-0.03em]" style={{ color: 'var(--nav-fg)' }}>
        Nexora
      </span>
    </span>
  );
}
