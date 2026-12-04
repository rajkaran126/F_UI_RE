/** Four-point purple sparkle used as a separator. */
export default function Sparkle({ size = '0.5em', delay = 0 }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="sparkle shrink-0"
      style={{ width: size, height: size, animationDelay: `${delay}s` }}
      aria-hidden
      focusable="false"
    >
      <defs>
        <linearGradient id="sparkle-fill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#E9D5FF" />
          <stop offset="0.5" stopColor="#C084FC" />
          <stop offset="1" stopColor="#9333EA" />
        </linearGradient>
      </defs>
      <path d="M12 0c.7 6.3 5 10.9 12 12-7 1.1-11.3 5.7-12 12-.7-6.3-5-10.9-12-12C7 10.9 11.3 6.3 12 0Z" fill="url(#sparkle-fill)" />
    </svg>
  );
}
