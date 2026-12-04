import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Heart, Plus, Star } from 'lucide-react';
import TiltCard from './TiltCard';
import ProductImage from './ProductImage';
import { useShopStore } from '../../store/useShopStore';
import { formatINR } from '../../utils/format';
import { ROUTES } from '../../constants/routes';

/** Store card: grey image panel (badge + wishlist), white details panel, add-to-cart button. */
/** `swapOnHover`: show the product's second image while hovered (used in The Edit). */
export default function ProductCard({ product, badge, swapOnHover = false }) {
  const liked = useShopStore((s) => s.wishlist.includes(product.id));
  const toggle = useShopStore((s) => s.toggleWishlist);
  const addToCart = useShopStore((s) => s.addToCart);
  const [added, setAdded] = useState(false);
  const href = `${ROUTES.shop}/${product.category}/${product.slug}`;
  const hasOriginal = product.originalPrice > product.price;

  const onAdd = () => {
    addToCart(product.id);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <TiltCard
      as="article"
      max={10}
      className="group overflow-hidden rounded-[24px] border border-line bg-white shadow-[0_18px_40px_-28px_rgba(0,0,0,0.35)]"
    >
      <Link to={href} data-cursor-label="View" className="block" aria-label={`${product.name}, ${formatINR(product.price)}`}>
        <div className="relative aspect-[5/4] overflow-hidden bg-[#f1f1f3]">
          <ProductImage
            src={product.image}
            photo={product.photo}
            alt=""
            className={`absolute inset-0 block transition-opacity duration-500 ${swapOnHover ? 'group-hover:opacity-0' : ''}`}
            imgClassName="zoom-img h-full w-full object-contain p-[12%] drop-shadow-[0_18px_22px_rgba(0,0,0,0.16)]"
          />
          {swapOnHover && (
            // second view: the product from another angle
            <ProductImage
              src={`${product.image}-alt`}
              fallbackExt="webp"
              alt=""
              className="absolute inset-0 block opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              imgClassName="zoom-img h-full w-full object-contain p-[12%] drop-shadow-[0_18px_22px_rgba(0,0,0,0.16)]"
            />
          )}
          {badge && (
            <span className="absolute left-4 top-4 rounded-lg bg-white/85 px-2.5 py-1 text-[12px] font-semibold text-pitch backdrop-blur-sm">
              {badge}
            </span>
          )}
        </div>
        <div className="px-5 pb-[76px] pt-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[13px] text-muted">{product.brand}</p>
            {product.rating != null && (
              <p className="flex items-center gap-1 text-[13px]" aria-label={`Rated ${product.rating} out of 5 by ${product.reviews} customers`}>
                <Star size={14} className="fill-[#F5B301] text-[#F5B301]" aria-hidden />
                <span className="font-semibold">{product.rating}</span>
                <span className="text-muted">({product.reviews})</span>
              </p>
            )}
          </div>
          <h3 className="mt-1 text-[18px] font-bold leading-snug tracking-[-0.015em]">{product.name}</h3>
        </div>
      </Link>

      <p className="tabular pointer-events-none absolute bottom-6 left-5 flex items-baseline gap-2">
        <span className="text-[20px] font-bold tracking-[-0.02em]">{formatINR(product.price)}</span>
        {hasOriginal && <span className="text-[14px] text-muted line-through">{formatINR(product.originalPrice)}</span>}
      </p>

      {/* "+" circle that widens into "+ Add" on hover */}
      <button
        type="button"
        onClick={onAdd}
        aria-label={`Add ${product.name} to cart`}
        className="group/add absolute bottom-4 right-4 z-[5] flex h-11 w-11 items-center justify-center gap-1.5 overflow-hidden rounded-full bg-pitch text-white transition-[width] duration-500 ease-out-expo hover:w-[92px] focus-visible:w-[92px]"
      >
        {added ? <Check size={18} aria-hidden /> : <Plus size={18} aria-hidden />}
        <span className="max-w-0 overflow-hidden whitespace-nowrap text-[14px] font-semibold transition-[max-width] duration-500 ease-out-expo group-hover/add:max-w-[48px] group-focus-visible/add:max-w-[48px]">
          {added ? 'Added' : 'Add'}
        </span>
      </button>

      <button
        type="button"
        onClick={() => toggle(product.id)}
        aria-pressed={liked}
        aria-label={liked ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
        className="absolute right-4 top-4 z-[5] grid h-9 w-9 place-items-center rounded-full text-pitch transition-colors hover:text-purple"
      >
        <Heart size={22} strokeWidth={1.6} fill={liked ? 'currentColor' : 'none'} className={liked ? 'text-purple' : ''} />
      </button>
    </TiltCard>
  );
}
