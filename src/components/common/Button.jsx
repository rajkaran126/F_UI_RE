import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const VARIANTS = {
  light: 'bg-white text-pitch hover:bg-offwhite',
  dark: 'bg-pitch text-white hover:bg-graphite',
  outline: 'border border-line text-pitch hover:border-pitch',
};

/** Pill button / link with an optional trailing arrow whose colour can follow the accent. */
export default function Button({ to, href, children, variant = 'light', arrow = true, arrowColor, className = '', ...rest }) {
  const cls = `group inline-flex h-12 items-center gap-3 rounded-full px-6 text-[15px] font-bold transition-colors duration-300 ${VARIANTS[variant]} ${className}`;
  const content = (
    <>
      <span>{children}</span>
      {arrow && (
        <ArrowRight
          size={18}
          strokeWidth={2.25}
          aria-hidden
          className="transition-[transform,color] duration-500 ease-out-expo group-hover:translate-x-1"
          style={arrowColor ? { color: arrowColor } : undefined}
        />
      )}
    </>
  );
  if (to) return <Link to={to} className={cls} {...rest}>{content}</Link>;
  if (href) return <a href={href} className={cls} {...rest}>{content}</a>;
  return <button type="button" className={cls} {...rest}>{content}</button>;
}
