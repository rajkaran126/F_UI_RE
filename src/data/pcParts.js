/**
 * PC Builder parts (demo catalogue from the brief). `stock` is units left.
 * `watts` feeds the power estimate (CPU + GPU + 6 W storage). Socket / memory /
 * form-factor fields drive the compatibility checks in the builder.
 */
export const PC_SLOTS = [
  { id: 'processor', label: 'Processor' },
  { id: 'motherboard', label: 'Motherboard' },
  { id: 'memory', label: 'Memory' },
  { id: 'gpu', label: 'Graphics card' },
  { id: 'cooler', label: 'Cooler' },
  { id: 'psu', label: 'Power supply' },
  { id: 'case', label: 'Case' },
  { id: 'storage', label: 'Storage' },
];

export const PC_PARTS = {
  processor: [
    { id: 'v5-8600', name: 'Vertex V5 8600', specs: ['6 cores', 'Socket V7', '65 W'], price: 18900, stock: 60, socket: 'V7', watts: 65 },
    { id: 'v9-9900x', name: 'Vertex V9 9900X', specs: ['12 cores', 'Socket V7', '140 W', 'Unlocked'], price: 44900, stock: 60, socket: 'V7', watts: 140 },
    // the brief said "socket C7"; C17 is assumed so it pairs with the Corex boards
    { id: 'c5-14500', name: 'Corex C5 14500', specs: ['14 cores', 'Socket C17', '80 W'], price: 21900, stock: 60, socket: 'C17', watts: 80 },
    { id: 'c9-14900k', name: 'Corex C9 14900K', specs: ['24 cores', 'Socket C17', '180 W', 'Unlocked'], price: 52900, stock: 60, socket: 'C17', watts: 180 },
  ],
  motherboard: [
    { id: 'v650-micro', name: 'Vertex V650 Micro', specs: ['Socket V7', 'DDR5', 'Micro-ATX'], price: 13900, stock: 60, socket: 'V7', memory: 'DDR5', form: 'Micro-ATX' },
    { id: 'v650-mini', name: 'Vertex V650 Mini', specs: ['Socket V7', 'DDR5', 'Mini-ITX'], price: 19900, stock: 60, socket: 'V7', memory: 'DDR5', form: 'Mini-ITX' },
    { id: 'oran-x870-pro', name: 'Oran X870 Pro', specs: ['Socket V7', 'DDR5', 'ATX'], price: 31900, stock: 60, socket: 'V7', memory: 'DDR5', form: 'ATX' },
    { id: 'corex-b760', name: 'Corex B760', specs: ['Socket C17', 'DDR4', 'Micro-ATX'], price: 12900, stock: 60, socket: 'C17', memory: 'DDR4', form: 'Micro-ATX' },
    // price not given in the brief — placeholder value
    { id: 'oran-z790-max', name: 'Oran Z790 Max', specs: ['Socket C17', 'DDR5', 'ATX'], price: 29900, stock: 60, socket: 'C17', memory: 'DDR5', form: 'ATX' },
  ],
  memory: [
    { id: 'pulse-16-ddr4', name: 'Pulse 16GB (2×8)', specs: ['DDR4', '3200 MHz'], price: 3900, stock: 60, memory: 'DDR4', sticks: 2 },
    { id: 'pulse-32-ddr4', name: 'Pulse 32GB (4×8)', specs: ['DDR4', '3600 MHz'], price: 7400, stock: 60, memory: 'DDR4', sticks: 4 },
    { id: 'pulse-32-ddr5', name: 'Pulse 32GB (2×16)', specs: ['DDR5', '6000 MHz'], price: 9900, stock: 60, memory: 'DDR5', sticks: 2 },
    { id: 'pulse-64-ddr5', name: 'Pulse 64GB (4×16)', specs: ['DDR5', '6400 MHz'], price: 19900, stock: 60, memory: 'DDR5', sticks: 4 },
  ],
  gpu: [
    { id: 'nova-4060', name: 'Nova 4060', specs: ['8GB', '115 W', '240 mm'], price: 29900, stock: 60, watts: 115, length: 240 },
    { id: 'vertex-rx-7800', name: 'Vertex RX 7800', specs: ['16GB', '263 W', '276 mm'], price: 47900, stock: 60, watts: 263, length: 276 },
    { id: 'nova-4070-super', name: 'Nova 4070 Super', specs: ['12GB', '220 W', '305 mm'], price: 58900, stock: 60, watts: 220, length: 305 },
    { id: 'nova-4080-super', name: 'Nova 4080 Super', specs: ['16GB', '320 W', '336 mm'], price: 99900, stock: 60, watts: 320, length: 336 },
  ],
  cooler: [
    { id: 'breeze-120', name: 'Breeze 120', specs: ['Air', '125 mm tall'], price: 2900, stock: 60, kind: 'air' },
    { id: 'breeze-tower-duo', name: 'Breeze Tower Duo', specs: ['Air', '165 mm tall'], price: 6900, stock: 60, kind: 'air' },
    { id: 'tide-240', name: 'Tide 240', specs: ['Liquid', '240 mm radiator'], price: 9900, stock: 60, kind: 'liquid', radiator: 240 },
    { id: 'tide-360', name: 'Tide 360', specs: ['Liquid', '360 mm radiator'], price: 14900, stock: 60, kind: 'liquid', radiator: 360 },
  ],
  psu: [
    { id: 'volt-450', name: 'Volt 450', specs: ['450 W'], price: 3900, stock: 60, capacity: 450 },
    { id: 'volt-650', name: 'Volt 650', specs: ['650 W'], price: 6400, stock: 60, capacity: 650 },
    { id: 'volt-850', name: 'Volt 850', specs: ['850 W'], price: 10900, stock: 60, capacity: 850 },
    { id: 'volt-1000', name: 'Volt 1000', specs: ['1000 W'], price: 15900, stock: 60, capacity: 1000 },
  ],
  case: [
    { id: 'frame-mini', name: 'Frame Mini', specs: ['Mini-ITX', 'Compact'], price: 8900, stock: 60, fits: ['Mini-ITX'] },
    { id: 'frame-mid', name: 'Frame Mid', specs: ['Micro-ATX', 'Glass side'], price: 6900, stock: 60, fits: ['Micro-ATX', 'Mini-ITX'] },
    { id: 'frame-tower', name: 'Frame Tower', specs: ['ATX', 'High airflow'], price: 12900, stock: 60, fits: ['ATX', 'Micro-ATX', 'Mini-ITX'] },
  ],
  storage: [
    { id: 'flash-1tb', name: 'Flash 1TB', specs: ['Gen4', '1TB'], price: 5900, stock: 60, watts: 6 },
    { id: 'flash-2tb', name: 'Flash 2TB', specs: ['Gen4', '2TB'], price: 10900, stock: 60, watts: 6 },
    { id: 'flash-pro-2tb', name: 'Flash Pro 2TB', specs: ['Gen5', '2TB'], price: 19900, stock: 60, watts: 6 },
  ],
};

export const partById = (slot, id) => PC_PARTS[slot].find((p) => p.id === id);

/** Estimated draw in watts: CPU + GPU + storage. */
export function powerUse(build) {
  const cpu = build.processor ? partById('processor', build.processor).watts : 0;
  const gpu = build.gpu ? partById('gpu', build.gpu).watts : 0;
  const ssd = build.storage ? partById('storage', build.storage).watts : 0;
  return cpu + gpu + ssd;
}

/** Returns a reason string when `part` clashes with the rest of `build`, else null. */
export function incompatibility(slot, part, build) {
  const get = (s) => build[s] && partById(s, build[s]);
  const cpu = get('processor');
  const mb = get('motherboard');
  const mem = get('memory');
  const pcCase = get('case');
  switch (slot) {
    case 'processor':
      return mb && mb.socket !== part.socket ? `Needs a socket ${part.socket} motherboard` : null;
    case 'motherboard':
      if (cpu && cpu.socket !== part.socket) return `Processor needs socket ${cpu.socket}`;
      if (mem && mem.memory !== part.memory) return `Memory is ${mem.memory}`;
      if (pcCase && !pcCase.fits.includes(part.form)) return `${pcCase.name} doesn't fit ${part.form}`;
      return null;
    case 'memory':
      return mb && mb.memory !== part.memory ? `Motherboard takes ${mb.memory}` : null;
    case 'case':
      return mb && !part.fits.includes(mb.form) ? `Doesn't fit a ${mb.form} board` : null;
    case 'psu': {
      const need = Math.ceil((powerUse(build) * 1.3) / 50) * 50;
      return part.capacity < need ? `Build needs at least ${need} W` : null;
    }
    default:
      return null;
  }
}
