import Icon from '../common/Icon';
import { SERVICES } from '../../data/content';

export default function ServiceGuarantees() {
  return (
    <section aria-label="Our guarantees" className="container-x pt-5">
      <ul className="grid grid-cols-2 overflow-hidden rounded-[24px] border border-line lg:grid-cols-4">
        {SERVICES.map((s, i) => (
          <li
            key={s.title}
            className={`service-cell border-line p-6 md:p-9 ${i % 2 === 1 ? 'border-l' : ''} ${i > 1 ? 'border-t lg:border-t-0' : ''} ${i === 2 ? 'lg:border-l' : ''}`}
          >
            <span className="service-icon-wrap ml-[7px] mt-[7px] grid h-12 w-12 place-items-center rounded-full">
              <Icon name={s.icon} size={22} strokeWidth={1.6} className="service-icon" />
            </span>
            <h3 className="mt-8 text-[19px] font-bold tracking-[-0.015em]">{s.title}</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-muted">{s.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
