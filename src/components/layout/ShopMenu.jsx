import { useLayoutEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import Icon from '../common/Icon';
import ProductImage from '../common/ProductImage';
import { DEPARTMENTS, DEPARTMENT_COUNT } from '../../data/departments';
import { ROUTES } from '../../constants/routes';
import { pad2 } from '../../utils/format';
import { EASE_OUT_EXPO } from '../../animations/gsap';

const PANEL_W = 640; // 3:2 box
const PANEL_H = Math.round((PANEL_W * 2) / 3);

/**
 * Mega-menu under "Shop": a 3:2 box anchored under the Shop link.
 * Categories in one column (icon, name, tagline); next to them the same image
 * the hero ring uses for the hovered category, on white, without a border.
 */
export default function ShopMenu({ open, onClose, onEnter, onLeave, id, anchorRef }) {
  const [hover, setHover] = useState(0);
  const [left, setLeft] = useState(200);
  const d = DEPARTMENTS[hover];

  // start the box a couple of letters into the "Shop" label
  useLayoutEffect(() => {
    if (!open || !anchorRef?.current) return;
    const r = anchorRef.current.getBoundingClientRect();
    setLeft(Math.max(16, Math.min(r.left + 16, window.innerWidth - PANEL_W - 16)));
  }, [open, anchorRef]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          id={id}
          role="region"
          aria-label="Shop by category"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8, transition: { duration: 0.2 } }}
          transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
          onMouseEnter={onEnter}
          onMouseLeave={onLeave}
          onKeyDown={(e) => e.key === 'Escape' && onClose()}
          className="fixed z-50 hidden pt-2 lg:block"
          style={{ left, top: anchorRef?.current ? anchorRef.current.getBoundingClientRect().bottom + 10 : 100 }}
        >
          <div
            className="grid grid-cols-[1.1fr_1fr] gap-2 overflow-hidden rounded-[24px] border border-line bg-white p-2 text-pitch shadow-[0_40px_80px_-40px_rgba(0,0,0,0.55)]"
            style={{ width: PANEL_W, height: PANEL_H }}
          >
            <div className="flex min-w-0 flex-col px-3 py-3">
              <p className="px-2 text-[12px] font-semibold uppercase tracking-[0.2em] text-[#A855F7]">Categories</p>
              <ul className="mt-2 flex flex-1 flex-col justify-between">
                {DEPARTMENTS.map((dept, i) => (
                  <li key={dept.id}>
                    <Link
                      to={ROUTES.category(dept.slug)}
                      onMouseEnter={() => setHover(i)}
                      onFocus={() => setHover(i)}
                      onClick={onClose}
                      className="flex items-center gap-3 rounded-xl px-2 py-1.5 transition-colors duration-300"
                      style={{ background: hover === i ? `${dept.accent}14` : 'transparent' }}
                    >
                      {/* each category in its own product colour (same as the hero) */}
                      <span
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border transition-colors duration-300"
                        style={
                          hover === i
                            ? { background: dept.accent, borderColor: dept.accent, color: '#fff' }
                            : { borderColor: `${dept.accent}55`, color: dept.accent }
                        }
                      >
                        <Icon name={dept.icon} size={17} strokeWidth={1.6} />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[14px] font-bold leading-tight" style={{ color: hover === i ? dept.accent : undefined }}>
                          {dept.name}
                        </span>
                        <span className="block truncate text-[12px] leading-snug text-muted">{dept.menuTagline}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              to={ROUTES.category(d.slug)}
              onClick={onClose}
              className="group relative isolate block overflow-hidden rounded-[18px] transition-colors duration-500"
              style={{ background: `${d.accent}0f` }}
              aria-label={`Browse ${d.name}`}
            >
              <AnimatePresence initial={false}>
                <motion.div
                  key={d.id}
                  className="absolute inset-0 -z-10"
                  initial={{ opacity: 0, scale: 1.05 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
                >
                  {/* same image as this category's hero card */}
                  <ProductImage src={d.heroImage} photo={d.heroPhoto} alt="" className="block h-full w-full" imgClassName="zoom-img h-full w-full object-contain p-[10%]" />
                </motion.div>
              </AnimatePresence>
              <div className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-gradient-to-t from-white via-white/80 to-transparent" aria-hidden />
              <div className="absolute bottom-4 left-4 right-4">
                <p className="tabular text-[12px] font-semibold" style={{ color: d.accent }}>
                  {pad2(hover + 1)} / {pad2(DEPARTMENT_COUNT)}
                </p>
                <p className="mt-0.5 text-[20px] font-bold leading-tight tracking-[-0.02em]">{d.name}</p>
                <p className="mt-1 inline-flex items-center gap-1.5 text-[13px] font-semibold" style={{ color: d.accent }}>
                  Browse collection
                  <ArrowRight size={15} className="transition-transform duration-500 ease-out-expo group-hover:translate-x-1" aria-hidden />
                </p>
              </div>
            </Link>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
