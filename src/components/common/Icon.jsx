import { Cable, Headphones, Headset, Laptop, RefreshCw, ShieldCheck, Smartphone, Tablet, Truck, Watch } from 'lucide-react';

const ICONS = { Cable, Headphones, Headset, Laptop, RefreshCw, ShieldCheck, Smartphone, Tablet, Truck, Watch };

/** Resolves an icon identifier stored in data files to a Lucide component. */
export default function Icon({ name, ...props }) {
  const Cmp = ICONS[name] || Smartphone;
  return <Cmp aria-hidden {...props} />;
}
