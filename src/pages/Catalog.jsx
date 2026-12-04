import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown, RotateCcw, Search, SlidersHorizontal, Star } from 'lucide-react';
import SectionLabel from '../components/common/SectionLabel';
import ProductCard from '../components/common/ProductCard';
import EmptyState from '../components/common/EmptyState';
import { DEPARTMENTS } from '../data/departments';
import { CATALOG_BRANDS } from '../data/products';
import { fetchCatalog } from '../services/catalog';
import { EASE_OUT_EXPO } from '../animations/gsap';

const SORTS = [
  { id: 'newest', label: 'Newest first', fn: (a, b) => new Date(b.createdAt) - new Date(a.createdAt) },
  { id: 'price-asc', label: 'Price: low to high', fn: (a, b) => a.price - b.price },
  { id: 'price-desc', label: 'Price: high to low', fn: (a, b) => b.price - a.price },
  { id: 'rating', label: 'Top rated', fn: (a, b) => (b.rating ?? 0) - (a.rating ?? 0) },
];
const RATINGS = [4, 3, 2];
const CATEGORY_OPTIONS = [...DEPARTMENTS].sort((a, b) => a.name.localeCompare(b.name));
const EMPTY = { category: 'all', brand: 'all', min: '', max: '', rating: 0 };

function Group({ title, children }) {
  return (
    <fieldset className="border-b border-line py-6">
      <legend className="sr-only">{title}</legend>
      <p className="mb-3 text-[14px] font-bold" aria-hidden>
        {title}
      </p>
      {children}
    </fieldset>
  );
}

function Radio({ name, checked, onChange, children }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 py-1.5 text-[14px] text-pitch/80 hover:text-pitch">
      <input type="radio" name={name} checked={checked} onChange={onChange} className="h-4 w-4 accent-[#9333EA]" />
      {children}
    </label>
  );
}

function SortMenu({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const current = SORTS.find((s) => s.id === value);
  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => !ref.current?.contains(e.target) && setOpen(false);
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [open]);
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex h-11 items-center gap-2 whitespace-nowrap rounded-full border border-line px-4 text-[14px] font-semibold transition-colors hover:border-pitch"
      >
        {current.label}
        <ChevronDown size={16} className={`transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden />
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="absolute right-0 top-[52px] z-20 w-56 rounded-2xl border border-line bg-white p-1.5 shadow-[0_20px_50px_-25px_rgba(0,0,0,0.4)]"
          >
            {SORTS.map((s) => (
              <li key={s.id} role="option" aria-selected={s.id === value}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(s.id);
                    setOpen(false);
                  }}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-[14px] hover:bg-offwhite"
                >
                  {s.label}
                  {s.id === value && <Check size={16} className="text-purple" aria-hidden />}
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Catalog listing: /shop, /shop/:slug (category pre-selected) and /new-in (newest first). */
export default function Catalog() {
  const { slug } = useParams();
  const [params] = useSearchParams();
  const formId = useId();
  const { data: catalog = [], isPending } = useQuery({ queryKey: ['catalog'], queryFn: ({ signal }) => fetchCatalog({ signal }) });

  const initial = useMemo(() => {
    const brandParam = params.get('brand');
    const brand = CATALOG_BRANDS.find((b) => b.toLowerCase() === brandParam) || 'all';
    const category = DEPARTMENTS.some((d) => d.slug === slug) ? slug : 'all';
    return { ...EMPTY, category, brand };
  }, [slug, params]);

  const [draft, setDraft] = useState(initial);
  const [applied, setApplied] = useState(initial);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('newest');
  const [filtersOpen, setFiltersOpen] = useState(false); // mobile only

  // a new category route or brand link resets the filters to match it
  useEffect(() => {
    setDraft(initial);
    setApplied(initial);
  }, [initial]);

  const inCategory = useMemo(
    () => catalog.filter((p) => applied.category === 'all' || p.category === applied.category),
    [catalog, applied.category],
  );

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const min = Number(applied.min) || 0;
    const max = Number(applied.max) || Infinity;
    return inCategory
      .filter((p) => applied.brand === 'all' || p.brand === applied.brand)
      .filter((p) => p.price >= min && p.price <= max)
      .filter((p) => !applied.rating || (p.rating ?? 0) >= applied.rating)
      .filter((p) => !q || `${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(q))
      .sort(SORTS.find((s) => s.id === sort).fn);
  }, [inCategory, applied, query, sort]);

  const set = (key) => (value) => setDraft((d) => ({ ...d, [key]: value }));
  const reset = () => {
    setDraft(EMPTY);
    setApplied(EMPTY);
    setQuery('');
  };
  const apply = (e) => {
    e.preventDefault();
    setApplied(draft);
    setFiltersOpen(false);
  };

  return (
    <section className="container-x pb-28 pt-14 md:pt-20" aria-labelledby="catalog-heading">
      <SectionLabel>All collections</SectionLabel>
      <h1 id="catalog-heading" className="mt-5 text-[clamp(40px,5vw,80px)] font-bold leading-[0.98] tracking-[-0.045em]">
        Explore catalog
      </h1>

      <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <p className="text-[15px] text-muted" aria-live="polite">
          Showing <span className="tabular font-semibold text-pitch">{results.length}</span> of{' '}
          <span className="tabular font-semibold text-pitch">{inCategory.length}</span> premium electronics
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex h-11 w-full items-center gap-2.5 rounded-full border border-line px-4 transition-colors focus-within:border-pitch sm:w-[300px]">
            <Search size={17} className="text-muted" aria-hidden />
            <span className="sr-only">Search in catalog</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search in catalog"
              className="min-w-0 flex-1 bg-transparent text-[14px] outline-none placeholder:text-pitch/35"
            />
          </label>
          <SortMenu value={sort} onChange={setSort} />
          <button
            type="button"
            onClick={() => setFiltersOpen((o) => !o)}
            aria-expanded={filtersOpen}
            aria-controls={formId}
            className="flex h-11 items-center gap-2 rounded-full border border-line px-4 text-[14px] font-semibold lg:hidden"
          >
            <SlidersHorizontal size={16} className="text-purple" aria-hidden /> Filters
          </button>
        </div>
      </div>

      <hr className="mt-8 border-line" />

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(240px,1fr)_3fr]">
        {/* filters */}
        <form id={formId} onSubmit={apply} className={`${filtersOpen ? 'block' : 'hidden'} lg:block`} aria-label="Filters">
          <div className="flex items-center justify-between border-b border-line pb-4">
            <p className="flex items-center gap-2 text-[16px] font-bold">
              <SlidersHorizontal size={18} className="text-purple" aria-hidden /> Filters
            </p>
            <button type="button" onClick={reset} className="flex items-center gap-1.5 text-[13px] font-semibold text-muted transition-colors hover:text-pitch">
              <RotateCcw size={14} aria-hidden /> Reset
            </button>
          </div>

          <Group title="Category">
            <Radio name="category" checked={draft.category === 'all'} onChange={() => set('category')('all')}>
              All categories
            </Radio>
            {CATEGORY_OPTIONS.map((d) => (
              <Radio key={d.slug} name="category" checked={draft.category === d.slug} onChange={() => set('category')(d.slug)}>
                {d.name}
              </Radio>
            ))}
          </Group>

          <Group title="Brand">
            <Radio name="brand" checked={draft.brand === 'all'} onChange={() => set('brand')('all')}>
              All brands
            </Radio>
            {CATALOG_BRANDS.map((b) => (
              <Radio key={b} name="brand" checked={draft.brand === b} onChange={() => set('brand')(b)}>
                {b}
              </Radio>
            ))}
          </Group>

          <Group title="Price range (₹)">
            <div className="grid grid-cols-2 gap-3">
              {['min', 'max'].map((k) => (
                <label key={k}>
                  <span className="sr-only">{k === 'min' ? 'Minimum price' : 'Maximum price'}</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    min="0"
                    value={draft[k]}
                    onChange={(e) => set(k)(e.target.value)}
                    placeholder={k === 'min' ? 'Min' : 'Max'}
                    className="h-10 w-full rounded-xl border border-line px-3 text-[14px] outline-none transition-colors placeholder:text-pitch/35 focus:border-pitch"
                  />
                </label>
              ))}
            </div>
          </Group>

          <Group title="Customer rating">
            {RATINGS.map((r) => (
              <Radio key={r} name="rating" checked={draft.rating === r} onChange={() => set('rating')(r)}>
                <span className="flex items-center gap-1">
                  {r}
                  <Star size={13} className="fill-[#F5B301] text-[#F5B301]" aria-hidden /> & above
                </span>
              </Radio>
            ))}
          </Group>

          <button type="submit" className="mt-6 h-12 w-full rounded-full bg-purple text-[15px] font-semibold text-white transition-colors hover:bg-[#7e22ce]">
            Apply filters
          </button>
        </form>

        {/* results */}
        <div className="min-w-0">
          {isPending ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
              {Array.from({ length: 6 }, (_, i) => (
                <div key={i} className="skeleton aspect-[4/5] rounded-[24px]" />
              ))}
            </div>
          ) : results.length === 0 ? (
            <EmptyState title="No devices match these filters.">
              <button type="button" onClick={reset} className="font-semibold text-pitch underline underline-offset-4">
                Reset filters
              </button>
            </EmptyState>
          ) : (
            <motion.div layout className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {results.map((p, i) => (
                  <motion.div
                    key={p.id}
                    layout
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0, transition: { duration: 0.5, delay: Math.min(i, 8) * 0.05, ease: EASE_OUT_EXPO } }}
                    exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.2 } }}
                  >
                    <ProductCard product={p} badge={p.justLanded ? 'New In' : undefined} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
