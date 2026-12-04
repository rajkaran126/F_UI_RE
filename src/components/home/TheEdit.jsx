import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import SectionLabel from '../common/SectionLabel';
import EmptyState from '../common/EmptyState';
import Magnetic from '../common/Magnetic';
import ProductCard from '../common/ProductCard';
import { COLLECTIONS } from '../../data/content';
import { fetchCollection } from '../../services/catalog';
import { EASE_OUT_EXPO } from '../../animations/gsap';

function Tabs({ active, onChange, idBase }) {
  const onKeyDown = (e) => {
    const i = COLLECTIONS.findIndex((c) => c.id === active);
    const next = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : null;
    if (next === null) return;
    e.preventDefault();
    const c = COLLECTIONS[(next + COLLECTIONS.length) % COLLECTIONS.length];
    onChange(c.id);
    document.getElementById(`${idBase}-tab-${c.id}`)?.focus();
  };
  return (
    <div role="tablist" aria-label="Collections" onKeyDown={onKeyDown} className="relative inline-flex self-start rounded-full border border-line bg-white p-1 lg:self-auto">
      {COLLECTIONS.map((c) => {
        const selected = c.id === active;
        return (
          <button
            key={c.id}
            id={`${idBase}-tab-${c.id}`}
            role="tab"
            type="button"
            aria-selected={selected}
            aria-controls={`${idBase}-panel`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(c.id)}
            className={`relative h-10 whitespace-nowrap rounded-full px-5 text-[14px] font-semibold transition-colors duration-500 ${
              selected ? 'text-white' : 'text-pitch/70 hover:text-pitch'
            }`}
          >
            {selected && (
              <motion.span
                layoutId={`${idBase}-pill`}
                className="absolute inset-0 -z-0 rounded-full bg-pitch"
                transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
              />
            )}
            <span className="relative">{c.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function CollectionBody({ id, badge }) {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['collection', id],
    queryFn: ({ signal }) => fetchCollection(id, { signal }),
  });
  if (isPending) {
    return (
      <div className="grid grid-cols-2 gap-5 lg:grid-cols-4" aria-busy="true" aria-label="Loading products">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i}>
            <div className="skeleton aspect-[4/5] rounded-[18px]" />
            <div className="skeleton mt-4 h-4 w-2/3 rounded" />
          </div>
        ))}
      </div>
    );
  }
  if (isError) {
    return (
      <EmptyState title="Couldn’t load this collection.">
        <button type="button" onClick={() => refetch()} className="font-bold text-pitch underline underline-offset-4">
          Try again
        </button>
      </EmptyState>
    );
  }
  if (!data?.length) return <EmptyState title="Nothing here yet." />;
  // cards enter one by one, left to right
  return (
    <motion.div
      className="grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4"
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.2 }}
      variants={{ show: { transition: { staggerChildren: 0.12 } } }}
    >
      {data.map((p) => (
        <motion.div
          key={p.id}
          variants={{
            hidden: { opacity: 0, y: 34 },
            show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE_OUT_EXPO } },
          }}
        >
          <ProductCard product={p} badge={badge} swapOnHover />
        </motion.div>
      ))}
    </motion.div>
  );
}

export default function TheEdit() {
  const [active, setActive] = useState(COLLECTIONS[0].id);
  const idBase = useId().replace(/:/g, '');
  const collection = COLLECTIONS.find((c) => c.id === active);

  return (
    <section aria-labelledby="edit-heading" className="container-x pb-24 md:pb-32">
      <hr className="mb-20 border-line md:mb-28" />
      <SectionLabel>The Edit</SectionLabel>
      <div className="mt-5 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <h2 id="edit-heading" className="text-[clamp(40px,5.2vw,88px)] font-bold leading-[0.98] tracking-[-0.045em]">
          What people are <span className="serif-italic font-normal">actually</span> buying.
        </h2>
        <Tabs active={active} onChange={setActive} idBase={idBase} />
      </div>

      <div id={`${idBase}-panel`} role="tabpanel" aria-labelledby={`${idBase}-tab-${active}`} className="mt-12 md:mt-14">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
          >
            <CollectionBody id={active} badge={collection.badge} />
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-12 flex justify-center">
        <Magnetic strength={14}>
          <Link
            to={collection.to}
            className="group inline-flex h-11 min-w-[220px] items-center justify-between gap-8 rounded-full border border-pitch bg-white pl-5 pr-1.5 text-[14px] font-semibold text-pitch transition-colors hover:bg-offwhite"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={collection.cta}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
              >
                {collection.cta}
              </motion.span>
            </AnimatePresence>
            <span className="grid h-8 w-8 place-items-center rounded-full bg-pitch text-white">
              <ArrowRight size={16} aria-hidden className="transition-transform duration-500 ease-out-expo group-hover:translate-x-0.5" />
            </span>
          </Link>
        </Magnetic>
      </div>
    </section>
  );
}
