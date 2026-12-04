import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import Icon from '../common/Icon';
import ProductImage from '../common/ProductImage';
import { DEPARTMENTS, DEPARTMENT_COUNT } from '../../data/departments';
import { ROUTES } from '../../constants/routes';
import { pad2 } from '../../utils/format';
import { EASE_OUT_EXPO } from '../../animations/gsap';

/**
 * Mega-menu under "Shop": categories (icon, name, tagline) on the left two-thirds,
 * the hovered category's image on the right third with its number and a browse link.
 */
export default function ShopMenu({ open, onClose, onEnter, onLeave, id }) {
  const [hover, setHover] = useState(0);
  const d = DEPARTMENTS[hover];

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
          className="absolute left-0 right-0 top-full z-50 hidden pt-2 lg:block"
        >
          <div className="container-x">
            <div className="grid h-[min(420px,calc(100svh-210px))] min-h-[340px] grid-cols-[2fr_1fr] gap-3 overflow-hidden rounded-[26px] border border-line bg-white p-3 text-pitch shadow-[0_40px_80px_-40px_rgba(0,0,0,0.55)]">
              <div className="flex min-w-0 flex-col px-5 py-4">
                <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-[#A855F7]">Categories</p>
                <ul className="mt-4 grid flex-1 grid-cols-2 content-between gap-x-6 gap-y-1">
                  {DEPARTMENTS.map((dept, i) => (
                    <li key={dept.id}>
                      <Link
                        to={ROUTES.category(dept.slug)}
                        onMouseEnter={() => setHover(i)}
                        onFocus={() => setHover(i)}
                        onClick={onClose}
                        className={`flex items-start gap-4 rounded-2xl p-3 transition-colors duration-300 ${hover === i ? 'bg-offwhite' : ''}`}
                      >
                        <span
                          className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl border transition-colors duration-300 ${
                            hover === i ? 'border-pitch bg-pitch text-white' : 'border-line text-pitch'
                          }`}
                        >
                          <Icon name={dept.icon} size={20} strokeWidth={1.6} />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[16px] font-bold tracking-[-0.01em]">{dept.name}</span>
                          <span className="mt-0.5 block text-[13px] leading-snug text-muted">{dept.menuTagline}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                to={ROUTES.category(d.slug)}
                onClick={onClose}
                className="group relative isolate block overflow-hidden rounded-[20px] bg-deep text-white"
                aria-label={`Browse ${d.name}`}
              >
                <AnimatePresence initial={false}>
                  <motion.div
                    key={d.id}
                    className="absolute inset-0 -z-10"
                    initial={{ opacity: 0, scale: 1.06 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
                  >
                    <ProductImage
                      src={d.departmentImage}
                      photo={d.departmentPhoto}
                      fallbackExt="jpg"
                      alt=""
                      className="block h-full w-full"
                      imgClassName="zoom-img h-full w-full object-cover"
                    />
                  </motion.div>
                </AnimatePresence>
                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/25 to-transparent" aria-hidden />
                <div className="absolute bottom-5 left-5 right-5">
                  <p className="tabular text-[12px] font-semibold text-white/60">
                    {pad2(hover + 1)} / {pad2(DEPARTMENT_COUNT)}
                  </p>
                  <p className="mt-1 text-[24px] font-bold leading-tight tracking-[-0.02em]">{d.name}</p>
                  <p className="mt-2 inline-flex items-center gap-2 text-[14px] font-semibold text-white/85">
                    Browse collection
                    <ArrowRight size={16} className="transition-transform duration-500 ease-out-expo group-hover:translate-x-1" aria-hidden />
                  </p>
                </div>
              </Link>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
