export const pad2 = (n) => String(n).padStart(2, '0');

export const formatINR = (value) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);

/** Positive modulo, handy for ring indices. */
export const mod = (n, m) => ((n % m) + m) % m;
