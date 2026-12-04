import { useEffect, useRef } from 'react';
import { useFinePointer, useReducedMotion } from '../../hooks/useMediaQuery';

const INTERACTIVE = 'a, button, [role="tab"], [role="button"], label, summary, select';
const TEXT = 'input, textarea, [contenteditable="true"]';

/**
 * Dot tracks the pointer 1:1; the ring follows with frame-rate independent
 * interpolation, so the dot leads in the direction of travel and both settle
 * together when the pointer stops. Disabled on touch and reduced motion.
 */
export default function CustomCursor() {
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  const enabled = fine && !reduced;
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const labelRef = useRef(null);

  useEffect(() => {
    if (!enabled) return undefined;
    const root = document.documentElement;
    root.classList.add('has-custom-cursor');
    const dot = dotRef.current;
    const ring = ringRef.current;
    const pos = { x: -100, y: -100 };
    const ringPos = { x: -100, y: -100 };
    let raf = 0;
    let last = performance.now();
    let visible = false;

    const setHidden = (h) => {
      dot.dataset.hidden = String(h);
      ring.dataset.hidden = String(h);
    };
    setHidden(true);

    const loop = (now) => {
      const dt = Math.min(64, now - last);
      last = now;
      const k = 1 - Math.pow(1 - 0.2, dt / 16.67); // ~0.2 per 60fps frame
      ringPos.x += (pos.x - ringPos.x) * k;
      ringPos.y += (pos.y - ringPos.y) * k;
      ring.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0)`;
      const settled = Math.abs(pos.x - ringPos.x) < 0.1 && Math.abs(pos.y - ringPos.y) < 0.1;
      raf = settled ? 0 : requestAnimationFrame(loop);
    };
    const kick = () => {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    };

    const onMove = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      pos.x = e.clientX;
      pos.y = e.clientY;
      dot.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      if (!visible) {
        visible = true;
        ringPos.x = pos.x;
        ringPos.y = pos.y;
        setHidden(false);
      }
      kick();
    };
    const onOver = (e) => {
      const t = e.target;
      if (!(t instanceof Element)) return;
      if (t.closest(TEXT)) {
        setHidden(true);
        return;
      }
      if (visible) setHidden(false);
      const labelled = t.closest('[data-cursor-label]');
      if (labelled) {
        ring.dataset.state = 'label';
        ring.dataset.tone = labelled.dataset.cursorTone || 'solid';
        labelRef.current.textContent = labelled.dataset.cursorLabel;
        return;
      }
      labelRef.current.textContent = 'DRAG';
      ring.dataset.state = t.closest('[data-cursor="drag"]') ? 'drag' : t.closest(INTERACTIVE) ? 'hover' : 'default';
    };
    const onLeave = () => {
      visible = false;
      setHidden(true);
    };
    const onDown = () => ring.style.setProperty('--press', '0.85');
    const onUp = () => ring.style.setProperty('--press', '1');

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerover', onOver, { passive: true });
    document.documentElement.addEventListener('mouseleave', onLeave);
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerover', onOver);
      document.documentElement.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <>
      <div ref={ringRef} className="cursor-ring" aria-hidden>
        <div className="cursor-ring-inner" style={{ scale: 'var(--press, 1)' }} />
        <span ref={labelRef} className="cursor-label">DRAG</span>
      </div>
      <div ref={dotRef} className="cursor-dot" aria-hidden />
    </>
  );
}
