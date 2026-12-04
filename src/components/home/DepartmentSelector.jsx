import { DEPARTMENTS } from '../../data/departments';

/**
 * Department names, each with its own thin timer line above it.
 * The active line fills left→right over the auto-advance period (driven by the
 * `--hero-progress` variable the carousel sets on `progressRef`); earlier ones stay filled.
 */
export default function DepartmentSelector({ index, onSelect, progressRef }) {
  return (
    <div ref={progressRef} className="hide-scrollbar -mx-[var(--gutter)] overflow-x-auto px-[var(--gutter)] lg:mx-0 lg:overflow-visible lg:px-0">
      <ul className="flex w-max items-end gap-5 lg:w-auto lg:justify-center xl:gap-7" aria-label="Choose a department">
        {DEPARTMENTS.map((d, i) => {
          const active = i === index;
          const fill = i < index ? '1' : active ? 'var(--hero-progress, 0)' : '0';
          return (
            <li key={d.id}>
              <button
                type="button"
                onClick={() => onSelect(i)}
                aria-pressed={active}
                className={`group flex flex-col items-stretch gap-2.5 whitespace-nowrap pb-1 text-[14px] transition-colors duration-500 ${
                  active ? 'text-white' : 'text-white/45 hover:text-white/80'
                }`}
              >
                <span className="relative block h-[2px] w-full overflow-hidden rounded-full bg-white/15" aria-hidden>
                  <span
                    className="absolute inset-0 origin-left rounded-full bg-gradient-to-r from-white/50 to-white/90"
                    style={{ transform: `scaleX(${fill})` }}
                  />
                </span>
                {d.name}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
