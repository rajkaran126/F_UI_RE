import SectionLabel from '../common/SectionLabel';
import InformationBlocks from './InformationBlocks';
import { ABOUT } from '../../data/content';

export default function AboutNexora() {
  return (
    <section aria-labelledby="about-heading" className="container-x py-20 md:py-28">
      <div className="grid gap-8 lg:grid-cols-[minmax(160px,1fr)_3fr] lg:gap-16">
        <SectionLabel className="pt-3">{ABOUT.label}</SectionLabel>
        <h2 id="about-heading" className="max-w-[1080px] text-[clamp(30px,3.6vw,60px)] font-bold leading-[1.08] tracking-[-0.035em]">
          {ABOUT.lead} <span className="serif-italic font-normal">{ABOUT.emphasis}</span>{' '}
          <span className="text-muted">{ABOUT.body}</span>
        </h2>
      </div>
      <InformationBlocks />
    </section>
  );
}
