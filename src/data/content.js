/**
 * Homepage copy. Everything editorial lives here so the original
 * reference wording can be dropped in without touching components.
 */
export const ANNOUNCEMENT = 'Welcome to Nexora – UI reverse engineering challenge. Good luck!';

/** Promise strip — both lines use the same list, separated by a purple sparkle. */
export const MARQUEE_PROMISES = [
  'Free express delivery over ₹5,000',
  '7-day replacement',
  'Genuine serial numbers',
  'No-cost EMI on cards',
  'Ships in 24 hours',
  'Sealed manufacturer warranty',
];

export const ABOUT = {
  label: 'Why Nexora',
  /**
   * Revealed word by word on scroll. PROVISIONAL — the brief gave only the opening
   * ("We carry fewer devices…") and the ending ("…more certainty."); replace with the
   * reference wording when available.
   */
  statement:
    'We carry fewer devices than most stores — on purpose. Every one is tested, compared and argued over by people who use it daily, so you shop with less noise and more certainty.',
};

export const STATS = [
  { value: '24', label: 'Flagship devices in stock' },
  { value: '6', label: 'Curated categories' },
  { value: '24h', label: 'Dispatch window' },
  { value: '7-day', label: 'Replacement guarantee' },
];

export const DEPARTMENTS_SECTION = {
  label: 'Departments',
  heading: 'Six aisles.',
  headingMuted: 'Nothing filler.',
  helper: 'Pick a department to see every device we stock in it, with live prices and stock.',
};

export const COLLECTIONS = [
  { id: 'editorial', label: "Editor's Pick", badge: "Editor's Pick", cta: "See all Editor's Pick", to: '/shop?collection=editors-pick' },
  { id: 'trending', label: 'Trending', badge: 'Trending', cta: 'See all Trending', to: '/shop?collection=trending' },
  { id: 'new', label: 'Just Landed', badge: 'New In', cta: 'See all Just Landed', to: '/new-in' },
];

export const PROMOTION = {
  label: 'Nexora Launch Special',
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

/** Coupons shown on the Offers page (validated in services/promotions.js). */
export const OFFERS = [
  {
    code: 'NEXORA10',
    title: 'Nexora Launch Special',
    text: 'Get 10% off on your first order.',
    minimum: 5000,
    type: 'percent',
    value: 10,
    firstOrderOnly: true,
  },
  {
    code: 'FLAT2000',
    title: 'Flat ₹2,000 off',
    text: 'Get flat ₹2,000 off on orders above ₹50,000.',
    minimum: 50000,
    type: 'flat',
    value: 2000,
    firstOrderOnly: false,
  },
];

export const SERVICES = [
  { icon: 'ShieldCheck', title: 'Sealed & genuine', text: 'Brand-sourced stock with serials you can verify with the manufacturer.' },
  { icon: 'Truck', title: 'Express by default', text: 'Free next-day delivery in metros on orders above ₹5,000.' },
  { icon: 'RotateCw', title: '7-day replacement', text: 'Dead on arrival or damaged in transit? We swap it, no questions.' },
  { icon: 'ChromeLike', title: 'Humans on call', text: 'Real specialists 24/7 who can tell you which model to skip.' },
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
export const SPOTLIGHT = {
  label: 'Spotlight',
  heading: 'Built to be',
  headingAccent: 'held.',
  description: ['The devices our team reaches for first.', 'Scroll to move through them — each', 'opens with full specs and live stock.'],
};

export const DEFAULT_TESTIMONIAL = 'arjun';

export const NEWSLETTER = {
  label: 'The Drop',
  heading: 'One email a week.',
  headingMuted: "Only when it's worth it.",
  placeholder: 'you@domain.com',
  note: 'New launches, restocks, and occasional honest “skip this one.” Unsubscribe anytime.',
};

export const CONTACT = {
  address: 'Nexora HQ, Koramangala, Bangalore 560034',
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
