import { useRef } from 'react';
import { useFinePointer, useReducedMotion } from '../../hooks/useMediaQuery';

/**
 * Leans toward the pointer (max `max` degrees), lifts slightly and shows a soft
 * light sheen that follows the pointer; springs back on leave.
 * Pass `as` to render a Link or anchor; extra props go to that element.
 */
export default function TiltCard({ as: Tag = 'div', max = 12, className = '', children, ...rest }) {
  const ref = useRef(null);
  const frame = useRef(0);
  const enabled = useFinePointer() && !useReducedMotion();

  const onMove = (e) => {
    if (!enabled) return;
    const el = ref.current;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      el.dataset.active = 'true';
      el.style.transform = `perspective(900px) rotateX(${(-py * max).toFixed(2)}deg) rotateY(${(px * max).toFixed(2)}deg) scale(1.025)`;
      el.style.setProperty('--gx', `${((px + 0.5) * 100).toFixed(1)}%`);
      el.style.setProperty('--gy', `${((py + 0.5) * 100).toFixed(1)}%`);
    });
  };
  const onLeave = () => {
    cancelAnimationFrame(frame.current);
    const el = ref.current;
    delete el.dataset.active;
    el.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) scale(1)';
  };

  return (
    <Tag ref={ref} className={`tilt ${className}`} onPointerMove={onMove} onPointerLeave={onLeave} {...rest}>
      {children}
      <span className="tilt-glare" aria-hidden />
    </Tag>
  );
}
