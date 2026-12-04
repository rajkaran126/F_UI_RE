import Marquee from '../common/Marquee';
import SectionLabel from '../common/SectionLabel';
import { PARTNERS } from '../../data/content';

export default function PartnerMarquee() {
  return (
    <section aria-labelledby="partners-heading" className="pb-24 pt-28 md:pb-32 md:pt-36">
      <div className="container-x">
        <SectionLabel>
          <span id="partners-heading">Authorized Partners</span>
        </SectionLabel>
      </div>
      <p className="sr-only">{PARTNERS.join(', ')}</p>
      <Marquee direction="right" speed={60} pauseOnHover={false} className="mt-10 md:mt-14">
        {[...PARTNERS, ...PARTNERS].map((name, i) => (
          <span key={`${name}-${i}`} className="flex items-center" aria-hidden>
            <span className="outline-text px-[0.32em] text-[clamp(64px,10vw,180px)] font-bold leading-[1.05] tracking-[-0.04em]">
              {name}
            </span>
            <span className="h-3 w-3 shrink-0 rounded-full bg-purple md:h-4 md:w-4" />
          </span>
        ))}
      </Marquee>
    </section>
  );
}
