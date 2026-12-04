/** Logo: white rounded box with a black capital "N", then the Nexora wordmark.
 *  Hovering the brand fills only the box with purple from bottom to top (see .brand-mark). */
export function LogoMark({ size = 32 }) {
  return (
    <span className="brand-mark relative grid shrink-0 place-items-center overflow-hidden rounded-[9px]" style={{ width: size, height: size }} aria-hidden>
      <svg className="relative z-[1]" width={size * 0.56} height={size * 0.56} viewBox="0 0 24 24" focusable="false">
        <path d="M5.5 20V4.5L18.5 19.5V4" fill="none" stroke="currentColor" strokeWidth="3.1" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

export default function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className="text-[22px] font-bold leading-none tracking-[-0.035em]" style={{ color: 'var(--nav-fg)' }}>
        Nexora
      </span>
    </span>
  );
}
