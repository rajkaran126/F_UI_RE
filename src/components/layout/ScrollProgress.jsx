import { useEffect, useRef } from 'react';

/** Thin purple→orange bar whose width is the real document scroll percentage. */
export default function ScrollProgress() {
  const barRef = useRef(null);
  const wrapRef = useRef(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      barRef.current.style.transform = `scaleX(${p})`;
      wrapRef.current.setAttribute('aria-valuenow', String(Math.round(p * 100)));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    const ro = new ResizeObserver(schedule);
    ro.observe(document.body);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      ro.disconnect();
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      role="progressbar"
      aria-label="Page scroll progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
      className="relative z-[2] h-[3px] w-full bg-transparent"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left"
        style={{ transform: 'scaleX(0)', background: 'linear-gradient(90deg, #9333EA 0%, #C084FC 45%, #F97316 100%)' }}
      />
    </div>
  );
}
