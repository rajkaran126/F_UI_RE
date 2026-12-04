import { DEPARTMENTS } from '../../data/departments';
import { pad2 } from '../../utils/format';

/**
 * Six department columns: a thin timer line on top, then "01 Smartphones".
 * The active line fills left→right over the 4-second auto-advance (driven by the
 * `--hero-progress` variable the carousel sets on `progressRef`); earlier lines stay filled.
 */
export default function DepartmentSelector({ index, onSelect, progressRef }) {
  return (
    <div ref={progressRef} className="hide-scrollbar -mx-[var(--gutter)] min-w-0 overflow-x-auto px-[var(--gutter)] lg:mx-0 lg:overflow-visible lg:px-0">
      <ul className="grid w-max grid-cols-6 gap-4 xl:gap-6" aria-label="Choose a department">
        {DEPARTMENTS.map((d, i) => {
          const active = i === index;
          const fill = active ? 'var(--hero-progress, 0)' : '0'; // only the department on screen loads
          return (
            <li key={d.id} className="w-[112px] xl:w-[124px]">
              <button
                type="button"
                onClick={() => onSelect(i)}
                aria-pressed={active}
                className={`flex w-full flex-col items-start gap-2.5 text-left transition-colors duration-500 ${active ? 'text-white' : 'text-white/45 hover:text-white/80'}`}
              >
                {/* timer line in the department's own colour */}
                {/* every line uses only the colour of the department on screen */}
                <span className="relative block h-[2px] w-full overflow-hidden rounded-full bg-white/12" aria-hidden>
                  <span
                    className="absolute inset-0 origin-left rounded-full transition-colors duration-700"
                    style={{ background: DEPARTMENTS[index].accent, transform: `scaleX(${fill})` }}
                  />
                </span>
                <span className="flex flex-col whitespace-nowrap">
                  <span className="tabular text-[11px] font-semibold" style={{ color: active ? DEPARTMENTS[index].accent : 'rgba(255,255,255,0.4)' }}>
                    {pad2(i + 1)}
                  </span>
                  <span className="mt-0.5 text-[13px]">{d.name}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
