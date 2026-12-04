import { Link } from 'react-router-dom';
import { ArrowUp, Mail, MapPin, Phone } from 'lucide-react';
import Newsletter from '../home/Newsletter';
import SocialIcon from '../common/SocialIcon';
import { CONTACT, COPYRIGHT, SOCIALS } from '../../data/content';
import { FOOTER_NAV } from '../../constants/routes';

function Wordmark() {
  // SVG text keeps the wordmark exactly full-width at every viewport size.
  return (
    <svg viewBox="0 0 1000 206" className="block h-auto w-full" role="img" aria-label="Nexora">
      <defs>
        <linearGradient id="wordmark-gradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="58%" stopColor="#8c8c8c" />
          <stop offset="100%" stopColor="#333333" />
        </linearGradient>
      </defs>
      <text
        x="4"
        y="200"
        textLength="986"
        lengthAdjust="spacing"
        fill="url(#wordmark-gradient)"
        style={{ font: '700 282px Calibri, Carlito, sans-serif', letterSpacing: '-0.02em' }}
      >
        NEXORA
      </text>
    </svg>
  );
}

export default function Footer() {
  const backToTop = () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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
            <ul className="space-y-5 text-[15px] text-white/70">
              <li className="flex gap-3.5">
                <MapPin size={18} strokeWidth={1.6} className="mt-0.5 shrink-0 text-white" aria-hidden />
                <span>
                  <span className="block font-bold text-white">{CONTACT.address[0]}</span>
                  {CONTACT.address[1]}
                </span>
              </li>
              <li className="flex items-center gap-3.5">
                <Phone size={18} strokeWidth={1.6} className="shrink-0 text-white" aria-hidden />
                <a href={CONTACT.phoneHref} className="transition-colors hover:text-white">
                  {CONTACT.phone}
                </a>
              </li>
              <li className="flex items-center gap-3.5">
                <Mail size={18} strokeWidth={1.6} className="shrink-0 text-white" aria-hidden />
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
                    className="grid h-10 w-10 place-items-center rounded-full border border-white/15 text-white/80 transition-colors hover:border-lilac hover:text-white"
                  >
                    <SocialIcon id={s.id} />
                  </a>
                </li>
              ))}
            </ul>
          </address>

          {FOOTER_NAV.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h3 className="section-label text-white/40">{col.title}</h3>
              <ul className="mt-6 space-y-3">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link to={l.to} className="text-[15px] text-white/75 transition-colors hover:text-white">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <Wordmark />
        <hr className="mt-10 border-white/10" />
        <div className="flex flex-col gap-4 py-8 text-[14px] text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>{COPYRIGHT}</p>
          <button type="button" onClick={backToTop} className="group inline-flex items-center gap-2 font-bold text-white">
            Back to Top
            <ArrowUp size={16} aria-hidden className="transition-transform duration-500 ease-out-expo group-hover:-translate-y-1" />
          </button>
        </div>
      </div>
    </footer>
  );
}
