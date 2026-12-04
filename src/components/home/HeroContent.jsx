import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Button from '../common/Button';
import { DEPARTMENTS, DEPARTMENT_COUNT } from '../../data/departments';
import { ROUTES } from '../../constants/routes';
import { pad2 } from '../../utils/format';
import { EASE_OUT_EXPO } from '../../animations/gsap';

const group = {
  initial: {},
  animate: { transition: { staggerChildren: 0.07, delayChildren: 0.18 } },
  exit: { transition: { staggerChildren: 0.03 } },
};
const line = {
  initial: { opacity: 0, y: 36 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE_OUT_EXPO } },
  exit: { opacity: 0, y: -28, transition: { duration: 0.35, ease: [0.4, 0, 1, 1] } },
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
          <h1 className="mt-6 text-[clamp(46px,6.3vw,112px)] font-bold leading-[0.95] tracking-[-0.045em] text-white">
            <motion.span variants={line} className="block">
              {d.headline}
            </motion.span>
            <motion.span variants={line} className="serif-italic block pr-2 font-normal text-white/95">
              {d.italic}
            </motion.span>
          </h1>
          <motion.p variants={line} className="mt-5 max-w-[400px] text-[16px] leading-relaxed sm:text-[18px] lg:mt-7 text-white/55">
            {d.description}
          </motion.p>
          <motion.div variants={line} className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-4 lg:mt-9">
            <Button to={ROUTES.category(d.slug)} variant="light" arrowColor="var(--accent)">
              {d.cta}
            </Button>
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
