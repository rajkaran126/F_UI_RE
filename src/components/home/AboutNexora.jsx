import { useLayoutEffect, useRef } from 'react';
import { gsap } from '../../animations/gsap';
import SectionLabel from '../common/SectionLabel';
import InformationBlocks from './InformationBlocks';
import { ABOUT } from '../../data/content';
import { useReducedMotion } from '../../hooks/useMediaQuery';

/** Statement whose words darken from light gray to black, linked to scroll (reversible). */
export default function AboutNexora() {
  const textRef = useRef(null);
  const reduced = useReducedMotion();
  const words = ABOUT.statement.split(' ');

  useLayoutEffect(() => {
    if (reduced) return undefined;
    const ctx = gsap.context(() => {
      const spans = textRef.current.querySelectorAll('[data-word]');
      gsap.fromTo(
        spans,
        { color: '#d4d4d8' },
        {
          color: '#0a0a0a',
          ease: 'none',
          stagger: 0.1,
          scrollTrigger: { trigger: textRef.current, start: 'top 82%', end: 'bottom 42%', scrub: true },
        },
      );
    }, textRef);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section aria-labelledby="about-heading" className="container-x py-20 md:py-28">
      <SectionLabel>{ABOUT.label}</SectionLabel>
      <div className="mt-10 grid gap-8 md:mt-14 lg:grid-cols-[minmax(160px,1fr)_3fr] lg:gap-16">
        <span className="hidden lg:block" aria-hidden />
        <div>
          <h2
            id="about-heading"
            ref={textRef}
            aria-label={ABOUT.statement}
            className="max-w-[1080px] text-[clamp(30px,3.6vw,60px)] font-bold leading-[1.12] tracking-[-0.035em] text-pitch"
          >
            {words.map((w, i) => (
              <span key={i} data-word aria-hidden>
                {w}
                {i < words.length - 1 ? ' ' : ''}
              </span>
            ))}
          </h2>
          <InformationBlocks />
        </div>
      </div>
    </section>
  );
}
