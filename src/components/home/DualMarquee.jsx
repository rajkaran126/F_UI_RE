import Marquee from '../common/Marquee';
import { MARQUEE_LINES } from '../../data/content';

function Phrase({ text, muted }) {
  // repeat inside one copy so a single copy always exceeds the viewport width
  return Array.from({ length: 3 }, (_, i) => (
    <span
      key={i}
      className={`flex items-center px-[0.35em] text-[clamp(56px,10.5vw,188px)] font-bold leading-[1.02] tracking-[-0.045em] ${
        muted ? 'text-pitch/[0.14]' : 'text-pitch'
      }`}
    >
      {text}
      <span className="ml-[0.7em] inline-block h-[0.12em] w-[0.12em] rounded-full bg-purple" aria-hidden />
    </span>
  ));
}

export default function DualMarquee() {
  return (
    <section id="marquee" aria-label={`${MARQUEE_LINES.primary} ${MARQUEE_LINES.secondary}`} className="relative z-[1] bg-white pt-14 md:pt-20">
      <Marquee direction="left" speed={70}>
        <Phrase text={MARQUEE_LINES.primary} />
      </Marquee>
      <Marquee direction="right" speed={55}>
        <Phrase text={MARQUEE_LINES.secondary} muted />
      </Marquee>
      <div className="container-x mt-12 md:mt-16">
        <hr className="border-line" />
      </div>
    </section>
  );
}
