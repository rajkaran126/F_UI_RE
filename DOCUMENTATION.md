# NEXORA — Project Documentation

Premium electronics storefront built as a front-end-only React application.
This document covers what the site contains, how it is built, how to run and deploy it,
and how to change its content.

---

## Implementation report

### Technologies and tools used

| Area | Technology / tool | Used for |
|---|---|---|
| Framework | **React 19** + **Vite 8** | Component UI, fast dev server and production builds |
| Styling | **Tailwind CSS v4** + custom CSS | Design tokens, layout, 3D transforms, keyframe animations |
| Routing | **React Router 7** | Homepage, catalog, PC Builder, offers, wishlist, cart, sign-in |
| Animation | **GSAP 3** (ScrollTrigger, Draggable, Inertia) | Hero ring drag/throw/snap, scroll-linked effects, pinned Spotlight, marquees |
| Animation | **Framer Motion** | Text transitions, tab pill, menus, card entrances |
| 3D | **CSS 3D transforms** | Hero card ring and the standalone RingCarousel |
| 3D | **three.js** | PC Builder 3D simulator; studio renders of every product |
| State | **Zustand** (persisted) | Cart, wishlist, demo session, hero/UI state |
| Data | **TanStack Query** | Async loading of collections, catalogue, search, newsletter |
| Icons / fonts | **Lucide**, **Fontsource** (Inter Tight, Playfair Display, Carlito) | Icons and self-hosted fonts |
| Images | **sharp**, **Playwright** (headless Chromium), **Wikimedia Commons API** | Rendering, cropping and converting images to WebP; sourcing freely licensed photos |
| Testing | **Playwright** scripts | Screenshots and interaction checks at desktop, laptop, tablet and phone sizes |
| Delivery | **Git/GitHub**, **Vercel** config, claude.ai artifact preview | Version control, deployment setup, live preview link |

### Development steps

1. **Scaffold and design system** — Vite + React project, Tailwind theme (black/white/purple palette, department accents), fonts, shared components and a central `src/data/` layer so all copy and prices are editable in one place.
2. **Layout shell** — announcement bar, scroll progress, sticky navbar (dark over the hero, white after), search with `/` shortcut, mobile drawer, footer, custom cursor.
3. **Hero** — built first as the signature piece; iterated from a 2D orbit to a true CSS-3D ring of 2:3 cards with reflections, a colour-flowing base, 4-second auto-advance tied to per-department timer lines, drag/keyboard control and scroll-driven exit.
4. **Homepage sections** — marquee, Why Nexora scroll-reveal, departments bento with tilt cards, The Edit, Spotlight horizontal scroll, launch countdown, guarantees, partners, testimonials, newsletter.
5. **Imagery** — modelled each product in three.js and rendered studio images (transparent / white backgrounds, plus a second angle for hover); added real Wikimedia Commons photos with a cropping script and automatic credits.
6. **Extra pages** — catalogue with filters, Shop mega-menu, PC Builder with compatibility rules and a three.js 3D simulator, Offers, Wishlist, Cart, demo Sign In.
7. **Review rounds** — applied many rounds of visual feedback (sizes, angles, colours, typography, spacing), each followed by screenshot checks.
8. **Quality checks and delivery** — responsive and interaction tests in headless Chromium, live preview publishing, GitHub push, Vercel config and this documentation.

### Key features implemented

- Interactive **3D product ring** (drag, momentum, snapping, keyboard, auto-advance with coloured timers, reflections, light sweep, reversed back faces).
- **Scroll-driven motion**: hero exit, word-by-word text reveal, pinned horizontal Spotlight, progress bar.
- **Shop mega-menu** and a **filterable catalogue** of 24 products (search, sort, category, brand, price, rating).
- **PC Builder** with socket / memory / form-factor / power compatibility checks and a **three.js 3D model** that reflects every choice.
- **Commerce flows** on the client: wishlist, cart with coupons (NEXORA10, FLAT2000), persistent promo countdown, newsletter with validation, demo sign-in.
- **Polish**: purple custom cursor (dot + ring, purple on every background) with contextual labels, tilt cards with light sheen, hover image swap, magnetic buttons, marquees that pause per line, consistent purple section labels.
- **Responsive and accessible**: works from 360px phones to large desktops; keyboard support, focus rings, ARIA labels, no horizontal overflow.

### Challenges faced

| Challenge | How it was handled |
|---|---|
| **No access to image sites** from the build environment, and Apple product photos are not free to reuse | Modelled and rendered every product in three.js; later sourced freely licensed real photos from Wikimedia Commons with an automated credits file. |
| **Wikimedia rate-limiting** — most photo downloads were refused | Wrote a resumable, slow downloader with back-off; every slot falls back to a render so nothing breaks. |
| **No MongoDB available** and a later switch to front-end only | Kept all data in local modules and `localStorage`; services are written so a REST API can be plugged in via `VITE_API_URL`. |
| **Animations "not working"** for visitors with the OS reduce-motion setting on | Added a `RESPECT_REDUCED_MOTION` switch (off by default) so the designed interactions always run, while keeping the option to honour the setting. |
| **3D ring sizing** — cards overlapping the navbar or the bottom row on shorter screens, clipping by the fade mask | Sized cards from both stage and window height, positioned the stage between the search bar and the department row, and verified at 1440×900 and 1280×720. |
| **Hidden layout bugs** — a CSS rule overriding Tailwind colours, a stale ScrollTrigger navbar state, a grid wider than the phone screen | Found through screenshot reviews and measurements in headless Chromium, then fixed at the root cause. |
| **Sandboxed preview** (no path routing, relative assets) | Added an artifact build with relative paths and an in-memory router. |
| **GitHub push blocked** until the Claude GitHub App had access | Kept all work committed locally and pushed once access was granted. |

---

## 1. Overview

| | |
|---|---|
| **Type** | Single-page web app (front end only — no server, no database) |
| **Stack** | React 19 · Vite 8 · Tailwind CSS v4 · React Router 7 · GSAP 3 (ScrollTrigger, Draggable, Inertia) · Framer Motion · Zustand · TanStack Query · three.js · Lucide icons |
| **Fonts** | Inter Tight (all UI text), Playfair Display Italic (editorial accents), Calibri/Carlito Bold (newsletter headline) — self-hosted via Fontsource |
| **Data** | Local JavaScript modules in `src/data/`; browser `localStorage` for cart, wishlist, demo session, newsletter list and the promo countdown |
| **Repository** | https://github.com/rajkaran126/F_UI_RE (branch `claude/sleepy-sagan-4vj9yn`) |

### Pages

| Route | Page | What it does |
|---|---|---|
| `/` | Home | Full homepage (sections listed in §4) |
| `/shop`, `/shop/:category`, `/new-in` | Catalog | 24-product catalogue with search, sort and filters |
| `/pc-builder` | PC Builder | Part picker with compatibility checks and an interactive 3D model |
| `/offers` | Offers | Coupon cards (NEXORA10, FLAT2000) with copy buttons |
| `/wishlist` | Wishlist | Sign-in prompt, or saved devices once signed in |
| `/cart` | Cart | Empty state, or line items with quantity, coupons and totals |
| `/sign-in` | Sign In | Demo sign-in (see §9) |
| `/ring-carousel` | Ring demo | Standalone CSS-3D card ring component |
| `/shop/:category/:product`, `/account`, `/faq`, … | Coming soon | Reserved routes for later phases |

---

## 2. Getting started

Requirements: **Node.js 20+** and npm.

```bash
npm install          # install dependencies
npm run dev          # dev server → http://localhost:5173
npm run build        # production build → dist/
npm run preview      # serve the production build locally
```

Other scripts:

| Script | Purpose |
|---|---|
| `npm run build:artifact` | Build with relative paths and an in-memory router (for sandboxed hosts such as a claude.ai artifact) → `dist-artifact/` |
| `npm run assets:render` | Re-render the 3D product images (needs Playwright + Chromium) |
| `node scripts/import-photos.mjs <dir>` | Crop downloaded photos into the site's image slots and regenerate the credits file |

---

## 3. Project structure

```
├── index.html                 # entry HTML (preloads the first hero image)
├── vercel.json                # Vercel build + SPA rewrites + asset caching
├── vite.config.js             # Vite + React + Tailwind, vendor chunk split
├── public/assets/
│   ├── products/              # transparent product renders (+ "-alt" second angles)
│   ├── departments/           # white-studio department renders
│   ├── spotlight/             # white-studio spotlight renders
│   ├── photos/                # real photos (Wikimedia Commons) + CREDITS.md
│   └── branding/favicon.svg
├── scripts/
│   ├── render-assets.mjs      # renders product images with three.js in headless Chromium
│   ├── scene.js               # the 3D product models used by the renderer
│   ├── import-photos.mjs      # photo cropping + credits
│   └── photos.json            # which photo goes into which slot
└── src/
    ├── main.jsx               # fonts, router, React Query provider
    ├── App.jsx                # layout (announcement, header, footer, cursor) + routes
    ├── pages/                 # one file per route
    ├── components/
    │   ├── layout/            # AnnouncementBar, ScrollProgress, Navbar, ShopMenu, Footer
    │   ├── home/              # every homepage section
    │   ├── common/            # shared UI (cards, buttons, cursor, marquee, images…)
    │   ├── pc/PCSimulator3D.jsx
    │   └── ring/RingCarousel.tsx (+ .css, demo items)
    ├── data/                  # ALL editable content (see §6)
    ├── services/              # data access (local now, REST when VITE_API_URL is set)
    ├── store/                 # Zustand stores (shop + UI)
    ├── hooks/                 # media queries, debounce, countdown
    ├── constants/             # routes, motion switch
    ├── animations/gsap.js     # GSAP plugin registration
    ├── utils/format.js        # INR formatting, padding, modulo
    └── styles/index.css       # design tokens + custom CSS
```

---

## 4. Homepage sections (top to bottom)

1. **Announcement bar** — "Welcome to Nexora – UI reverse engineering challenge. Good luck!" with a pulsing purple dot and a thin line beneath.
2. **Scroll progress** — 3px purple→orange bar showing real page scroll.
3. **Navbar** — black over the hero; once the announcement bar scrolls away it turns white with a bottom-up reveal and stays sticky. Logo: white box with a capital **N** that fills purple from the bottom on hover (inverted on the white bar). Links: Shop (with a ▾ arrow that opens the **Shop menu**), New In, PC Builder, Offers. Search with `/` shortcut and suggestions, wishlist and cart badges, Sign In (shows "Hi, <name>" when signed in). Mobile: drawer menu.
   - **Shop menu** — a 3:2 box under "Shop": six categories in one column (icon, name, tagline); next to them the hovered category's hero image on white with "02 / 06 · Laptops · Browse collection →".
4. **Hero** —
   - Left: "01 / 06 — SMARTPHONES", headline (sans + italic serif), description, **Shop Smartphones** button with a round arrow button (department colour, white arrow) and a **Browse all 6 categories** link. Text swaps with a fade/slide when the department changes.
   - Right: a **CSS-3D ring of six 2:3 cards** seen near eye level with a slight slant, white card faces, a diagonal light sweep, mirror reflections, and a colour-flowing orbit line that fades from front-left to back-right. Cards at the back show their image reversed. A soft glow in the front product's colour fills the base circle and sits in the middle of the ring, densest at the centre and fading out a little beyond the front card. Cards are 2:3 and about 3.5 mm (14 px) larger than before. Drag/throw with momentum and snapping, click a card, arrow keys, gentle pointer parallax. The ring fades out under the text on the left.
   - Background: a smaller outlined **nexora** wordmark (about 62% of the hero width) (white outlines only, about 38% opacity — visible but recessive) blends into the bottom of the hero; the ring cards pass over it.
   - Bottom row: six columns — a 4-second timer line; only the line of the department on screen loads (the others stay empty), in that department's colour only (purple for Smartphones, orange for Headphones, …), then "01" and the name. When a line completes the ring turns to the next department. Then a cursor icon + "Drag the ring" and an animated scroll cue.
   - Background: a few small, soft, low-opacity white balls drifting slowly.
   - On scroll the ring shrinks and the copy fades (GSAP ScrollTrigger, reversible).
5. **Promise marquee** — two lines of the six promises separated by small static purple diamonds; line 1 right→left, line 2 faster left→right; hovering a line eases only that line to a stop.
6. **Why Nexora** — label on its own line, then a statement whose words darken from grey to black as you scroll (reversible), then four stats (24 devices, 6 categories, 24h dispatch, 7-day replacement).
7. **Departments** — bento grid of six cards (large smartphone card + two stacked, then three). Cards tilt toward the pointer with a light sheen, zoom the image, show an arrow icon, and turn the cursor into a purple "Explore" circle. Helper text on the right of the heading.
8. **The Edit** — segmented tabs (Editor's Pick / Trending / Just Landed) with a sliding black pill; four store cards per tab (badge, wishlist heart, brand, rating, price + struck MRP, "+" button that widens to "+ Add"). Hovering a card shows a **second image** (another angle). Cards enter one by one. Magnetic "See all …" button.
9. **Spotlight** — full-screen section; "Built to be held." and the intro slide left together with six square product cards as you scroll (pinned horizontal scroll), with a purple progress line spanning the full width. Cursor shows "Open".
10. **Launch special** — 10% off banner, NEXORA10 copy button, persistent live countdown (37d 05h 25m 09s from first visit), "Start Shopping" text link.
11. **Guarantees** — four columns; icons in dark circles with a faded ring that spin 360° and turn purple on hover; cell turns white.
12. **Authorized partners** — outlined brand names scrolling right→left; hovering pauses and fills the hovered name; each name links to the catalogue filtered by brand.
13. **Customers** — three customers; quote mark above the review; click to switch with a fade.
14. **Footer** — "— The Drop" newsletter (validation, duplicate check), contact details, social icons, Shop/Account/Company links, a large lowercase "nexora" wordmark, copyright and Back to Top.

Global: custom cursor (dot + lagging ring; grows on links, labelled circle on cards), consistent purple section labels.

---

## 5. Other pages

### Catalog (`/shop`)
- Heading "Explore catalog" with a live "Showing X of Y premium electronics".
- Search box and sort menu (Newest first, Price low→high, high→low, Top rated).
- Filters: Category, Brand, Price range (₹ Min/Max), Customer rating (4★/3★/2★ & above). Applied with the purple **Apply filters** button; **Reset** clears everything.
- `/shop/smartphones` pre-selects a category; `/shop?brand=apple` pre-selects a brand.

### PC Builder (`/pc-builder`)
- Eight slots (Processor, Motherboard, Memory, Graphics card, Cooler, Power supply, Case, Storage); each option card shows specs, price and stock.
- **Compatibility**: CPU/board socket, board/memory type (DDR4/DDR5), board/case form factor, PSU headroom (≥ 1.3× estimated draw). Clashing options are dimmed with the reason; flagged slots block checkout.
- **3D simulator** (three.js): drag to orbit, + / − zoom, rotate button, side-panel toggle, click a part to select its slot; empty slots are wireframes and the active slot glows purple.
- Summary: chosen-part chips, power use, parts total and price; **Add PC to cart** activates when every slot is filled and compatible.
- Starts with Vertex V9 9900X + Flash 1TB (146 W, ₹50,800).

### Offers, Wishlist, Cart, Sign In, Create Account
- **Offers**: NEXORA10 (10% off first order, min ₹5,000) and FLAT2000 (₹2,000 off, min ₹50,000) with copy buttons.
- **Wishlist**: sign-in prompt when signed out; saved devices when signed in.
- **Cart**: empty state; otherwise items (including custom PC builds), quantity controls, coupon field, subtotal/discount/delivery/total. Checkout is marked "coming soon".
- **Sign In**: email + password, demo credentials shown on the card. Also accepts accounts made on Create Account.
- **Create Account** (`/register`): same card design as Sign In — full name, email, optional phone, password with a 4-step strength meter and show/hide toggle, confirm password (green tick when they match), and a terms checkbox. Every field is validated with a message under it; the first invalid field gets focus. A duplicate email shows "An account with this email already exists". On success the user is signed in ("Hi, <name>" in the navbar) and returned home. Demo only: accounts are stored in this browser's localStorage with a SHA-256 hash of the password, never the password itself (`src/services/auth.js` → replace with `POST /api/auth/register`).

---

## 6. Editing content

All copy, products and prices live in `src/data/` — components never hard-code them.

| File | Contains |
|---|---|
| `departments.js` | The six departments: names, headlines, descriptions, menu taglines, accent colours, icons, image paths |
| `content.js` | Announcement, marquee promises, Why Nexora statement + stats, collection tabs, promotion, offers, services, partners, testimonials, spotlight copy, newsletter, contact, socials |
| `products.js` | `CATALOG` (24 products: price, MRP, rating, reviews, images, Edit flags), `SPOTLIGHT_PRODUCTS` |
| `pcParts.js` | PC Builder parts, wattages, sockets, compatibility rules |

Placeholders to review: the middle of the Why Nexora statement (only its start and end were supplied), the Oran Z790 Max price (₹29,900 placeholder), social media URLs (empty), and ratings for iPhone 16 Pro Max and Samsung 970 EVO Plus (none given, so none shown).

---

## 7. Images

- **Real photos** (Wikimedia Commons, free licences): `public/assets/photos/` — currently iPhone 16, iPad Pro M4 (two shots), AirPods Max and Apple Watch Series 10. Authors and licences are listed in `public/assets/photos/CREDITS.md`; keep that file with the site (CC BY / BY-SA require attribution).
- **Renders**: every other product is a studio render generated by `scripts/render-assets.mjs` (white or transparent backgrounds). Each product also has an `-alt` render used for the hover swap in The Edit.
- **Fallbacks**: `ProductImage` tries the photo first, then the render, then a neutral placeholder, so a missing file never shows a broken image.
- **Replacing images**: drop new files in `public/assets/...` with the same names, or map new photos in `scripts/photos.json` and run `node scripts/import-photos.mjs <folder>`.

---

## 8. Motion and accessibility

- Animations use transforms/opacity; GSAP contexts are reverted on unmount; observers and listeners are cleaned up.
- `src/constants/motion.js` → `RESPECT_REDUCED_MOTION` (default `false`). Set it to `true` to disable the cursor, tilt, marquees, auto-rotation and scroll effects for visitors whose OS requests reduced motion. The standalone `RingCarousel` always respects reduced motion.
- Keyboard: skip link, focus rings, arrow keys on the hero ring and tabs, Escape closes menus, the mobile drawer traps focus. Screen-reader labels on icon buttons, timers, carousels and live regions.
- The custom cursor only runs where a precise pointer exists (mouse/trackpad).

---

## 9. State, data and limitations

- **Front end only.** Wishlist, cart, sign-in, newsletter list and the countdown are stored in the browser (`localStorage`). Clearing site data resets them.
- **Demo sign-in**: `arjun@example.com` / `user@123`, checked in the browser (`src/services/auth.js`). It is not real authentication.
- **Backend-ready**: set `VITE_API_URL` and the services in `src/services/` call REST endpoints (`/api/products/:collection`, `/api/products/search`, `/api/newsletter/subscribe`, `/api/testimonials`, …) instead of local data.
- Coupon validation runs in the browser as a preview; final validation belongs on a server.
- Product detail, account, checkout, FAQ and contact pages are reserved routes ("coming soon").

---

## 10. Deployment (Vercel)

`vercel.json` is included: it runs `npm run build`, serves `dist/`, rewrites every non-asset path to `index.html` (so `/shop`, `/pc-builder` etc. work on refresh) and caches hashed assets for a year.

**From the Vercel dashboard**
1. vercel.com → *Add New… → Project* → import `rajkaran126/F_UI_RE`.
2. Select branch `claude/sleepy-sagan-4vj9yn` (or merge it into your default branch first).
3. Framework preset: Vite (auto-detected). No environment variables are required.
4. Deploy. Every push to that branch redeploys automatically.

**From the command line**
```bash
npm i -g vercel
vercel          # preview deployment
vercel --prod   # production deployment
```

---

## 11. Quality checks performed

Checked in headless Chromium at 1440×900, 1280×720, 768×1024 and 390×844 (iPhone 13):
no console errors, no horizontal overflow, hero auto-advance/drag/keyboard, navbar states,
marquee hover pause, tab switching, coupon copy, countdown persistence across reloads,
newsletter validation and duplicate detection, catalogue counts/filters/search/sort,
PC Builder compatibility and totals, cart coupons, demo sign-in flow.

## 12. Change log (latest round)

- Hero: centre glow inside the ring in the front product's colour (`.ring3d-glow`, CircularCarousel.jsx).
- Hero: timer lines use only the active department's colour (DepartmentSelector.jsx).
- Hero: CTA now has a round accent button with a white arrow (HeroContent.jsx).
- Hero: large outlined "nexora" wordmark at the bottom, behind the ring (`.hero-wordmark`, HeroSection.jsx); the left fade over the ring now starts transparent so the wordmark isn't cut by a hard edge.
- Hero: ring cards enlarged by about 3.5 mm (14 px).
- Footer: "nexora" wordmark sits just above the line over Back to Top (about 0.1 cm / 4 px).
- Hero: only the active department's timer line loads; previous lines no longer stay filled.
- Hero: the base circle (orbit) is filled with a radial glow in the front product's colour.
- Hero: the outlined wordmark is smaller.
- Cursor: dot and ring are purple on every background (no more black on white sections).
- Hero: the lower part of the outlined "nexora" wordmark fades out more, and the department names in the timer row are brighter, so the names read above the wordmark.
- Hero: slower, calmer movement — the ring turns in 1.5 s (was 1.15 s) and the headline text animates in 1.05 s (was 0.8 s).
- New page: Create Account (`/register`) in the Sign In design, with validation, a password strength meter and sign-in with the new account.
