export default function SectionLabel({ children, dash = true, className = '', tone = 'muted' }) {
  const color = tone === 'light' ? 'text-white/55' : 'text-muted';
  return (
    <p className={`section-label ${color} ${className}`}>
      {dash && <span aria-hidden>— </span>}
      {children}
    </p>
  );
}
