/**
 * Product catalogue for "The Edit" and "Spotlight".
 * Names and specs come from the brief. Prices for The Edit were not supplied:
 * they are DEMONSTRATION values (approximate Indian launch MRPs) — replace freely.
 * Images are studio renders; swap the paths for real photography.
 */
const img = (name) => `/assets/products/${name}`;

export const PRODUCTS = [
  { id: 'galaxy-z-fold-6', name: 'Samsung Galaxy Z Fold 6', slug: 'galaxy-z-fold-6', brand: 'Samsung', category: 'smartphones', price: 164999, image: img('foldable'), createdAt: '2026-07-10', editorsPick: 1, trendingScore: 98 },
  { id: 'iphone-16', name: 'Apple iPhone 16', slug: 'iphone-16', brand: 'Apple', category: 'smartphones', price: 79900, image: img('smartphone'), createdAt: '2026-09-20', editorsPick: 2, trendingScore: 0 },
  { id: 'ipad-pro-m4', name: 'iPad Pro M4 12.9"', slug: 'ipad-pro-m4', brand: 'Apple', category: 'tablets', price: 109900, image: img('tablet'), createdAt: '2026-05-15', editorsPick: 3, trendingScore: 0 },
  { id: 'apple-watch-series-10', name: 'Apple Watch Series 10', slug: 'apple-watch-series-10', brand: 'Apple', category: 'smartwatches', price: 45900, image: img('smartwatch'), createdAt: '2026-09-20', editorsPick: 4, trendingScore: 90 },
  { id: 'sony-wf-1000xm5', name: 'Sony WF-1000XM5 TWS', slug: 'sony-wf-1000xm5', brand: 'Sony', category: 'headphones', price: 24990, image: img('earbuds'), createdAt: '2026-03-02', editorsPick: 0, trendingScore: 95 },
  { id: 'bose-quietcomfort-45', name: 'Bose QuietComfort 45', slug: 'bose-quietcomfort-45', brand: 'Bose', category: 'headphones', price: 29900, image: img('headphonesDark'), createdAt: '2026-01-12', editorsPick: 0, trendingScore: 80 },
];

/** "Just Landed" is intentionally empty until new arrivals are supplied. */
export const JUST_LANDED = [];

export const SPOTLIGHT_PRODUCTS = [
  { id: 'iphone-16-pro-max', category: 'Smartphone', brand: 'Apple', name: 'iPhone 16 Pro Max', specs: ['Apple A18 Pro', '6.9" Super Retina XDR OLED 120Hz', '8GB'], price: 134900, image: '/assets/spotlight/iphone', slug: 'smartphones' },
  { id: 'macbook-pro-16', category: 'Laptop', brand: 'Apple', name: 'MacBook Pro 16" M4 Max', specs: ['Apple M4 Max', '16.2" Liquid Retina XDR 120Hz', '36GB / 48GB / 64GB'], price: 299900, image: '/assets/spotlight/macbook', slug: 'laptops' },
  { id: 'ipad-pro-m4', category: 'Tablet', brand: 'Apple', name: 'iPad Pro M4 12.9"', specs: ['Apple M4', '12.9" Ultra Retina XDR OLED', '256GB / 512GB / 1TB / 2TB'], price: 109900, image: '/assets/spotlight/ipad', slug: 'tablets' },
  { id: 'bravia-a95k', category: 'Accessories', brand: 'Sony', name: 'Sony 65" Bravia XR A95K OLED', specs: ['QD-OLED 4K HDR 120Hz', 'Cognitive Processor XR'], price: 299990, image: '/assets/spotlight/bravia', slug: 'accessories' },
  { id: 'wh-1000xm6', category: 'Headphones', brand: 'Sony', name: 'Sony WH-1000XM6', specs: ['40mm HD driver', '4Hz–40,000Hz', '30h ANC on'], price: 29990, image: '/assets/spotlight/xm6', slug: 'headphones' },
  { id: 'watch-series-10', category: 'Smartwatch', brand: 'Apple', name: 'Apple Watch Series 10', specs: ['46mm LTPO OLED Retina', 'Apple S10', 'Up to 18h'], price: 45900, image: '/assets/spotlight/watch', slug: 'smartwatches' },
];
