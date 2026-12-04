import { DEPARTMENTS } from '../../data/departments';

export default function DepartmentSelector({ index, onSelect }) {
  return (
    <div className="hide-scrollbar -mx-[var(--gutter)] overflow-x-auto px-[var(--gutter)] lg:mx-0 lg:overflow-visible lg:px-0">
      <ul className="flex w-max items-center gap-1 lg:w-auto lg:justify-center" aria-label="Choose a department">
        {DEPARTMENTS.map((d, i) => {
          const active = i === index;
          return (
            <li key={d.id} className="flex items-center">
              {i > 0 && (
                <span className="mx-2 h-[3px] w-[3px] rounded-full bg-white/25 xl:mx-3" aria-hidden />
              )}
              <button
                type="button"
                onClick={() => onSelect(i)}
                aria-pressed={active}
                className={`relative whitespace-nowrap py-2 text-[14px] transition-colors duration-500 ${
                  active ? 'text-white' : 'text-white/40 hover:text-white/75'
                }`}
              >
                {d.name}
                <span
                  aria-hidden
                  className="absolute -bottom-0.5 left-0 h-[2px] w-full origin-left rounded-full transition-transform duration-700 ease-out-expo"
                  style={{ background: d.accent, transform: `scaleX(${active ? 1 : 0})` }}
                />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
