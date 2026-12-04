import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy, Tag } from 'lucide-react';
import { OFFERS } from '../data/content';
import { formatINR } from '../utils/format';
import { EASE_OUT_EXPO } from '../animations/gsap';

async function copyText(text) {
  if (navigator.clipboard?.writeText && window.isSecureContext) return navigator.clipboard.writeText(text);
  const ta = Object.assign(document.createElement('textarea'), { value: text });
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  document.execCommand('copy');
  ta.remove();
}

function OfferCard({ offer, index }) {
  const [copied, setCopied] = useState(false);
  const onCopy = async () => {
    try {
      await copyText(offer.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard unavailable */
    }
  };
  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.1 + index * 0.1, ease: EASE_OUT_EXPO }}
      className="flex flex-col rounded-[24px] border border-line bg-white p-7 text-left shadow-[0_24px_50px_-36px_rgba(0,0,0,0.35)] md:p-8"
    >
      <p className="flex items-center gap-2 text-[13px] font-semibold text-purple">
        <Tag size={16} aria-hidden /> Special offer
      </p>
      <h2 className="mt-4 text-[26px] font-bold tracking-[-0.025em] text-pitch">{offer.title}</h2>
      <p className="mt-2 text-[15px] text-muted">{offer.text}</p>
      <p className="mt-1 text-[14px] text-muted">Minimum order: {formatINR(offer.minimum)}</p>
      <hr className="my-6 border-line" />
      <div className="mt-auto flex items-center justify-between gap-4">
        <span className="tabular rounded-xl border border-dashed border-pitch/30 px-4 py-2 text-[15px] font-bold tracking-[0.16em]">{offer.code}</span>
        <button type="button" onClick={onCopy} className="flex items-center gap-2 text-[14px] font-semibold text-purple transition-colors hover:text-[#7e22ce]" aria-label={`Copy code ${offer.code}`}>
          {copied ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
          {copied ? 'Copied' : 'Copy code'}
        </button>
        <span className="sr-only" role="status">
          {copied ? `${offer.code} copied` : ''}
        </span>
      </div>
    </motion.article>
  );
}

export default function Offers() {
  return (
    <section className="container-x pb-28 pt-16 text-center md:pt-24" aria-labelledby="offers-heading">
      <h1 id="offers-heading" className="text-[clamp(36px,4.4vw,64px)] font-bold leading-none tracking-[-0.04em] text-pitch">
        Deals &amp; Promotions
      </h1>
      <p className="mx-auto mt-4 max-w-[460px] text-[15px] text-muted">Unlock promotional codes and store discounts on premium electronics.</p>
      <div className="mx-auto mt-12 grid max-w-[920px] gap-5 md:grid-cols-2">
        {OFFERS.map((o, i) => (
          <OfferCard key={o.code} offer={o} index={i} />
        ))}
      </div>
    </section>
  );
}
