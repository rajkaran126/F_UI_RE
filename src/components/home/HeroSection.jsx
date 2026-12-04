import { useLayoutEffect, useRef } from 'react';
import { gsap } from '../../animations/gsap';
import CircularCarousel from './CircularCarousel';
import HeroContent from './HeroContent';
import DepartmentSelector from './DepartmentSelector';
import HeroParticles from './HeroParticles';
import { DEPARTMENTS } from '../../data/departments';
import { useUiStore } from '../../store/useUiStore';
import { useReducedMotion } from '../../hooks/useMediaQuery';

const ANNOUNCEMENT_H = 36;

/** Cursor-arrow glyph shown beside "Drag the ring". */
function CursorGlyph() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M4.04 3.27a.6.6 0 0 1 .78-.75l15.07 6.03a.6.6 0 0 1-.04 1.13l-5.98 1.8a1.2 1.2 0 0 0-.8.8l-1.8 5.98a.6.6 0 0 1-1.13.04L4.04 3.27Z"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function HeroSection() {
  const index = useUiStore((s) => s.heroIndex);
  const setOverHero = useUiStore((s) => s.setOverHero);
  const reducedMotion = useReducedMotion();
  const sectionRef = useRef(null);
  const ringWrapRef = useRef(null);
  const contentRef = useRef(null);
  const footRef = useRef(null);
  const carouselRef = useRef(null);
  const progressRef = useRef(null);
  const accent = DEPARTMENTS[index].accent;

  // navbar reads "over hero" to decide between its black and white states
  useLayoutEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      // Dark bar only while the announcement strip is still on screen; once it has
      // scrolled away the bar turns white (and stays sticky) for the rest of the page.
      setOverHero(window.scrollY < ANNOUNCEMENT_H - 4);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      setOverHero(false);
    };
  }, [setOverHero]);

  // cinematic exit: the ring shrinks and drifts while the copy fades, scrubbed to scroll
  useLayoutEffect(() => {
    if (reducedMotion) return undefined;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px)', () => {
        gsap
          .timeline({
            defaults: { ease: 'none' },
            scrollTrigger: { trigger: sectionRef.current, start: 'top top', end: 'bottom top', scrub: 0.6 },
          })
          .to(ringWrapRef.current, { scale: 0.52, yPercent: 26, xPercent: 8, transformOrigin: '50% 40%' }, 0)
          .to(contentRef.current, { opacity: 0, y: -90 }, 0)
          .to(footRef.current, { opacity: 0, y: 30 }, 0);
      });
      mm.add('(max-width: 1023px)', () => {
        gsap
          .timeline({
            defaults: { ease: 'none' },
            scrollTrigger: { trigger: ringWrapRef.current, start: 'top 30%', end: 'bottom top', scrub: 0.6 },
          })
          .to(ringWrapRef.current, { scale: 0.7, opacity: 0.4 }, 0);
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="hero"
      ref={sectionRef}
      aria-label="Featured departments"
      className="hero relative isolate -mt-[66px] overflow-hidden pt-[66px]"
      style={{ '--accent': accent }}
    >
      <HeroParticles reducedMotion={reducedMotion} />
      {/* giant outlined wordmark blended into the bottom of the hero; the ring cards pass over it */}
      <svg
        className="hero-wordmark pointer-events-none absolute overflow-visible bottom-[-0.8vw] left-1/2 w-[62%] max-w-none -translate-x-1/2 select-none"
        viewBox="0 30 1000 172"
        aria-hidden
      >
        <text
          x="500"
          y="200"
          textAnchor="middle"
          fill="none"
          stroke="rgba(255,255,255,0.38)"
          strokeWidth="1.5"
          style={{ font: "800 318px 'Inter Tight', sans-serif", letterSpacing: '-0.075em' }}
        >
          nexora
        </text>
      </svg>
      <div className="container-x grid min-h-[calc(100svh-102px)] grid-cols-[minmax(0,1fr)] grid-rows-[1fr_auto] lg:min-h-[max(600px,calc(100svh-102px))]">
        <div className="relative grid grid-cols-[minmax(0,1fr)] items-center gap-2 pt-10 lg:static lg:min-h-[470px] lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:pt-4">
          <div ref={contentRef} className="relative z-10 min-h-[300px] sm:min-h-[340px] lg:min-h-[420px] lg:pb-6">
            <HeroContent index={index} />
          </div>
          {/* the ring dominates the hero; on desktop it extends under the copy and fades out there */}
          <div
            ref={ringWrapRef}
            className="relative h-[min(130vw,560px)] will-change-transform lg:absolute lg:[clip-path:inset(-40%_-40%_0_-40%)] lg:bottom-[88px] lg:left-[30%] lg:right-[-10%] lg:top-[78px] lg:h-auto"
          >
            <CircularCarousel ref={carouselRef} reducedMotion={reducedMotion} progressRef={progressRef} />
            {/* left side of the ring fades into the background behind the copy */}
            <div className="ring3d-fade pointer-events-none absolute inset-y-[-10%] left-[-2%] hidden w-[55%] lg:block" aria-hidden />
          </div>
        </div>

        <div ref={footRef} className="relative z-10 flex flex-col gap-5 pb-7 pt-4 lg:flex-row lg:items-end lg:gap-10 lg:pb-9">
          {/* six 4-second timer lines, one per department column */}
          <DepartmentSelector index={index} progressRef={progressRef} onSelect={(i) => carouselRef.current?.goTo(i)} />
          <p className="hidden shrink-0 items-center gap-3 text-[13px] text-white/55 lg:ml-auto lg:flex">
            <CursorGlyph />
            Drag the ring
          </p>
          <a href="#marquee" className="hidden shrink-0 items-center gap-3 text-[13px] text-white/55 transition-colors hover:text-white lg:flex">
            <span className="scroll-cue-track" aria-hidden />
            Scroll
          </a>
        </div>
      </div>
    </section>
  );
}
