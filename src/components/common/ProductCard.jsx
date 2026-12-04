import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useShopStore } from '../../store/useShopStore';
import { formatINR } from '../../utils/format';
import { ROUTES } from '../../constants/routes';

export default function ProductCard({ product }) {
  const liked = useShopStore((s) => s.wishlist.includes(product.id));
  const toggle = useShopStore((s) => s.toggleWishlist);
  const off = product.originalPrice > product.price ? Math.round((1 - product.price / product.originalPrice) * 100) : 0;
  return (
    <article className="group relative">
      <Link to={`${ROUTES.shop}/${product.category}/${product.slug}`} className="block">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[18px] bg-offwhite">
          {product.image && (
            <img
              src={product.image}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-contain p-8 transition-transform duration-700 ease-out-expo group-hover:scale-105"
            />
          )}
          {off > 0 && <span className="absolute left-4 top-4 rounded-full bg-pitch px-3 py-1 text-xs font-bold text-white">−{off}%</span>}
        </div>
        <p className="mt-4 text-xs uppercase tracking-[0.18em] text-muted">{product.brand}</p>
        <h3 className="mt-1 text-lg font-bold leading-snug">{product.name}</h3>
        <p className="mt-1 tabular">
          <span className="font-bold">{formatINR(product.price)}</span>
          {off > 0 && <span className="ml-2 text-muted line-through">{formatINR(product.originalPrice)}</span>}
        </p>
      </Link>
      <button
        type="button"
        onClick={() => toggle(product.id)}
        aria-pressed={liked}
        aria-label={liked ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
        className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-white/90 transition-colors hover:text-purple"
      >
        <Heart size={18} fill={liked ? 'currentColor' : 'none'} className={liked ? 'text-purple' : ''} />
      </button>
    </article>
  );
}
