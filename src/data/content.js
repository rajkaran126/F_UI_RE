/**
 * Homepage copy. Everything editorial lives here so the original
 * reference wording can be dropped in without touching components.
 */
export const ANNOUNCEMENT = 'Welcome to Nexora – UI reverse engineering challenge. Good luck!';

export const MARQUEE_LINES = {
  primary: 'TECH WITHOUT COMPROMISE.',
  secondary: 'ONLY WHAT MATTERS.',
};

export const ABOUT = {
  label: 'Nexora',
  // `emphasis` is rendered in the italic serif, the rest muted then solid.
  lead: 'Technology worth owning.',
  emphasis: 'Nothing unnecessary.',
  body: 'Nexora brings together thoughtfully selected electronics that earn their place in your everyday life.',
};

/**
 * PLACEHOLDER — the four information blocks were not supplied with the brief.
 * Neutral demonstration copy only; no invented figures. Replace freely.
 */
export const INFO_BLOCKS = [
  { index: '01', title: 'Curated, not catalogued', text: 'Placeholder — each department is edited down to the devices worth recommending.' },
  { index: '02', title: 'Straight answers', text: 'Placeholder — plain-language specs and honest comparisons on every product.' },
  { index: '03', title: 'Genuine stock', text: 'Placeholder — sourced through authorised channels, sealed and verifiable.' },
  { index: '04', title: 'Looked after', text: 'Placeholder — delivery, replacements and support handled by people.' },
];

export const DEPARTMENTS_SECTION = {
  label: 'Departments',
  heading: 'Six aisles.',
  headingMuted: 'Nothing filler.',
};

export const COLLECTIONS = [
  { id: 'editorial', label: "Editor's Pick", cta: "See all Editor's Pick", to: '/shop?collection=editors-pick' },
  { id: 'trending', label: 'Trending', cta: 'See all Trending', to: '/shop?collection=trending' },
  { id: 'new', label: 'Just Landed', cta: 'See all Just Landed', to: '/new-in' },
];

export const PROMOTION = {
  label: '/ Nexora Launch Special',
  headline: '10% off',
  subline: 'your first device.',
  description: 'Get 10% off on your first order. Minimum order ₹5,000.',
  code: 'NEXORA10',
  discountPercent: 10,
  minimumOrder: 5000,
  firstOrderOnly: true,
  // Demonstration campaign: expires 37d 5h 25m after the visitor first sees it.
  // The expiry is persisted locally so a refresh never resets the clock.
  initialDuration: { days: 37, hours: 5, minutes: 25, seconds: 9 },
  storageKey: 'nexora:promo:NEXORA10:expiresAt',
};

export const SERVICES = [
  { icon: 'ShieldCheck', title: 'Sealed & genuine', text: 'Brand-sourced stock with serials you can verify with the manufacturer.' },
  { icon: 'Truck', title: 'Express by default', text: 'Free next-day delivery in metros on orders above ₹5,000.' },
  { icon: 'RefreshCw', title: '7-day replacement', text: 'Dead on arrival or damaged in transit? We swap it, no questions.' },
  { icon: 'Headset', title: 'Humans on call', text: 'Real specialists 24/7 who can tell you which model to skip.' },
];

/** Challenge demonstration content — not verified commercial relationships. */
export const PARTNERS = ['Bosch', 'Dell', 'Apple', 'Samsung', 'Sony', 'OnePlus'];

/** Challenge demonstration content. */
export const TESTIMONIALS = [
  {
    id: 'priya',
    name: 'Priya Mehta',
    initial: 'P',
    review: 'Ordered the XM6 at 11 p.m. It was on my desk before lunch the next day. Seal intact, serial matched Sony site.',
    product: 'Sony WH-1000XM6',
  },
  {
    id: 'arjun',
    name: 'Arjun Sharma',
    initial: 'A',
    review: 'I asked support whether the M4 Max was overkill for Lightroom. They talked me down to the Pro and saved me ₹40,000.',
    product: 'MacBook Pro M4',
  },
  {
    id: 'rahul',
    name: 'Rahul Verma',
    initial: 'R',
    review: "My watch strap arrived scratched. Replacement shipped the same afternoon — I didn't even have to send a photo twice.",
    product: 'Apple Watch Series 10',
  },
];
export const DEFAULT_TESTIMONIAL = 'arjun';

export const NEWSLETTER = {
  label: 'DPRO',
  heading: 'One email a week.',
  headingMuted: "Only when it's worth it.",
  placeholder: 'you@domain.com',
  note: 'New launches, restocks, and occasional honest “skip this one.” Unsubscribe anytime.',
};

export const CONTACT = {
  address: ['Nexora Headquarters', 'Koramangala, Bangalore 560034.'],
  phone: '+91 1800-NEXORA',
  phoneHref: 'tel:+911800639672',
  email: 'support@nexora.com',
};

/** Social profile URLs were not supplied — fill these in when available. */
export const SOCIALS = [
  { id: 'instagram', label: 'Instagram', href: '' },
  { id: 'x', label: 'Twitter / X', href: '' },
  { id: 'youtube', label: 'YouTube', href: '' },
  { id: 'linkedin', label: 'LinkedIn', href: '' },
];

export const COPYRIGHT = '© 2026 Nexora Technologies Private Limited.';
