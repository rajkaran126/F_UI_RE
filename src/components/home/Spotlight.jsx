import { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { gsap } from '../../animations/gsap';
import SectionLabel from '../common/SectionLabel';
import ProductImage from '../common/ProductImage';
import { SPOTLIGHT } from '../../data/content';
import { SPOTLIGHT_PRODUCTS } from '../../data/products';
import { ROUTES } from '../../constants/routes';
import { formatINR, pad2 } from '../../utils/format';
import { useReducedMotion } from '../../hooks/useMediaQuery';

function SpotlightCard({ product, index }) {
  return (
    <Link
      to={ROUTES.category(product.slug)}
      data-cursor-label="Open"
      data-cursor-tone="light"
      aria-label={`${product.brand} ${product.name}, ${formatINR(product.price)}`}
      className="group relative isolate flex aspect-square w-[min(84vw,360px)] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-[22px] bg-white p-5 text-pitch lg:w-[min(28vw,420px)] lg:p-6"
    >
      <ProductImage
        src={product.image}
        photo={product.photo}
        fallbackExt="webp"
        alt=""
        priority={index < 2}
        className="absolute inset-0 -z-10"
        imgClassName="zoom-img h-full w-full object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-white via-white/80 to-transparent" aria-hidden />

      <div className="flex items-start justify-between">
        <span className="tabular text-sm font-bold text-pitch/60">{pad2(index + 1)}</span>
        <span className="rounded-full border border-pitch/10 bg-white/80 px-3.5 py-1.5 text-[12px] font-bold text-pitch backdrop-blur">{product.category}</span>
      </div>

      <div>
        <p className="text-[13px] font-bold uppercase tracking-[0.18em] text-pitch/50">{product.brand}</p>
        <h3 className="mt-1 text-[clamp(20px,1.7vw,27px)] font-bold leading-[1.1] tracking-[-0.03em]">{product.name}</h3>
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {product.specs.map((s) => (
            <li key={s} className="whitespace-nowrap rounded-full border border-pitch/10 bg-white/85 px-2.5 py-0.5 text-[11.5px] text-pitch/80">
              {s}
            </li>
          ))}
        </ul>
        <div className="mt-4 flex items-center justify-between">
          <span className="tabular text-[22px] font-bold text-pitch">{formatINR(product.price)}</span>
          <span className="grid h-11 w-11 place-items-center rounded-full bg-pitch text-white transition-transform duration-500 ease-out-expo group-hover:translate-x-1" aria-hidden>
            <ArrowRight size={18} />
          </span>
        </div>
      </div>
    </Link>
  );
}

export default function Spotlight() {
  const sectionRef = useRef(null);
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const barRef = useRef(null);
  const reduced = useReducedMotion();

  // Desktop: pin the section and translate the track sideways while scrolling down.
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px)', () => {
        if (reduced) return;
        const distance = () => Math.max(0, trackRef.current.scrollWidth - viewportRef.current.clientWidth);
        // the whole row (heading + cards) moves left until the last card is in view
        gsap
          .timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top top',
              end: () => `+=${distance() * 1.1}`,
              pin: true,
              scrub: 0.6,
              invalidateOnRefresh: true,
            },
          })
          .to(trackRef.current, { x: () => -distance() }, 0)
          .fromTo(barRef.current, { scaleX: 0 }, { scaleX: 1 }, 0);
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [reduced]);

  // Mobile / reduced motion: native horizontal scroller drives the same progress line.
  const onScroll = (e) => {
    if (window.matchMedia('(min-width: 1024px)').matches && !reduced) return;
    const el = e.currentTarget;
    const p = el.scrollWidth > el.clientWidth ? el.scrollLeft / (el.scrollWidth - el.clientWidth) : 1;
    barRef.current.style.transform = `scaleX(${p})`;
  };

  return (
    <section
      ref={sectionRef}
      aria-labelledby="spotlight-heading"
      className="relative overflow-hidden text-white"
      style={{ background: 'linear-gradient(90deg, #0a0a0a 0%, #0e0e11 28%, #16161a 58%, #1c1b21 100%)' }}
    >
      <div className="container-x flex min-h-[100svh] flex-col justify-center py-24 lg:py-20 lg:pt-28">
        <div
          ref={viewportRef}
          onScroll={onScroll}
          className={`hide-scrollbar -mx-[var(--gutter)] px-[var(--gutter)] lg:mx-0 lg:px-0 ${reduced ? 'overflow-x-auto' : 'overflow-x-auto lg:overflow-visible'} snap-x snap-mandatory lg:snap-none`}
        >
          {/* the heading block travels with the cards, so it slides off to the left too */}
          <div ref={trackRef} className="flex items-center gap-4 will-change-transform lg:gap-5">
            <div className="w-[min(84vw,360px)] shrink-0 snap-start pr-4 lg:w-[min(30vw,460px)] lg:pr-10">
              <SectionLabel tone="light">{SPOTLIGHT.label}</SectionLabel>
              <h2 id="spotlight-heading" className="mt-6 whitespace-nowrap text-[clamp(38px,4.2vw,72px)] font-bold leading-none tracking-[-0.045em]">
                <span className="text-white">{SPOTLIGHT.heading}</span> <span className="text-lilac">{SPOTLIGHT.headingAccent}</span>
              </h2>
              <p className="mt-16 max-w-[340px] text-[16px] leading-relaxed text-white/50">
                {SPOTLIGHT.description.map((line, i) => (
                  <span key={i} className="block">
                    {line}
                  </span>
                ))}
              </p>
            </div>
            {SPOTLIGHT_PRODUCTS.map((p, i) => (
              <SpotlightCard key={p.id} product={p} index={i} />
            ))}
          </div>
        </div>
        {/* progress line spans the full width, starting from the far left */}
        <div className="relative mt-10 h-[2px] w-full overflow-hidden rounded-full bg-white/10" aria-hidden>
          <div ref={barRef} className="h-full w-full origin-left bg-purple" style={{ transform: 'scaleX(0)' }} />
        </div>
      </div>
    </section>
  );
}
