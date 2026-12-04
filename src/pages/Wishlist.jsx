import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import ProductCard from '../components/common/ProductCard';
import SectionLabel from '../components/common/SectionLabel';
import { useShopStore } from '../store/useShopStore';
import { CATALOG } from '../data/products';
import { ROUTES } from '../constants/routes';

function EmptyBlock({ title, text, action }) {
  return (
    <section className="container-x flex min-h-[62vh] flex-col items-center justify-center py-24 text-center">
      <span className="grid h-20 w-20 place-items-center rounded-full border-2 border-purple text-purple">
        <Heart size={32} strokeWidth={1.8} aria-hidden />
      </span>
      <h1 className="mt-6 text-[28px] font-bold tracking-[-0.03em] text-pitch">{title}</h1>
      <p className="mt-2 max-w-[340px] text-[14px] text-muted">{text}</p>
      {action}
    </section>
  );
}

export default function Wishlist() {
  const user = useShopStore((s) => s.user);
  const ids = useShopStore((s) => s.wishlist);
  const items = CATALOG.filter((p) => ids.includes(p.id));

  if (!user) {
    return (
      <EmptyBlock
        title="Sign in to view your wishlist"
        text="Save your favourite devices and access them anywhere."
        action={
          <Link
            to={ROUTES.signIn}
            state={{ from: ROUTES.wishlist }}
            className="mt-7 inline-flex h-12 items-center rounded-full bg-pitch px-10 text-[15px] font-semibold text-white transition-colors hover:bg-graphite"
          >
            Sign in
          </Link>
        }
      />
    );
  }
  if (!items.length) {
    return (
      <EmptyBlock
        title="Your wishlist is empty"
        text="Tap the heart on any device to keep it here."
        action={
          <Link to={ROUTES.shop} className="mt-7 inline-flex h-12 items-center rounded-full bg-pitch px-10 text-[15px] font-semibold text-white">
            Browse the catalog
          </Link>
        }
      />
    );
  }
  return (
    <section className="container-x pb-28 pt-14 md:pt-20" aria-labelledby="wishlist-heading">
      <SectionLabel>Saved</SectionLabel>
      <h1 id="wishlist-heading" className="mt-5 text-[clamp(36px,4.4vw,64px)] font-bold tracking-[-0.04em]">
        Your wishlist
      </h1>
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}
