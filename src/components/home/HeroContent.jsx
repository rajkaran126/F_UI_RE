import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { DEPARTMENTS, DEPARTMENT_COUNT } from '../../data/departments';
import { ROUTES } from '../../constants/routes';
import { pad2 } from '../../utils/format';
import { EASE_OUT_EXPO } from '../../animations/gsap';

const group = {
  initial: {},
  animate: { transition: { staggerChildren: 0.09, delayChildren: 0.22 } },
  exit: { transition: { staggerChildren: 0.03 } },
};
const line = {
  initial: { opacity: 0, y: 36 },
  animate: { opacity: 1, y: 0, transition: { duration: 1.05, ease: EASE_OUT_EXPO } },
  exit: { opacity: 0, y: -28, transition: { duration: 0.45, ease: [0.4, 0, 1, 1] } },
};

/** Left-hand editorial copy, cross-faded in lockstep with the ring. */
export default function HeroContent({ index }) {
  const d = DEPARTMENTS[index];
  return (
    <div className="grid" aria-live="polite" aria-atomic="true">
      <AnimatePresence initial={false}>
        <motion.div key={d.id} variants={group} initial="initial" animate="animate" exit="exit" className="[grid-area:1/1]">
          <motion.p variants={line} className="section-label tabular flex items-center gap-2.5 !text-[10.5px] !tracking-[0.2em] text-white/60">
            <span className="text-white">{pad2(index + 1)}</span>
            <span>/ {pad2(DEPARTMENT_COUNT)}</span>
            <span className="h-px w-8 bg-white/30" aria-hidden />
            <span style={{ color: 'var(--accent)' }} className="transition-colors duration-700">
              {d.name}
            </span>
          </motion.p>
          <h1 className="mt-6 text-[clamp(40px,5.3vw,94px)] font-bold leading-[0.95] tracking-[-0.045em] text-white">
            <motion.span variants={line} className="block">
              {d.headline}
            </motion.span>
            <motion.span variants={line} className="serif-italic block pr-2 font-normal text-white/95">
              {d.italic}
            </motion.span>
          </h1>
          <motion.p variants={line} className="mt-5 max-w-[380px] text-[15px] leading-relaxed sm:text-[16px] lg:mt-6 text-white/55">
            {d.description}
          </motion.p>
          <motion.div variants={line} className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-4 lg:mt-9">
            <Link
              to={ROUTES.category(d.slug)}
              className="group inline-flex h-12 items-center gap-3 rounded-full bg-white pl-6 pr-1.5 text-[15px] font-bold text-pitch transition-colors hover:bg-offwhite"
            >
              {d.cta}
              {/* circular button in the department colour with a white arrow */}
              <span
                className="grid h-9 w-9 place-items-center rounded-full text-white transition-[transform,background-color] duration-500 ease-out-expo group-hover:translate-x-0.5"
                style={{ background: 'var(--accent)' }}
                aria-hidden
              >
                <ArrowRight size={17} strokeWidth={2.4} />
              </span>
            </Link>
            <Link
              to={ROUTES.shop}
              className="text-[15px] text-white/70 underline decoration-white/25 underline-offset-[6px] transition-colors hover:text-white hover:decoration-white"
            >
              Browse all {DEPARTMENT_COUNT} categories
            </Link>
          </motion.div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
