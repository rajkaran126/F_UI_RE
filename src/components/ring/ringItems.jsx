/** Demo data for <RingCarousel />. Add or remove items: angles, radius and dots follow. */
const svg = (children) => (
  <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {children}
  </svg>
);

export const RING_ITEMS = [
  {
    category: 'Smartwatch',
    name: 'NEXORA X1 Pro',
    spec: '3nm Neural Core · 120Hz LTPO OLED',
    illustration: svg(
      <>
        <path d="M46 22h28l3 14H43z" opacity=".55" />
        <path d="M43 84h34l-3 14H46z" opacity=".55" />
        <rect x="34" y="36" width="52" height="48" rx="14" />
        <rect x="40" y="42" width="40" height="36" rx="9" opacity=".5" />
        <path d="M86 52h4v10h-4" />
        <circle cx="60" cy="60" r="10" strokeDasharray="44 20" />
        <path d="M60 54v6l4 3" />
      </>,
    ),
  },
  {
    category: 'Laptops',
    name: 'NEXORA Book Ultra',
    spec: 'M-Class Silicon · Tandem OLED 16"',
    illustration: svg(
      <>
        <rect x="24" y="30" width="72" height="46" rx="5" />
        <rect x="30" y="36" width="60" height="34" rx="2" opacity=".45" />
        <path d="M14 82h92l-5 8H19z" />
        <path d="M52 82h16" opacity=".6" />
        <path d="M38 62l10-10 8 6 14-14" opacity=".8" />
      </>,
    ),
  },
  {
    category: 'Headphones',
    name: 'NEXORA Studio ANC',
    spec: 'Beryllium · 60h Lossless',
    illustration: svg(
      <>
        <path d="M30 70V58a30 30 0 0 1 60 0v12" />
        <rect x="22" y="66" width="18" height="30" rx="8" />
        <rect x="80" y="66" width="18" height="30" rx="8" />
        <path d="M27 76v10M93 76v10" opacity=".5" />
        <path d="M44 46a20 20 0 0 1 32 0" opacity=".45" />
      </>,
    ),
  },
  {
    category: 'Phones',
    name: 'NEXORA Edge 5G',
    spec: 'Neural ISP · 144Hz Display',
    illustration: svg(
      <>
        <rect x="38" y="16" width="44" height="88" rx="10" />
        <rect x="43" y="23" width="34" height="74" rx="5" opacity=".45" />
        <path d="M54 20h12" />
        <circle cx="52" cy="36" r="5" />
        <circle cx="52" cy="50" r="5" opacity=".7" />
        <path d="M66 80c4-8 8-8 12 0" opacity=".6" />
      </>,
    ),
  },
  {
    category: 'Speakers',
    name: 'NEXORA Pulse',
    spec: '360° Spatial Audio · 24h Battery',
    illustration: svg(
      <>
        <rect x="36" y="18" width="48" height="84" rx="22" />
        <circle cx="60" cy="68" r="16" />
        <circle cx="60" cy="68" r="7" opacity=".6" />
        <circle cx="60" cy="36" r="5" opacity=".7" />
        <path d="M24 50c-4 8-4 20 0 28M96 50c4 8 4 20 0 28" opacity=".5" />
      </>,
    ),
  },
];
