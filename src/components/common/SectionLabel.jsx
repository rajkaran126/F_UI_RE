/** "— LABEL" section identifier, always in light purple. */
export default function SectionLabel({ children, dash = true, className = '', tone = 'light-bg' }) {
  const color = tone === 'light' ? 'text-lilac' : 'text-[#A855F7]';
  return (
    <p className={`section-label ${color} ${className}`}>
      {dash && <span aria-hidden>— </span>}
      {children}
    </p>
  );
}
