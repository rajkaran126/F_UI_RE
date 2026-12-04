import { useLayoutEffect, useRef } from 'react';
import { gsap } from '../../animations/gsap';
import CircularCarousel from './CircularCarousel';
import HeroContent from './HeroContent';
import DepartmentSelector from './DepartmentSelector';
import HeroParticles from './HeroParticles';
import { DEPARTMENTS } from '../../data/departments';
import { useUiStore } from '../../store/useUiStore';
import { useReducedMotion } from '../../hooks/useMediaQuery';

const HEADER_H = 66;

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
      const rect = sectionRef.current?.getBoundingClientRect();
      setOverHero(Boolean(rect && rect.bottom > HEADER_H + 1));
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
      <div className="container-x grid min-h-[calc(100svh-102px)] grid-rows-[1fr_auto] lg:min-h-[max(660px,calc(100svh-102px))]">
        <div className="grid items-center gap-2 pt-10 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-4 lg:pt-6">
          <div ref={contentRef} className="relative z-10 min-h-[300px] sm:min-h-[340px] lg:min-h-[440px] lg:pb-10">
            <HeroContent index={index} />
          </div>
          <div ref={ringWrapRef} className="relative h-[min(92vw,440px)] will-change-transform lg:h-[min(64vh,640px)]">
            <CircularCarousel ref={carouselRef} reducedMotion={reducedMotion} progressRef={progressRef} />
          </div>
        </div>

        <div ref={footRef} className="relative z-10 grid items-center gap-4 pb-7 pt-4 lg:grid-cols-[1fr_auto_1fr] lg:pb-9">
          <span className="hidden lg:block" aria-hidden />
          <div className="min-w-0">
            {/* 4-second auto-advance timer */}
            <div className="relative mx-auto mb-3 h-px w-full max-w-[560px] overflow-hidden bg-white/15" aria-hidden>
              <div ref={progressRef} className="h-full w-full origin-left bg-gradient-to-r from-white/40 to-white/90" style={{ transform: 'scaleX(0)' }} />
            </div>
            <DepartmentSelector index={index} onSelect={(i) => carouselRef.current?.goTo(i)} />
          </div>
          <a
            href="#marquee"
            className="hidden items-center justify-end gap-3 text-[13px] text-white/55 transition-colors hover:text-white lg:flex"
          >
            Scroll to explore
            <span className="scroll-cue-track" aria-hidden />
          </a>
        </div>
      </div>
    </section>
  );
}
