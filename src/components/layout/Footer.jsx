import { Link } from 'react-router-dom';
import { ArrowUp, Mail, MapPin, Phone } from 'lucide-react';
import Newsletter from '../home/Newsletter';
import SocialIcon from '../common/SocialIcon';
import { CONTACT, COPYRIGHT, SOCIALS } from '../../data/content';
import { FOOTER_NAV } from '../../constants/routes';
import { RESPECT_REDUCED_MOTION } from '../../constants/motion';

function Wordmark() {
  // SVG text keeps the wordmark exactly full-width at every viewport size.
  return (
    <svg viewBox="0 30 1000 172" className="block h-auto w-full overflow-visible" role="img" aria-label="Nexora">
      <defs>
        <linearGradient id="wordmark-gradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="58%" stopColor="#8c8c8c" />
          <stop offset="100%" stopColor="#333333" />
        </linearGradient>
      </defs>
      <text
        x="500"
        y="200"
        textAnchor="middle"
        lengthAdjust="spacing"
        fill="url(#wordmark-gradient)"
        style={{ font: "800 318px 'Inter Tight', sans-serif", letterSpacing: '-0.075em' }}
      >
        nexora
      </text>
    </svg>
  );
}

export default function Footer() {
  const backToTop = () => {
    const reduce = RESPECT_REDUCED_MOTION && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    document.getElementById('main')?.focus({ preventScroll: true });
  };

  return (
    <footer className="bg-pitch text-white">
      <div className="container-x pt-24 md:pt-32">
        <Newsletter />
        <hr className="border-white/10" />

        <div className="grid gap-14 py-16 md:grid-cols-2 md:py-20 lg:grid-cols-[1.6fr_1fr_1fr_1fr] lg:gap-10">
          <address className="not-italic">
            <ul className="space-y-4 text-[13.5px] text-white/45">
              <li className="flex items-center gap-3.5">
                <MapPin size={16} strokeWidth={1.6} className="shrink-0 text-lilac/60" aria-hidden />
                <span>{CONTACT.address}</span>
              </li>
              <li className="flex items-center gap-3.5">
                <Phone size={16} strokeWidth={1.6} className="shrink-0 text-lilac/60" aria-hidden />
                <a href={CONTACT.phoneHref} className="transition-colors hover:text-white">
                  {CONTACT.phone}
                </a>
              </li>
              <li className="flex items-center gap-3.5">
                <Mail size={16} strokeWidth={1.6} className="shrink-0 text-lilac/60" aria-hidden />
                <a href={`mailto:${CONTACT.email}`} className="transition-colors hover:text-white">
                  {CONTACT.email}
                </a>
              </li>
            </ul>
            <ul className="mt-9 flex gap-2.5" aria-label="Social media">
              {SOCIALS.map((s) => (
                <li key={s.id}>
                  <a
                    href={s.href || undefined}
                    aria-label={s.href ? s.label : `${s.label} (link coming soon)`}
                    aria-disabled={!s.href}
                    target={s.href ? '_blank' : undefined}
                    rel="noreferrer"
                    className="grid h-9 w-9 place-items-center rounded-full border border-white/10 text-white/40 transition-colors hover:border-lilac hover:text-white"
                  >
                    <SocialIcon id={s.id} />
                  </a>
                </li>
              ))}
            </ul>
          </address>

          {FOOTER_NAV.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/35">{col.title}</h3>
              <ul className="mt-5 space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link to={l.to} className="text-[13.5px] text-white/60 transition-colors hover:text-white">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mx-auto w-full md:ml-[7.5%] md:w-[78%]">
          <Wordmark />
        </div>
        <hr className="mt-[38px] border-white/10" />
        <div className="flex flex-col gap-4 py-8 text-[13px] text-white/35 sm:flex-row sm:items-center sm:justify-between">
          <p>{COPYRIGHT}</p>
          <button type="button" onClick={backToTop} className="group inline-flex items-center gap-3 font-semibold text-white/45 transition-colors hover:text-white">
            Back to Top
            <span className="grid h-8 w-8 place-items-center rounded-full border border-white/20 transition-colors group-hover:border-white/60">
              <ArrowUp size={14} aria-hidden className="transition-transform duration-500 ease-out-expo group-hover:-translate-y-0.5" />
            </span>
          </button>
        </div>
      </div>
    </footer>
  );
}
