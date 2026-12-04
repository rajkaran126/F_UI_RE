import { useCountdown } from '../../hooks/useCountdown';
import { pad2 } from '../../utils/format';

const UNITS = [
  ['days', 'Days'],
  ['hours', 'Hours'],
  ['minutes', 'Minutes'],
  ['seconds', 'Seconds'],
];

export default function CountdownTimer({ expiresAt }) {
  const left = useCountdown(expiresAt);
  const sr = `${left.days} days, ${left.hours} hours, ${left.minutes} minutes remaining`;
  return (
    <div className="w-full" role="timer" aria-label={left.expired ? 'Offer ended' : sr}>
      <dl className="grid grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] items-start" aria-hidden>
        {UNITS.map(([key, label], i) => (
          <div key={key} className="contents">
            {i > 0 && <span className="px-1 text-[clamp(36px,4.6vw,76px)] font-bold leading-none text-white/25 sm:px-2">:</span>}
            <div className="flex flex-col items-center">
              <dd className="tabular text-[clamp(40px,5.2vw,88px)] font-bold leading-none tracking-[-0.04em] text-white">
                {pad2(left[key])}
              </dd>
              <dt className="mt-3 text-[11px] font-bold uppercase tracking-[0.22em] text-white/45">{label}</dt>
            </div>
          </div>
        ))}
      </dl>
    </div>
  );
}
