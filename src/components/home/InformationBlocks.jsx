import { INFO_BLOCKS } from '../../data/content';

export default function InformationBlocks() {
  return (
    <ul className="mt-16 grid border-t border-line sm:grid-cols-2 md:mt-24 lg:grid-cols-4">
      {INFO_BLOCKS.map((b, i) => (
        <li
          key={b.index}
          className={`border-line px-0 py-9 sm:px-7 lg:py-12 ${i % 2 === 1 ? 'sm:border-l' : ''} ${i > 0 ? 'lg:border-l' : ''} ${
            i > 1 ? 'border-t sm:border-t lg:border-t-0' : i === 1 ? 'border-t sm:border-t-0' : ''
          } ${i === 0 ? 'sm:pl-0' : ''}`}
        >
          <p className="tabular text-sm font-bold text-purple">{b.index}</p>
          <h3 className="mt-10 text-2xl font-bold tracking-[-0.02em] lg:mt-16">{b.title}</h3>
          <p className="mt-3 max-w-[300px] text-[15px] leading-relaxed text-muted">{b.text}</p>
        </li>
      ))}
    </ul>
  );
}
