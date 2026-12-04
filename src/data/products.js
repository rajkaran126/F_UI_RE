/**
 * Product catalogue for "The Edit" and "Spotlight".
 * Names, prices and ratings come from the brief.
 * `photo` = real photograph (Wikimedia Commons, credits in public/assets/photos/CREDITS.md);
 * `image` = studio render, used when no matching photo exists (or as a fallback).
 */
const img = (name) => `/assets/products/${name}`;
const photo = (name) => `/assets/photos/products/${name}`;

/**
 * Full catalogue (24 devices). Prices (`price` = selling price, `originalPrice` = struck-through MRP)
 * and ratings come from the brief; `rating: null` where none was given.
 * `createdAt` only orders "Newest first" / "Just Landed".
 * `editorsPick` (order) and `trendingScore` drive The Edit; `justLanded` flags new arrivals.
 */
export const CATALOG = [
  // smartphones
  { id: 'galaxy-z-fold-6', name: 'Samsung Galaxy Z Fold 6', brand: 'Samsung', category: 'smartphones', price: 164999, originalPrice: 179999, rating: 4.7, reviews: 134, image: img('foldable'), photo: photo('galaxy-z-fold-6'), createdAt: '2026-07-10', editorsPick: 1, trendingScore: 98 },
  { id: 'iphone-16', name: 'Apple iPhone 16', brand: 'Apple', category: 'smartphones', price: 79900, originalPrice: 89900, rating: 4.7, reviews: 456, image: img('smartphone'), photo: photo('iphone-16'), createdAt: '2026-09-20', editorsPick: 2 },
  { id: 'galaxy-s25-plus', name: 'Samsung Galaxy S25+', brand: 'Samsung', category: 'smartphones', price: 99999, originalPrice: 109999, rating: 4.7, reviews: 213, image: img('smartphone'), createdAt: '2026-02-07' },
  { id: 'oneplus-13', name: 'OnePlus 13', brand: 'OnePlus', category: 'smartphones', price: 69999, originalPrice: 79999, rating: 4.7, reviews: 194, image: img('smartphone'), createdAt: '2026-01-10' },
  { id: 'galaxy-s25-ultra', name: 'Samsung Galaxy S25 Ultra', brand: 'Samsung', category: 'smartphones', price: 129999, originalPrice: 139999, rating: 4.8, reviews: 287, image: img('smartphone'), createdAt: '2026-02-07' },
  { id: 'iphone-16-pro-max', name: 'Apple iPhone 16 Pro Max', brand: 'Apple', category: 'smartphones', price: 134900, originalPrice: 149999, rating: null, image: img('smartphone'), photo: photo('iphone-16-pro-max'), createdAt: '2026-11-12', justLanded: true },
  // laptops
  { id: 'dell-xps-15-2025', name: 'Dell XPS 15 (2025)', brand: 'Dell', category: 'laptops', price: 189999, originalPrice: 209999, rating: 4.7, reviews: 112, image: img('laptop'), createdAt: '2026-04-02' },
  { id: 'macbook-pro-16-m4-max', name: 'Apple MacBook Pro 16" M4 Max', brand: 'Apple', category: 'laptops', price: 299900, originalPrice: 329900, rating: 4.9, reviews: 156, image: img('laptop'), photo: photo('macbook-pro-16'), createdAt: '2026-11-05', justLanded: true },
  // headphones
  { id: 'oneplus-buds-pro-2', name: 'OnePlus Buds Pro 2', brand: 'OnePlus', category: 'headphones', price: 9999, originalPrice: 11999, rating: 4.5, reviews: 287, image: img('earbuds'), createdAt: '2025-12-15' },
  { id: 'sony-wf-1000xm5', name: 'Sony WF-1000XM5 TWS', brand: 'Sony', category: 'headphones', price: 23990, originalPrice: 29990, rating: 4.8, reviews: 412, image: img('earbuds'), createdAt: '2026-03-02', trendingScore: 95 },
  { id: 'bose-quietcomfort-45', name: 'Bose QuietComfort 45', brand: 'Bose', category: 'headphones', price: 32990, originalPrice: 39990, rating: 4.6, reviews: 318, image: img('headphonesDark'), createdAt: '2026-01-12', trendingScore: 80 },
  { id: 'airpods-pro-2', name: 'Apple AirPods Pro (2nd Gen)', brand: 'Apple', category: 'headphones', price: 24900, originalPrice: 26900, rating: 4.7, reviews: 892, image: img('earbuds'), createdAt: '2026-05-20' },
  { id: 'wh-1000xm6', name: 'Sony WH-1000XM6', brand: 'Sony', category: 'headphones', price: 29900, originalPrice: 34990, rating: 4.8, reviews: 523, image: img('headphonesDark'), createdAt: '2026-11-20', justLanded: true },
  // smartwatches
  { id: 'galaxy-watch-7', name: 'Samsung Galaxy Watch 7', brand: 'Samsung', category: 'smartwatches', price: 29999, originalPrice: 34999, rating: 4.6, reviews: 234, image: img('smartwatch'), createdAt: '2026-06-18' },
  { id: 'apple-watch-series-10', name: 'Apple Watch Series 10', brand: 'Apple', category: 'smartwatches', price: 45900, originalPrice: 49900, rating: 4.8, reviews: 445, image: img('smartwatch'), photo: photo('apple-watch-series-10'), createdAt: '2026-09-20', editorsPick: 4, trendingScore: 90 },
  // tablets
  { id: 'galaxy-tab-s10-ultra', name: 'Samsung Galaxy Tab S10 Ultra', brand: 'Samsung', category: 'tablets', price: 109999, originalPrice: 124999, rating: 4.7, reviews: 178, image: img('tablet'), createdAt: '2026-08-01' },
  { id: 'ipad-pro-m4', name: 'Apple iPad Pro M4 12.9"', brand: 'Apple', category: 'tablets', price: 109900, originalPrice: 119900, rating: 4.9, reviews: 213, image: img('tablet'), photo: photo('ipad-pro-m4'), createdAt: '2026-05-15', editorsPick: 3 },
  // accessories
  { id: 'ps5-dualsense', name: 'Sony PlayStation 5 DualSense Controller', brand: 'Sony', category: 'accessories', price: 5990, originalPrice: 6990, rating: 4.8, reviews: 672, image: img('accessories'), createdAt: '2026-03-28' },
  { id: 'airtag-4-pack', name: 'Apple AirTag (4 Pack)', brand: 'Apple', category: 'accessories', price: 10900, originalPrice: 12900, rating: 4.6, reviews: 892, image: img('accessories'), createdAt: '2026-04-14' },
  { id: 'samsung-970-evo-plus-2tb', name: 'Samsung 970 EVO Plus 2TB SSD', brand: 'Samsung', category: 'accessories', price: 14999, originalPrice: 19999, rating: null, image: img('accessories'), createdAt: '2026-02-20' },
  { id: 'dell-ultrasharp-32-4k', name: 'Dell UltraSharp 32" 4K Monitor', brand: 'Dell', category: 'accessories', price: 89999, originalPrice: 99999, rating: 4.7, reviews: 143, image: img('tv'), createdAt: '2026-07-22' },
  { id: 'bravia-xr-a95k', name: 'Sony 65" Bravia XR A95K OLED', brand: 'Sony', category: 'accessories', price: 299990, originalPrice: 349990, rating: 4.9, reviews: 87, image: img('tv'), photo: photo('bravia-oled'), createdAt: '2026-10-28', justLanded: true },
  { id: 'samsung-65w-usb-c-charger', name: 'Samsung 65W USB-C Charger', brand: 'Samsung', category: 'accessories', price: 2999, originalPrice: 3499, rating: 4.4, reviews: 234, image: img('accessories'), createdAt: '2026-06-03' },
  { id: 'apple-magsafe-charger-15w', name: 'Apple MagSafe Charger 15W', brand: 'Apple', category: 'accessories', price: 4900, originalPrice: 5900, rating: 4.5, reviews: 456, image: img('accessories'), createdAt: '2026-05-08' },
].map((p) => ({ slug: p.id, editorsPick: 0, trendingScore: 0, justLanded: false, ...p }));

/** Kept for existing imports: the products that appear in The Edit's first two tabs. */
export const PRODUCTS = CATALOG.filter((p) => p.editorsPick || p.trendingScore);
export const JUST_LANDED = CATALOG.filter((p) => p.justLanded);

export const CATALOG_BRANDS = [...new Set(CATALOG.map((p) => p.brand))].sort();

export const SPOTLIGHT_PRODUCTS = [
  { id: 'iphone-16-pro-max', photo: '/assets/photos/spotlight/iphone', category: 'Smartphone', brand: 'Apple', name: 'iPhone 16 Pro Max', specs: ['Apple A18 Pro', '6.9" Super Retina XDR OLED 120Hz', '8GB'], price: 134900, image: '/assets/spotlight/iphone', slug: 'smartphones' },
  { id: 'macbook-pro-16', photo: '/assets/photos/spotlight/macbook', category: 'Laptop', brand: 'Apple', name: 'MacBook Pro 16" M4 Max', specs: ['Apple M4 Max', '16.2" Liquid Retina XDR 120Hz', '36GB / 48GB / 64GB'], price: 299900, image: '/assets/spotlight/macbook', slug: 'laptops' },
  { id: 'ipad-pro-m4', photo: '/assets/photos/spotlight/ipad', category: 'Tablet', brand: 'Apple', name: 'iPad Pro M4 12.9"', specs: ['Apple M4', '12.9" Ultra Retina XDR OLED', '256GB / 512GB / 1TB / 2TB'], price: 109900, image: '/assets/spotlight/ipad', slug: 'tablets' },
  { id: 'bravia-a95k', photo: '/assets/photos/spotlight/bravia', category: 'Accessories', brand: 'Sony', name: 'Sony 65" Bravia XR A95K OLED', specs: ['QD-OLED 4K HDR 120Hz', 'Cognitive Processor XR'], price: 299990, image: '/assets/spotlight/bravia', slug: 'accessories' },
  { id: 'wh-1000xm6', category: 'Headphones', brand: 'Sony', name: 'Sony WH-1000XM6', specs: ['40mm HD driver', '4Hz–40,000Hz', '30h ANC on'], price: 29990, image: '/assets/spotlight/xm6', slug: 'headphones' },
  { id: 'watch-series-10', photo: '/assets/photos/spotlight/watch', category: 'Smartwatch', brand: 'Apple', name: 'Apple Watch Series 10', specs: ['46mm LTPO OLED Retina', 'Apple S10', 'Up to 18h'], price: 45900, image: '/assets/spotlight/watch', slug: 'smartwatches' },
];
