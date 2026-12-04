import { Cable, Headphones, Laptop, RotateCw, ShieldCheck, Smartphone, Tablet, Truck, Watch } from 'lucide-react';

/** Chrome-style round mark (Lucide no longer ships brand icons). */
function ChromeLike({ size = 24, strokeWidth = 1.6, className = '', ...rest }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className} {...rest}>
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="4" />
      <path d="M21.17 8H12" />
      <path d="M3.95 6.06 8.54 14" />
      <path d="M10.88 21.94 15.46 14" />
    </svg>
  );
}

const ICONS = { Cable, Headphones, Laptop, RotateCw, ShieldCheck, Smartphone, Tablet, Truck, Watch, ChromeLike };

/** Resolves an icon identifier stored in data files to an icon component. */
export default function Icon({ name, ...props }) {
  const Cmp = ICONS[name] || Smartphone;
  return <Cmp aria-hidden {...props} />;
}
