import { useRef } from 'react';
import { useFinePointer, useReducedMotion } from '../../hooks/useMediaQuery';

/** Gently follows the pointer, capped at `strength` px, and settles back on leave. */
export default function Magnetic({ children, strength = 12, className = '' }) {
  const ref = useRef(null);
  const enabled = useFinePointer() && !useReducedMotion();
  const onMove = (e) => {
    if (!enabled) return;
    const r = ref.current.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
    const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
    ref.current.style.transform = `translate3d(${(dx * strength).toFixed(1)}px, ${(dy * strength * 0.6).toFixed(1)}px, 0)`;
  };
  const onLeave = () => {
    ref.current.style.transform = 'translate3d(0,0,0)';
  };
  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={`inline-block transition-transform duration-500 ease-out-expo ${className}`}
    >
      {children}
    </div>
  );
}
