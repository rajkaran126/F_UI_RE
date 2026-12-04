import { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Link } from 'react-router-dom';
import SectionLabel from '../common/SectionLabel';
import CountdownTimer from './CountdownTimer';
import { PROMOTION } from '../../data/content';
import { getPromotionExpiry } from '../../services/promotions';
import { ROUTES } from '../../constants/routes';

async function copyText(text) {
  if (navigator.clipboard?.writeText && window.isSecureContext) return navigator.clipboard.writeText(text);
  // fallback for insecure contexts
  const ta = Object.assign(document.createElement('textarea'), { value: text });
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  document.execCommand('copy');
  ta.remove();
}

export default function LaunchOffer() {
  const expiresAt = useMemo(getPromotionExpiry, []);
  const [copied, setCopied] = useState(false);

  const onCopy = async () => {
    try {
      await copyText(PROMOTION.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section aria-labelledby="offer-heading" className="container-x pt-24 md:pt-32">
      <div
        className="relative overflow-hidden rounded-[28px] px-7 py-12 text-white md:px-12 md:py-16 xl:px-16"
        style={{ background: 'linear-gradient(100deg, #050505 0%, #0a0a0a 34%, #2a0d4a 72%, #5b1a9c 100%)' }}
      >
        <div
          className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full opacity-40 blur-3xl"
          style={{ background: 'radial-gradient(closest-side, #9333EA, transparent)' }}
          aria-hidden
        />
        <div className="relative grid items-center gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-10">
          <div>
            <SectionLabel tone="light">{PROMOTION.label}</SectionLabel>
            <h2 id="offer-heading" className="mt-6 text-[clamp(56px,7vw,120px)] font-bold leading-[0.92] tracking-[-0.05em]">
              {PROMOTION.headline}
              <span className="mt-1 block text-[0.62em] leading-[1] tracking-[-0.045em] text-lilac">{PROMOTION.subline}</span>
            </h2>
            <p className="mt-6 text-[17px] text-white/60">{PROMOTION.description}</p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <div className="flex h-12 items-center gap-4 rounded-full border border-dashed border-white/40 pl-5 pr-1.5">
                <span className="tabular text-[15px] font-bold tracking-[0.2em]">{PROMOTION.code}</span>
                <button
                  type="button"
                  onClick={onCopy}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white/10 px-4 text-[13px] font-bold transition-colors hover:bg-white/20"
                  aria-label={`Copy coupon code ${PROMOTION.code}`}
                >
                  {copied ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
                <span className="sr-only" role="status">
                  {copied ? 'Coupon code copied to clipboard' : ''}
                </span>
              </div>
              <Link
                to={ROUTES.shop}
                className="px-3 text-[15px] font-bold text-white underline-offset-[6px] transition-colors hover:text-lilac hover:underline"
              >
                Start Shopping
              </Link>
            </div>
          </div>
          <CountdownTimer expiresAt={expiresAt} />
        </div>
      </div>
    </section>
  );
}
