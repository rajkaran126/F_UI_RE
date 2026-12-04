import Marquee from '../common/Marquee';
import Sparkle from '../common/Sparkle';
import { MARQUEE_PROMISES } from '../../data/content';

function Promises({ muted }) {
  return MARQUEE_PROMISES.map((text, i) => (
    <span
      key={text}
      className={`flex items-center gap-[0.55em] pl-[0.55em] text-[clamp(38px,5.6vw,96px)] font-bold leading-[1.15] tracking-[-0.04em] ${
        muted ? 'text-pitch/[0.18]' : 'text-pitch'
      }`}
    >
      <span className="whitespace-nowrap">{text}</span>
      <Sparkle size="0.55em" delay={i * 0.4} />
    </span>
  ));
}

export default function DualMarquee() {
  return (
    <section id="marquee" aria-label={MARQUEE_PROMISES.join(', ')} className="relative z-[1] bg-white pt-14 md:pt-20">
      {/* line 1: right → left */}
      <Marquee direction="left" speed={70}>
        <Promises />
      </Marquee>
      {/* line 2: left → right, faster */}
      <Marquee direction="right" speed={120}>
        <Promises muted />
      </Marquee>
      <div className="container-x mt-12 md:mt-16">
        <hr className="border-line" />
      </div>
    </section>
  );
}
