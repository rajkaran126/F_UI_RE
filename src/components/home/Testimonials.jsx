import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import SectionLabel from '../common/SectionLabel';
import { DEFAULT_TESTIMONIAL } from '../../data/content';
import { fetchTestimonials } from '../../services/content';
import { EASE_OUT_EXPO } from '../../animations/gsap';

export default function Testimonials() {
  const { data: items = [] } = useQuery({ queryKey: ['testimonials'], queryFn: fetchTestimonials });
  const [activeId, setActiveId] = useState(DEFAULT_TESTIMONIAL);
  const active = items.find((t) => t.id === activeId) || items[0];
  if (!active) return null;

  return (
    <section aria-labelledby="customers-heading" className="container-x pb-28 md:pb-36">
      <hr className="mb-16 border-line md:mb-24" />
      <SectionLabel>
        <span id="customers-heading">Customers</span>
      </SectionLabel>
      <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-[minmax(240px,1fr)_2.6fr] lg:gap-20">
        <ul className="hide-scrollbar -mx-[var(--gutter)] flex gap-2 overflow-x-auto px-[var(--gutter)] lg:mx-0 lg:flex-col lg:gap-1 lg:overflow-visible lg:px-0" aria-label="Choose a customer">
          {items.map((t) => {
            const selected = t.id === active.id;
            return (
              <li key={t.id} className="shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveId(t.id)}
                  aria-pressed={selected}
                  className={`group relative flex w-full items-center gap-4 rounded-full py-2 pl-2 pr-6 text-left transition-colors duration-500 lg:rounded-2xl lg:py-3 ${
                    selected ? 'bg-offwhite' : 'hover:bg-offwhite/70'
                  }`}
                >
                  <span
                    className={`grid h-11 w-11 shrink-0 place-items-center rounded-full text-[15px] font-bold transition-colors duration-500 ${
                      selected ? 'bg-pitch text-white' : 'bg-line text-pitch'
                    }`}
                    aria-hidden
                  >
                    {t.initial}
                  </span>
                  <span className={`whitespace-nowrap text-[16px] font-bold ${selected ? 'text-pitch' : 'text-muted'}`}>{t.name}</span>
                  <span
                    className={`ml-auto hidden h-2 w-2 rounded-full bg-purple transition-transform duration-500 lg:block ${selected ? 'scale-100' : 'scale-0'}`}
                    aria-hidden
                  />
                </button>
              </li>
            );
          })}
        </ul>

        <figure className="relative grid min-h-[340px] md:min-h-[380px]" aria-live="polite">
          <span className="serif-italic pointer-events-none absolute -left-2 -top-10 select-none text-[160px] leading-none text-purple md:-top-14 md:text-[220px]" aria-hidden>
            “
          </span>
          <AnimatePresence initial={false}>
            <motion.div
              key={active.id}
              className="relative pt-16 [grid-area:1/1] md:pt-24"
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.7, delay: 0.15, ease: EASE_OUT_EXPO } }}
              exit={{ opacity: 0, y: -16, transition: { duration: 0.3 } }}
            >
              <blockquote className="max-w-[980px] text-[clamp(26px,3vw,48px)] font-bold leading-[1.15] tracking-[-0.03em]">
                {active.review}
              </blockquote>
              <figcaption className="mt-8 text-[15px] text-muted">
                — <span className="font-bold text-pitch">{active.name}</span>, bought {active.product}
              </figcaption>
            </motion.div>
          </AnimatePresence>
        </figure>
      </div>
    </section>
  );
}
