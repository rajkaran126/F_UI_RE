import { Link } from 'react-router-dom';
import { ArrowUpRight, Heart } from 'lucide-react';
import TiltCard from './TiltCard';
import ProductImage from './ProductImage';
import { useShopStore } from '../../store/useShopStore';
import { formatINR } from '../../utils/format';
import { ROUTES } from '../../constants/routes';

export default function ProductCard({ product }) {
  const liked = useShopStore((s) => s.wishlist.includes(product.id));
  const toggle = useShopStore((s) => s.toggleWishlist);
  const off = product.originalPrice > product.price ? Math.round((1 - product.price / product.originalPrice) * 100) : 0;
  return (
    <article className="relative">
      <TiltCard
        as={Link}
        to={`${ROUTES.shop}/${product.category}/${product.slug}`}
        data-cursor-label="View"
        className="group block"
        aria-label={`${product.name}, ${formatINR(product.price)}`}
      >
        <div className="relative aspect-[4/5] overflow-hidden rounded-[18px] border border-line bg-offwhite transition-colors duration-500 group-hover:border-[#C084FC]">
          <ProductImage
            src={product.image}
            photo={product.photo}
            alt=""
            className="absolute inset-0 block p-8"
            imgClassName="zoom-img h-full w-full object-contain drop-shadow-[0_24px_30px_rgba(0,0,0,0.18)]"
          />
          {off > 0 && <span className="absolute left-4 top-4 rounded-full bg-pitch px-3 py-1 text-xs font-bold text-white">−{off}%</span>}
          <span className="corner-icon absolute bottom-4 right-4 grid h-10 w-10 place-items-center rounded-full bg-pitch text-white" aria-hidden>
            <ArrowUpRight size={18} />
          </span>
        </div>
        <p className="mt-4 text-xs font-bold uppercase tracking-[0.18em] text-muted">{product.brand}</p>
        <h3 className="mt-1 text-lg font-bold leading-snug">{product.name}</h3>
        <p className="mt-1 tabular">
          <span className="font-bold">{formatINR(product.price)}</span>
          {off > 0 && <span className="ml-2 text-muted line-through">{formatINR(product.originalPrice)}</span>}
        </p>
      </TiltCard>
      <button
        type="button"
        onClick={() => toggle(product.id)}
        aria-pressed={liked}
        aria-label={liked ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
        className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full bg-white/90 transition-colors hover:text-purple"
      >
        <Heart size={18} fill={liked ? 'currentColor' : 'none'} className={liked ? 'text-purple' : ''} />
      </button>
    </article>
  );
}
