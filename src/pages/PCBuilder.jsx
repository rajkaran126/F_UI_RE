import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, Check, Minus, Plus, RotateCw, ShoppingCart, Zap } from 'lucide-react';
import SectionLabel from '../components/common/SectionLabel';
import { PC_PARTS, PC_SLOTS, incompatibility, partById, powerUse } from '../data/pcParts';
import { useShopStore } from '../store/useShopStore';
import { formatINR } from '../utils/format';
import { ROUTES } from '../constants/routes';
import { EASE_OUT_EXPO } from '../animations/gsap';

const START = { processor: 'v9-9900x', storage: 'flash-1tb' };
const PURPLE = '#9333EA';

/* ---------- simulator: a live schematic of the build ---------- */
function Simulator({ build, active, onPick, zoom, turned, panelOpen }) {
  const get = (s) => build[s] && partById(s, build[s]);
  const cpu = get('processor');
  const mb = get('motherboard');
  const mem = get('memory');
  const gpu = get('gpu');
  const cooler = get('cooler');
  const psu = get('psu');
  const pcCase = get('case');
  const ssd = get('storage');

  // chosen parts are solid; empty slots are dashed outlines; the active slot glows purple
  const look = (slot, chosen) => ({
    fill: chosen ? '#23232a' : 'rgba(10,10,10,0.03)',
    stroke: active === slot ? PURPLE : chosen ? 'rgba(255,255,255,0.18)' : '#c4c4cc',
    strokeWidth: active === slot ? 2.5 : 1.2,
    strokeDasharray: chosen ? undefined : '5 4',
    filter: active === slot ? 'url(#sim-glow)' : undefined,
    style: { cursor: 'pointer', transition: 'stroke 0.3s, fill 0.3s' },
  });
  const pick = (slot) => ({ onClick: () => onPick(slot), role: 'button', 'aria-label': `Choose ${PC_SLOTS.find((s) => s.id === slot).label}` });
  const fan = (cx, cy, r, key) => (
    <g key={key} pointerEvents="none">
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
      {[0, 72, 144, 216, 288].map((a) => (
        <path
          key={a}
          d={`M${cx} ${cy} q ${r * 0.5} ${-r * 0.2} ${r * 0.8} ${-r * 0.1}`}
          stroke="rgba(255,255,255,0.4)"
          strokeWidth="1.2"
          fill="none"
          transform={`rotate(${a} ${cx} ${cy})`}
        />
      ))}
      <circle cx={cx} cy={cy} r={r * 0.18} fill="rgba(255,255,255,0.5)" />
    </g>
  );

  const gpuW = gpu ? 150 + ((gpu.length - 240) / 96) * 90 : 200;
  const radW = cooler?.kind === 'liquid' ? (cooler.radiator === 360 ? 210 : 150) : 0;

  return (
    <div className="h-full w-full [perspective:1200px]">
      <svg
        viewBox="0 0 360 430"
        className="h-full w-full transition-transform duration-700 ease-out-expo"
        style={{ transform: `scale(${zoom}) rotateY(${turned ? -28 : 0}deg)`, transformOrigin: '50% 50%' }}
        role="img"
        aria-label="Schematic of your PC build"
      >
        <defs>
          <filter id="sim-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3" result="b" />
            <feFlood floodColor={PURPLE} floodOpacity="0.55" />
            <feComposite in2="b" operator="in" />
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <pattern id="sim-traces" width="14" height="14" patternUnits="userSpaceOnUse">
            <path d="M0 7h7v7M7 0v4h7" stroke="rgba(255,255,255,0.06)" strokeWidth="1" fill="none" />
          </pattern>
        </defs>

        {/* case */}
        <rect x="8" y="8" width="344" height="414" rx="20" {...look('case', pcCase)} fill={pcCase ? '#121216' : 'rgba(10,10,10,0.02)'} {...pick('case')} />
        {/* motherboard */}
        <rect x="36" y="40" width="236" height="262" rx="8" {...look('motherboard', mb)} {...pick('motherboard')} />
        {mb && <rect x="36" y="40" width="236" height="262" rx="8" fill="url(#sim-traces)" pointerEvents="none" />}
        {/* radiator (liquid coolers) */}
        {radW > 0 && (
          <g {...pick('cooler')}>
            <rect x={154 - radW / 2} y="16" width={radW} height="18" rx="5" {...look('cooler', cooler)} />
            {Array.from({ length: cooler.radiator === 360 ? 3 : 2 }, (_, i) => fan(154 - radW / 2 + 35 + i * 70, 25, 8, `rf${i}`))}
          </g>
        )}
        {/* processor */}
        <rect x="98" y="78" width="66" height="66" rx="6" {...look('processor', cpu)} {...pick('processor')} />
        {cpu && (
          <text x="131" y="115" textAnchor="middle" fontSize="9" fill="rgba(255,255,255,0.75)" pointerEvents="none" fontFamily="Inter Tight, sans-serif">
            {cpu.socket}
          </text>
        )}
        {/* cooler over the CPU */}
        {cooler && cooler.kind === 'air' && (
          <g {...pick('cooler')}>
            <circle cx="131" cy="111" r="40" {...look('cooler', cooler)} />
            {fan(131, 111, 32, 'air')}
          </g>
        )}
        {cooler && cooler.kind === 'liquid' && (
          <g {...pick('cooler')}>
            <circle cx="131" cy="111" r="22" {...look('cooler', cooler)} />
            <path d="M118 92 C 110 60, 120 40, 130 34 M144 92 C 150 60, 160 44, 170 34" stroke="rgba(120,120,130,0.9)" strokeWidth="4" fill="none" pointerEvents="none" />
          </g>
        )}
        {!cooler && <circle cx="131" cy="111" r="40" fill="none" {...look('cooler', null)} {...pick('cooler')} />}
        {/* memory: four slots, filled by stick count */}
        <g {...pick('memory')}>
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={196 + i * 14} y="66" width="8" height="118" rx="2" {...look('memory', mem && i < mem.sticks)} />
          ))}
        </g>
        {/* graphics card */}
        <g {...pick('gpu')}>
          <rect x="44" y="196" width={gpuW} height="40" rx="6" {...look('gpu', gpu)} />
          {gpu && [0, 1].map((i) => fan(78 + i * (gpuW - 70), 216, 14, `g${i}`))}
        </g>
        {/* storage (M.2) */}
        <rect x="104" y="258" width="84" height="14" rx="3" {...look('storage', ssd)} {...pick('storage')} />
        {/* power supply */}
        <g {...pick('psu')}>
          <rect x="36" y="330" width="176" height="70" rx="8" {...look('psu', psu)} />
          {psu && (
            <>
              {fan(80, 365, 22, 'psu')}
              <text x="160" y="370" textAnchor="middle" fontSize="12" fill="rgba(255,255,255,0.75)" pointerEvents="none" fontFamily="Inter Tight, sans-serif">
                {psu.capacity} W
              </text>
            </>
          )}
        </g>
        {/* glass side panel (closed) */}
        {pcCase && !panelOpen && (
          <rect x="22" y="22" width="268" height="392" rx="12" fill="rgba(200,210,255,0.06)" stroke="rgba(255,255,255,0.22)" strokeWidth="1" pointerEvents="none" />
        )}
      </svg>
    </div>
  );
}

function IconButton({ label, onClick, children }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid h-9 w-9 place-items-center rounded-full border border-line bg-white text-pitch transition-colors hover:border-purple hover:text-purple"
    >
      {children}
    </button>
  );
}

export default function PCBuilder() {
  const [build, setBuild] = useState(START);
  const [slot, setSlot] = useState('processor');
  const [zoom, setZoom] = useState(1);
  const [turned, setTurned] = useState(false);
  const [panelOpen, setPanelOpen] = useState(true);
  const [added, setAdded] = useState(false);
  const addToCart = useShopStore((s) => s.addToCart);

  const chosen = PC_SLOTS.filter((s) => build[s.id]);
  const total = chosen.reduce((sum, s) => sum + partById(s.id, build[s.id]).price, 0);
  const watts = powerUse(build);
  const conflicts = useMemo(
    () => Object.fromEntries(PC_SLOTS.filter((s) => build[s.id]).map((s) => [s.id, incompatibility(s.id, partById(s.id, build[s.id]), build)])),
    [build],
  );
  const complete = chosen.length === PC_SLOTS.length && Object.values(conflicts).every((c) => !c);

  const choose = (part) => {
    setAdded(false);
    setBuild((b) => (b[slot] === part.id ? { ...b, [slot]: undefined } : { ...b, [slot]: part.id }));
  };
  const addPc = () => {
    if (!complete) return;
    addToCart(`pc-${Date.now()}`, 1, {
      name: 'Custom PC',
      price: total,
      parts: PC_SLOTS.map((s) => `${s.label}: ${partById(s.id, build[s.id]).name}`),
    });
    setAdded(true);
  };

  return (
    <section className="container-x pb-28 pt-14 md:pt-20" aria-labelledby="pc-heading">
      <SectionLabel>Custom PC</SectionLabel>
      <h1 id="pc-heading" className="mt-5 text-[clamp(40px,5vw,80px)] font-bold leading-[0.98] tracking-[-0.045em]">
        Build your PC
      </h1>

      <div className="mt-12 grid gap-6 lg:grid-cols-[minmax(190px,0.8fr)_minmax(0,2fr)_minmax(320px,1.35fr)]">
        {/* slots */}
        <nav aria-label="Parts" className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
          {PC_SLOTS.map((s) => {
            const part = build[s.id] && partById(s.id, build[s.id]);
            const isActive = slot === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setSlot(s.id)}
                aria-pressed={isActive}
                className={`min-w-[170px] rounded-2xl border px-4 py-3 text-left transition-colors duration-300 lg:min-w-0 ${
                  isActive ? 'border-purple bg-purple text-white' : 'border-line bg-white hover:border-pitch'
                }`}
              >
                <span className="flex items-center justify-between gap-2 text-[14px] font-bold">
                  {s.label}
                  {conflicts[s.id] && <AlertTriangle size={15} className={isActive ? 'text-white' : 'text-amber-500'} aria-label="Incompatible" />}
                  {part && !conflicts[s.id] && <Check size={15} className={isActive ? 'text-white' : 'text-emerald-600'} aria-hidden />}
                </span>
                <span className={`mt-0.5 block truncate text-[13px] ${isActive ? 'text-white/80' : part ? 'text-pitch/70' : 'text-muted'}`}>
                  {part ? part.name : 'Not chosen'}
                </span>
              </button>
            );
          })}
        </nav>

        {/* options for the active slot */}
        <div>
          <AnimatePresence mode="wait">
            <motion.ul
              key={slot}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
              className="grid content-start gap-4 sm:grid-cols-2"
              aria-label={`${PC_SLOTS.find((s) => s.id === slot).label} options`}
            >
              {PC_PARTS[slot].map((part) => {
                const selected = build[slot] === part.id;
                const reason = incompatibility(slot, part, { ...build, [slot]: undefined });
                return (
                  <li key={part.id}>
                    <button
                      type="button"
                      onClick={() => choose(part)}
                      aria-pressed={selected}
                      className={`flex h-full w-full flex-col rounded-[20px] border p-5 text-left transition-[border-color,box-shadow,opacity] duration-300 ${
                        selected ? 'border-purple shadow-[0_0_0_3px_rgba(147,51,234,0.15)]' : 'border-line hover:border-pitch'
                      } ${reason && !selected ? 'opacity-55' : ''}`}
                    >
                      <span className="flex items-start justify-between gap-3">
                        <span className="text-[17px] font-bold tracking-[-0.015em]">{part.name}</span>
                        {selected && (
                          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-purple text-white">
                            <Check size={14} aria-hidden />
                          </span>
                        )}
                      </span>
                      <span className="mt-3 flex flex-wrap gap-1.5">
                        {part.specs.map((sp) => (
                          <span key={sp} className="rounded-lg border border-line bg-offwhite px-2.5 py-1 text-[12px] text-pitch/75">
                            {sp}
                          </span>
                        ))}
                      </span>
                      {reason && <span className="mt-3 text-[12px] font-semibold text-amber-600">{reason}</span>}
                      <span className="mt-auto flex items-center justify-between pt-5">
                        <span className="tabular text-[17px] font-bold">{formatINR(part.price)}</span>
                        <span className="text-[13px] font-semibold text-emerald-600">{part.stock} left</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </motion.ul>
          </AnimatePresence>
        </div>

        {/* simulator + summary */}
        <aside className="flex flex-col gap-4 lg:sticky lg:top-[90px] lg:self-start">
          <div className="relative h-[420px] overflow-hidden rounded-[24px] border border-line bg-offwhite p-4">
            <label className="absolute left-4 top-4 z-10 flex cursor-pointer items-center gap-2 text-[12px] font-semibold text-pitch/70">
              <span className="relative inline-flex h-5 w-9 items-center rounded-full bg-pitch/15 transition-colors has-[:checked]:bg-purple">
                <input type="checkbox" className="peer sr-only" checked={panelOpen} onChange={(e) => setPanelOpen(e.target.checked)} />
                <span className="ml-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform peer-checked:translate-x-4" />
              </span>
              Side panel open
            </label>
            <div className="absolute right-4 top-4 z-10 flex flex-col gap-2">
              <IconButton label="Zoom in" onClick={() => setZoom((z) => Math.min(1.6, +(z + 0.15).toFixed(2)))}>
                <Plus size={16} />
              </IconButton>
              <IconButton label="Zoom out" onClick={() => setZoom((z) => Math.max(0.7, +(z - 0.15).toFixed(2)))}>
                <Minus size={16} />
              </IconButton>
              <IconButton label="Rotate view" onClick={() => setTurned((t) => !t)}>
                <RotateCw size={16} />
              </IconButton>
            </div>
            <div className="h-full pt-8">
              <Simulator build={build} active={slot} onPick={setSlot} zoom={zoom} turned={turned} panelOpen={panelOpen} />
            </div>
          </div>

          <div className="rounded-[24px] border border-line bg-white p-5">
            <ul className="flex min-h-[30px] flex-wrap gap-1.5" aria-label="Chosen parts">
              {chosen.length === 0 && <li className="text-[13px] text-muted">No parts yet</li>}
              {chosen.map((s) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => setSlot(s.id)}
                    className={`rounded-lg border px-2.5 py-1 text-[12px] font-semibold ${slot === s.id ? 'border-purple text-purple' : 'border-line text-pitch/75'}`}
                  >
                    {s.label}
                  </button>
                </li>
              ))}
            </ul>
            <p className="mt-4 flex items-center justify-between text-[14px]">
              <span className="flex items-center gap-2 text-pitch/70">
                <Zap size={16} className="fill-[#EAB308] text-[#EAB308]" aria-hidden /> Power use
              </span>
              <span className="tabular font-bold">{watts} W</span>
            </p>
            <hr className="my-4 border-line" />
            <p className="flex items-center justify-between text-[14px] text-muted">
              <span>Parts ({chosen.length}/{PC_SLOTS.length})</span>
              <span className="tabular">{formatINR(total)}</span>
            </p>
            <p className="mt-2 flex items-center justify-between text-[16px] font-bold">
              <span>Price</span>
              <span className="tabular text-purple">{formatINR(total)}</span>
            </p>
            <p className="mt-5 text-[13px] text-muted" aria-live="polite">
              {complete ? 'Every slot is filled and compatible.' : Object.values(conflicts).some(Boolean) ? 'Some parts aren’t compatible — check the flagged slots.' : 'Choose a part for every slot.'}
            </p>
            <button
              type="button"
              onClick={addPc}
              disabled={!complete}
              className="mt-4 flex h-12 w-full items-center justify-center gap-2.5 rounded-full bg-pitch text-[15px] font-semibold text-white transition-colors duration-300 enabled:hover:bg-purple disabled:cursor-not-allowed disabled:bg-pitch/25"
            >
              <ShoppingCart size={18} aria-hidden /> Add PC to cart
            </button>
            {added && (
              <p className="mt-3 text-center text-[13px] text-emerald-700" role="status">
                Added. <Link to={ROUTES.cart} className="font-semibold underline underline-offset-2">View cart</Link>
              </p>
            )}
            <button
              type="button"
              onClick={() => {
                setBuild({});
                setSlot('processor');
                setAdded(false);
              }}
              className="mt-2 h-10 w-full rounded-full text-[14px] font-semibold text-pitch/60 transition-colors hover:text-pitch"
            >
              Start again
            </button>
          </div>
        </aside>
      </div>
    </section>
  );
}
