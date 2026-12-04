import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { ChevronDown, Heart, Menu, Search, ShoppingBag, X } from 'lucide-react';
import ShopMenu from './ShopMenu';
import Logo from '../common/Logo';
import { PRIMARY_NAV, ROUTES } from '../../constants/routes';
import { useUiStore } from '../../store/useUiStore';
import { selectCartCount, selectWishlistCount, useShopStore } from '../../store/useShopStore';
import { useDebounce } from '../../hooks/useDebounce';
import { searchProducts } from '../../services/catalog';
import { EASE_OUT_EXPO } from '../../animations/gsap';

function CountBadge({ count, label }) {
  if (!count) return null;
  return (
    <span className="badge tabular" aria-label={`${count} ${label}`}>
      {count > 99 ? '99+' : count}
    </span>
  );
}

function IconLink({ to, label, count, children }) {
  return (
    <Link to={to} aria-label={label} className="relative grid h-10 w-10 place-items-center rounded-full" style={{ color: 'var(--nav-fg)' }}>
      {children}
      <CountBadge count={count} label={label.toLowerCase()} />
    </Link>
  );
}

/** Search field with "/" shortcut and debounced suggestions. */
function SearchBox({ inputRef, onFocusChange, compact = false, onNavigate }) {
  const [value, setValue] = useState('');
  const [open, setOpen] = useState(false);
  const listId = useId();
  const navigate = useNavigate();
  const q = useDebounce(value.trim(), 220);
  const { data = [], isFetching } = useQuery({
    queryKey: ['search', q],
    queryFn: ({ signal }) => searchProducts(q, { signal }),
    enabled: q.length >= 2,
  });

  const submit = (e) => {
    e.preventDefault();
    if (!value.trim()) return;
    setOpen(false);
    inputRef.current?.blur();
    navigate(`${ROUTES.search}?q=${encodeURIComponent(value.trim())}`);
    onNavigate?.();
  };

  const showPanel = open && q.length >= 2;

  return (
    <form role="search" onSubmit={submit} className={`relative ${compact ? 'w-full' : 'w-full max-w-[420px]'}`}>
      <label htmlFor={`${listId}-input`} className="sr-only">
        Search products
      </label>
      <div
        className="flex h-10 items-center gap-2.5 rounded-full border px-4"
        style={{ borderColor: 'var(--nav-border)', background: 'var(--nav-field)', color: 'var(--nav-fg)' }}
      >
        <Search size={16} aria-hidden style={{ color: 'var(--nav-muted)' }} />
        <input
          ref={inputRef}
          id={`${listId}-input`}
          type="search"
          autoComplete="off"
          value={value}
          placeholder="Search phones, laptops, audio…"
          onChange={(e) => {
            setValue(e.target.value);
            setOpen(true);
          }}
          onFocus={() => {
            setOpen(true);
            onFocusChange?.(true);
          }}
          onBlur={() => {
            setTimeout(() => setOpen(false), 150);
            onFocusChange?.(false);
          }}
          onKeyDown={(e) => e.key === 'Escape' && e.currentTarget.blur()}
          role="combobox"
          aria-expanded={showPanel}
          aria-controls={`${listId}-list`}
          aria-autocomplete="list"
          className="min-w-0 flex-1 bg-transparent text-[14px] outline-none placeholder:text-[color:var(--nav-muted)] [&::-webkit-search-cancel-button]:hidden"
        />
        {!compact && (
          <kbd
            className="grid h-[22px] min-w-[22px] place-items-center rounded-md border px-1.5 font-sans text-[12px] leading-none"
            style={{ borderColor: 'var(--nav-border)', color: 'var(--nav-muted)' }}
            aria-hidden
          >
            /
          </kbd>
        )}
      </div>
      <AnimatePresence>
        {showPanel && (
          <motion.ul
            id={`${listId}-list`}
            role="listbox"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
            className="absolute left-0 right-0 top-12 z-10 overflow-hidden rounded-2xl border border-line bg-white p-2 text-pitch shadow-[0_20px_60px_-30px_rgba(0,0,0,0.35)]"
          >
            {isFetching && <li className="px-3 py-2.5 text-sm text-muted">Searching…</li>}
            {!isFetching && data.length === 0 && (
              <li className="px-3 py-2.5 text-sm text-muted">No products match “{q}” yet.</li>
            )}
            {data.map((p) => (
              <li key={p.id} role="option" aria-selected="false">
                <Link
                  to={`${ROUTES.shop}/${p.category}/${p.slug}`}
                  onClick={onNavigate}
                  className="flex justify-between rounded-xl px-3 py-2.5 text-sm hover:bg-offwhite"
                >
                  <span className="font-bold">{p.name}</span>
                  <span className="text-muted">{p.brand}</span>
                </Link>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </form>
  );
}

function MobileDrawer({ open, onClose }) {
  const panelRef = useRef(null);
  const searchRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab' && panelRef.current) {
        const f = panelRef.current.querySelectorAll('a,button,input');
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    requestAnimationFrame(() => panelRef.current?.querySelector('button')?.focus());
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[60] lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <button type="button" aria-label="Close menu" tabIndex={-1} onClick={onClose} className="absolute inset-0 bg-black/50" />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
            className="nav-shell absolute right-0 top-0 flex h-full w-[min(88vw,380px)] flex-col bg-white px-6 pb-8 pt-5"
            data-solid="true"
          >
            <div className="relative flex items-center justify-between">
              <Logo />
              <button type="button" onClick={onClose} aria-label="Close menu" className="grid h-10 w-10 place-items-center rounded-full">
                <X size={22} />
              </button>
            </div>
            <div className="relative mt-8">
              <SearchBox inputRef={searchRef} compact onNavigate={onClose} />
            </div>
            <nav aria-label="Mobile" className="relative mt-8 flex flex-col">
              {PRIMARY_NAV.map((item, i) => (
                <motion.div
                  key={item.to}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.12 + i * 0.05, duration: 0.5, ease: EASE_OUT_EXPO }}
                >
                  <NavLink to={item.to} onClick={onClose} className="block border-b border-line py-4 text-3xl font-bold tracking-[-0.02em]">
                    {item.label}
                  </NavLink>
                </motion.div>
              ))}
            </nav>
            <Link
              to={ROUTES.signIn}
              onClick={onClose}
              className="relative mt-auto grid h-12 place-items-center rounded-full bg-pitch text-[15px] font-bold text-white"
            >
              Sign In
            </Link>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function Navbar() {
  const { pathname } = useLocation();
  const overHero = useUiStore((s) => s.overHero);
  const cartCount = useShopStore(selectCartCount);
  const wishCount = useShopStore(selectWishlistCount);
  const user = useShopStore((st) => st.user);
  const [drawer, setDrawer] = useState(false);
  const searchRef = useRef(null);
  const [shopOpen, setShopOpen] = useState(false);
  const closeTimer = useRef(0);
  const shopRef = useRef(null);
  const openShop = () => {
    clearTimeout(closeTimer.current);
    setShopOpen(true);
  };
  const scheduleClose = () => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setShopOpen(false), 160);
  };
  useEffect(() => () => clearTimeout(closeTimer.current), []);
  useEffect(() => setShopOpen(false), [pathname]);

  // Transparent while the hero sits under the bar (hover changes nothing there);
  // the white layer rises from the bottom once the page scrolls past the hero.
  const solid = !(pathname === ROUTES.home && overHero);

  // "/" focuses search from anywhere (but never steals it from a text field)
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target;
      if (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName)) return;
      e.preventDefault();
      if (window.matchMedia('(min-width: 1024px)').matches) searchRef.current?.focus();
      else setDrawer(true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const closeDrawer = useCallback(() => setDrawer(false), []);

  return (
    <>
      <nav
        aria-label="Primary"
        className="nav-shell"
        data-solid={solid}
      >
        <div className="container-x relative grid h-[63px] grid-cols-[auto_1fr] items-center gap-6 lg:grid-cols-2">
          {/* left half */}
          <div className="flex items-center gap-9 xl:gap-11">
            <Link to={ROUTES.home} className="brand shrink-0" aria-label="Nexora home">
              <Logo />
            </Link>
            <ul className="hidden items-center gap-7 lg:flex xl:gap-9">
              {PRIMARY_NAV.map((item) =>
                item.label === 'Shop' ? (
                  <li key={item.to} ref={shopRef} className="flex items-center gap-1" onMouseEnter={openShop} onMouseLeave={scheduleClose}>
                    <NavLink to={item.to} className="nav-link whitespace-nowrap">
                      {item.label}
                    </NavLink>
                    {/* down arrow: hover or click opens the categories panel */}
                    <button
                      type="button"
                      aria-label="Show categories"
                      aria-expanded={shopOpen}
                      aria-controls="shop-menu"
                      onClick={() => setShopOpen((o) => !o)}
                      className="grid h-7 w-6 place-items-center rounded-md"
                      style={{ color: 'var(--nav-fg)' }}
                    >
                      <ChevronDown size={16} strokeWidth={2} className={`transition-transform duration-300 ${shopOpen ? 'rotate-180' : ''}`} />
                    </button>
                  </li>
                ) : (
                  <li key={item.to}>
                    <NavLink to={item.to} className="nav-link whitespace-nowrap">
                      {item.label}
                    </NavLink>
                  </li>
                ),
              )}
            </ul>
          </div>

          {/* right half */}
          <div className="flex items-center justify-end gap-2 lg:justify-between lg:gap-6">
            <div className="hidden flex-1 lg:block">
              <SearchBox inputRef={searchRef} />
            </div>
            <div className="flex items-center gap-1 lg:gap-2">
              <button
                type="button"
                className="grid h-10 w-10 place-items-center rounded-full lg:hidden"
                style={{ color: 'var(--nav-fg)' }}
                aria-label="Search"
                onClick={() => setDrawer(true)}
              >
                <Search size={20} />
              </button>
              <IconLink to={ROUTES.wishlist} label="Wishlist" count={wishCount}>
                <Heart size={20} strokeWidth={1.8} />
              </IconLink>
              <IconLink to={ROUTES.cart} label="Cart" count={cartCount}>
                <ShoppingBag size={20} strokeWidth={1.8} />
              </IconLink>
              <Link
                to={ROUTES.signIn}
                className="ml-3 hidden h-10 items-center rounded-full px-5 text-[14px] font-bold lg:inline-flex"
                style={{ background: 'var(--nav-fg)', color: solid ? '#fff' : '#0a0a0a' }}
              >
                {user ? `Hi, ${user.name.split(' ')[0]}` : 'Sign In'}
              </Link>
              <button
                type="button"
                className="grid h-10 w-10 place-items-center rounded-full lg:hidden"
                style={{ color: 'var(--nav-fg)' }}
                aria-label="Open menu"
                aria-expanded={drawer}
                onClick={() => setDrawer(true)}
              >
                <Menu size={22} />
              </button>
            </div>
          </div>
        </div>
        <ShopMenu id="shop-menu" anchorRef={shopRef} open={shopOpen} onClose={() => setShopOpen(false)} onEnter={openShop} onLeave={scheduleClose} />
      </nav>
      <MobileDrawer open={drawer} onClose={closeDrawer} />
    </>
  );
}
