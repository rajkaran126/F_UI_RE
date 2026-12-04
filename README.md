# NEXORA — Homepage (frontend)

Premium electronics storefront homepage, Phase 1. React + Vite, frontend only.

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build → dist/
npm run preview    # serve the production build
```

Optional: `npm run assets:render` regenerates the product and department images (needs Playwright + Chromium).

## Stack

React 19 · Vite · Tailwind CSS v4 + custom CSS · React Router · GSAP (ScrollTrigger, Draggable, Inertia) · Framer Motion · Zustand · TanStack Query · Lucide · Inter Tight + Playfair Display italic (self-hosted via Fontsource).

## Where things live

| What | File |
|---|---|
| Six departments (copy, accents, images, icons) | `src/data/departments.js` |
| All other homepage copy | `src/data/content.js` |
| Products for *The Edit* (empty on purpose) | `src/data/products.js` |
| Routes (future pages are registered, not designed) | `src/constants/routes.js`, `src/App.jsx` |
| Data access (local now, REST when `VITE_API_URL` is set) | `src/services/` |
| Design tokens and global CSS | `src/styles/index.css` |

Section order is set in `src/pages/Home.jsx`.

## Notes

- **No backend.** The services read local data. Set `VITE_API_URL` to point them at a REST API that uses the endpoint names in the brief (`/api/products/editorial`, `/api/newsletter/subscribe`, …).
- **Countdown.** The expiry is created on the first visit (37d 5h 25m 9s) and saved in `localStorage`, so refreshing does not reset it.
- **Newsletter.** Validates the email, rejects duplicates and stores the list in `localStorage`.
- **Coupon.** `validateCoupon()` in `src/services/promotions.js` checks the code, expiry, first-order rule and ₹5,000 minimum. It only previews eligibility; final validation belongs on a server.
- **Images.** Real product photos live in `public/assets/photos/` (from Wikimedia Commons under free licences; authors and licences in `public/assets/photos/CREDITS.md`, which must ship with the site). Where no matching free photo exists (Sony WF-1000XM5, WH-1000XM6, Bose QC45) the studio renders from `scripts/render-assets.mjs` are used, and every slot falls back to a render if a photo is missing. To change a photo, edit `scripts/photos.json` and run `node scripts/import-photos.mjs <download-dir>`.
- **Motion.** Animations run even when the OS asks for reduced motion; set `RESPECT_REDUCED_MOTION` in `src/constants/motion.js` to `true` to honour that setting.
- **Component demo.** `/ring-carousel` shows the standalone `RingCarousel` (CSS-3D card ring).
- **Placeholders.** The four About blocks and the social media URLs were not supplied, so they are placeholders marked in `content.js`.
