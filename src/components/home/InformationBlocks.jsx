import { STATS } from '../../data/content';

export default function InformationBlocks() {
  return (
    <ul className="mt-14 grid grid-cols-2 border-t border-line md:mt-20 lg:grid-cols-4">
      {STATS.map((s, i) => (
        <li
          key={s.label}
          className={`border-line py-8 pr-4 lg:py-10 ${i % 2 === 1 ? 'border-l pl-5 lg:pl-7' : ''} ${i === 2 ? 'lg:border-l lg:pl-7' : ''} ${
            i > 1 ? 'border-t lg:border-t-0' : ''
          } ${i === 2 ? 'pl-0' : ''}`}
        >
          <p className="tabular text-[clamp(36px,3.4vw,56px)] font-bold leading-none tracking-[-0.04em]">{s.value}</p>
          <p className="mt-3 text-[15px] leading-snug text-muted">{s.label}</p>
        </li>
      ))}
    </ul>
  );
}
