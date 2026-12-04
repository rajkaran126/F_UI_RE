import { useLayoutEffect, useRef } from 'react';
import { gsap } from '../../animations/gsap';
import { useReducedMotion } from '../../hooks/useMediaQuery';

/**
 * Seamless infinite marquee. The content is rendered twice; the track moves by
 * exactly one copy's width, so the loop never shows a gap or a jump.
 * Hovering eases only this marquee to a stop and back.
 */
export default function Marquee({ children, direction = 'left', speed = 80, pauseOnHover = true, className = '', label }) {
  const trackRef = useRef(null);
  const tweenRef = useRef(null);
  const reduced = useReducedMotion();

  useLayoutEffect(() => {
    const track = trackRef.current;
    let tween;
    const build = () => {
      tween?.kill();
      const distance = track.scrollWidth / 2;
      if (!distance) return;
      const from = direction === 'left' ? 0 : -distance;
      const to = direction === 'left' ? -distance : 0;
      gsap.set(track, { x: from });
      tween = gsap.to(track, { x: to, duration: distance / speed, ease: 'none', repeat: -1 });
      if (reduced) tween.pause();
      tweenRef.current = tween;
    };
    build();
    // rebuild after web fonts settle or the viewport changes width
    let lastW = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth !== lastW) {
        lastW = window.innerWidth;
        build();
      }
    };
    document.fonts?.ready.then(build);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      tween?.kill();
    };
  }, [direction, speed, reduced]);

  const ease = (timeScale) => {
    if (!pauseOnHover || !tweenRef.current || reduced) return;
    gsap.to(tweenRef.current, { timeScale, duration: 0.7, ease: 'power2.out', overwrite: true });
  };

  return (
    <div
      className={`marquee ${className}`}
      onMouseEnter={() => ease(0)}
      onMouseLeave={() => ease(1)}
      role={label ? 'marquee' : undefined}
      aria-label={label}
    >
      <div ref={trackRef} className="marquee-track">
        <div className="flex shrink-0 items-center">{children}</div>
        <div className="flex shrink-0 items-center" aria-hidden>
          {children}
        </div>
      </div>
    </div>
  );
}
