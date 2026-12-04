/** Logo: a white rounded box holding a black "M", then the Nexora wordmark.
 *  Hovering the brand turns only the box purple (see .brand-mark in CSS). */
export function LogoMark({ size = 30 }) {
  return (
    <span className="brand-mark grid shrink-0 place-items-center rounded-[8px]" style={{ width: size, height: size }} aria-hidden>
      <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 24 24" focusable="false">
        <path
          d="M4 19.5V5.6c0-.8.98-1.18 1.52-.6L12 12.3l6.48-7.3c.54-.58 1.52-.2 1.52.6v13.9"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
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
