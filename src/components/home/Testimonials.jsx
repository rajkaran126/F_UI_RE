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
                  className="flex w-full items-center gap-4 py-2 pr-4 text-left lg:py-3"
                >
                  <span
                    className={`grid h-11 w-11 shrink-0 place-items-center rounded-full text-[15px] font-bold transition-colors duration-300 ${
                      selected ? 'bg-pitch text-white' : 'bg-line text-muted'
                    }`}
                    aria-hidden
                  >
                    {t.initial}
                  </span>
                  <span className={`whitespace-nowrap text-[16px] font-bold transition-colors duration-300 ${selected ? 'text-pitch' : 'text-muted'}`}>
                    {t.name}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <figure className="relative" aria-live="polite">
          {/* quotation mark sits above the review */}
          <span className="quote-font block select-none text-[96px] leading-[0.75] text-purple md:text-[120px]" aria-hidden>
            “
          </span>
          <div className="grid min-h-[260px] md:min-h-[280px]">
          <AnimatePresence initial={false}>
            <motion.div
              key={active.id}
              className="relative pt-4 [grid-area:1/1] md:pt-6"
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.7, delay: 0.15, ease: EASE_OUT_EXPO } }}
              exit={{ opacity: 0, y: -16, transition: { duration: 0.3 } }}
            >
              <blockquote className="review-font max-w-[980px] pr-0 text-[clamp(26px,3vw,48px)] font-extrabold leading-[1.15] tracking-[-0.035em] ">
                {active.review}
              </blockquote>
              <figcaption className="mt-8 text-[15px] text-muted">
                — <span className="font-bold text-pitch">{active.name}</span>, bought {active.product}
              </figcaption>
            </motion.div>
          </AnimatePresence>
          </div>
        </figure>
      </div>
    </section>
  );
}
