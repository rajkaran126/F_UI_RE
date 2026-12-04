import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import SectionLabel from '../components/common/SectionLabel';
import ProductImage from '../components/common/ProductImage';
import { useShopStore } from '../store/useShopStore';
import { CATALOG } from '../data/products';
import { validateCoupon } from '../services/promotions';
import { formatINR } from '../utils/format';
import { ROUTES } from '../constants/routes';

function EmptyCart() {
  return (
    <section className="container-x flex min-h-[62vh] flex-col items-center justify-center py-24 text-center">
      <span className="grid h-24 w-24 place-items-center rounded-full bg-[#EDE4FF] text-purple">
        <ShoppingBag size={38} strokeWidth={1.7} aria-hidden />
      </span>
      <h1 className="mt-6 text-[28px] font-bold tracking-[-0.03em] text-pitch">Your cart is empty</h1>
      <p className="mt-2 text-[15px] leading-relaxed text-muted">
        Explore our wide range of premium electronics and find
        <br />
        the gear that powers your world.
      </p>
      <Link
        to={ROUTES.shop}
        className="group mt-8 inline-flex h-12 items-center gap-2.5 rounded-full bg-purple px-7 text-[15px] font-semibold text-white transition-colors hover:bg-[#7e22ce]"
      >
        Explore catalog
        <ArrowRight size={18} className="transition-transform duration-500 ease-out-expo group-hover:translate-x-1" aria-hidden />
      </Link>
    </section>
  );
}

export default function Cart() {
  const cart = useShopStore((s) => s.cart);
  const updateQty = useShopStore((s) => s.updateQty);
  const remove = useShopStore((s) => s.removeFromCart);
  const [code, setCode] = useState('');
  const [coupon, setCoupon] = useState(null);

  const lines = cart
    .map((item) => {
      if (item.custom) return { ...item, name: item.custom.name, price: item.custom.price, details: item.custom.parts };
      const p = CATALOG.find((x) => x.id === item.id);
      return p ? { ...item, name: p.name, price: p.price, product: p } : null;
    })
    .filter(Boolean);

  if (!lines.length) return <EmptyCart />;

  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const check = coupon ? validateCoupon(coupon, { subtotal }) : null;
  const discount = check?.valid ? check.discount : 0;

  return (
    <section className="container-x pb-28 pt-14 md:pt-20" aria-labelledby="cart-heading">
      <SectionLabel>Cart</SectionLabel>
      <h1 id="cart-heading" className="mt-5 text-[clamp(36px,4.4vw,64px)] font-bold tracking-[-0.04em]">
        Your cart
      </h1>
      <div className="mt-10 grid gap-10 lg:grid-cols-[1.7fr_1fr]">
        <ul className="divide-y divide-line border-y border-line">
          {lines.map((l) => (
            <li key={l.id} className="flex gap-5 py-6">
              <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-[#f1f1f3]">
                {l.product ? (
                  <ProductImage src={l.product.image} photo={l.product.photo} alt="" className="block h-full w-full" imgClassName="h-full w-full object-contain p-2" />
                ) : (
                  <span className="grid h-full w-full place-items-center text-[12px] font-bold text-purple">PC</span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-4">
                  <p className="text-[16px] font-bold">{l.name}</p>
                  <p className="tabular text-[16px] font-bold">{formatINR(l.price * l.qty)}</p>
                </div>
                {l.details && <p className="mt-1 text-[13px] leading-relaxed text-muted">{l.details.join(' · ')}</p>}
                <div className="mt-4 flex items-center gap-4">
                  <div className="flex items-center rounded-full border border-line">
                    <button type="button" aria-label={`Decrease ${l.name}`} onClick={() => updateQty(l.id, l.qty - 1)} className="grid h-9 w-9 place-items-center">
                      <Minus size={14} />
                    </button>
                    <span className="tabular w-6 text-center text-[14px] font-semibold" aria-live="polite">
                      {l.qty}
                    </span>
                    <button type="button" aria-label={`Increase ${l.name}`} onClick={() => updateQty(l.id, l.qty + 1)} className="grid h-9 w-9 place-items-center">
                      <Plus size={14} />
                    </button>
                  </div>
                  <button type="button" onClick={() => remove(l.id)} className="flex items-center gap-1.5 text-[13px] text-muted hover:text-pitch">
                    <Trash2 size={14} aria-hidden /> Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <aside className="h-fit rounded-[24px] border border-line p-6">
          <p className="text-[18px] font-bold">Summary</p>
          <form
            className="mt-5 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              setCoupon(code);
            }}
          >
            <label className="sr-only" htmlFor="coupon">
              Coupon code
            </label>
            <input
              id="coupon"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="Coupon code"
              className="h-11 min-w-0 flex-1 rounded-xl border border-line px-3 text-[14px] uppercase outline-none focus:border-purple"
            />
            <button type="submit" className="h-11 rounded-xl bg-pitch px-4 text-[14px] font-semibold text-white">
              Apply
            </button>
          </form>
          {check && (
            <p className={`mt-2 text-[13px] ${check.valid ? 'text-emerald-700' : 'text-red-600'}`} role="status">
              {check.valid ? `${check.code} applied.` : check.reason}
            </p>
          )}
          <dl className="mt-5 space-y-2 text-[14px]">
            <div className="flex justify-between">
              <dt className="text-muted">Subtotal</dt>
              <dd className="tabular">{formatINR(subtotal)}</dd>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <dt>Discount</dt>
                <dd className="tabular">−{formatINR(discount)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-muted">Delivery</dt>
              <dd>{subtotal >= 5000 ? 'Free' : formatINR(99)}</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-3 text-[17px] font-bold">
              <dt>Total</dt>
              <dd className="tabular text-purple">{formatINR(subtotal - discount + (subtotal >= 5000 ? 0 : 99))}</dd>
            </div>
          </dl>
          <button type="button" disabled className="mt-6 h-12 w-full cursor-not-allowed rounded-full bg-pitch/25 text-[15px] font-semibold text-white" title="Checkout arrives in a later phase">
            Checkout (coming soon)
          </button>
        </aside>
      </div>
    </section>
  );
}
