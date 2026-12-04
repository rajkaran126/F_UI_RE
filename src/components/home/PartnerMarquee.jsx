import { Link } from 'react-router-dom';
import Marquee from '../common/Marquee';
import SectionLabel from '../common/SectionLabel';
import { PARTNERS } from '../../data/content';
import { ROUTES } from '../../constants/routes';

const brandHref = (name) => `${ROUTES.shop}?brand=${encodeURIComponent(name.toLowerCase())}`;

export default function PartnerMarquee() {
  return (
    <section aria-labelledby="partners-heading" className="pb-24 pt-28 md:pb-32 md:pt-36">
      <div className="container-x flex flex-wrap items-baseline justify-between gap-3">
        <SectionLabel>
          <span id="partners-heading">Authorized Partners</span>
        </SectionLabel>
        <p className="text-[14px] text-pitch/45">Tap a brand to filter the catalog.</p>
      </div>
      {/* keyboard / screen-reader version of the brand filters */}
      <ul className="sr-only">
        {PARTNERS.map((name) => (
          <li key={name}>
            <Link to={brandHref(name)}>Shop {name}</Link>
          </li>
        ))}
      </ul>
      <Marquee direction="left" speed={40} className="mt-10 md:mt-14">
        {[...PARTNERS, ...PARTNERS].map((name, i) => (
          <span key={`${name}-${i}`} className="flex items-center" aria-hidden>
            <Link
              to={brandHref(name)}
              tabIndex={-1}
              className="outline-text px-[0.32em] text-[clamp(48px,7.4vw,136px)] font-bold leading-[1.05] tracking-[-0.04em]"
            >
              {name}
            </Link>
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-purple md:h-3 md:w-3" />
          </span>
        ))}
      </Marquee>
    </section>
  );
}
