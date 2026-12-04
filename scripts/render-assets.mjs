/**
 * Renders the hero product images and department photography for NEXORA.
 *
 * Products are modelled procedurally with Three.js and rendered with
 * physically based materials and studio lighting inside headless Chromium:
 *   - public/assets/products/<name>.png|webp      (transparent, hero ring)
 *   - public/assets/departments/<name>.webp|jpg   (dark studio, bento cards)
 *
 * Usage: npm run assets:render
 * Replace these files with original photography at any time; paths are
 * configured centrally in src/data/departments.js.
 */
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import sharp from 'sharp';

// Playwright may be installed globally (NODE_PATH) or locally.
const { chromium } = createRequire(import.meta.url)('playwright');

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = (...p) => path.join(root, 'public', 'assets', ...p);

const PAGE = /* html */ `<!doctype html><html><head>
<script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script>
</head><body style="margin:0;background:transparent">
<script type="module" src="/scripts/scene.js"></script></body></html>`;

const MIME = { '.js': 'text/javascript', '.html': 'text/html' };
const server = http.createServer(async (req, res) => {
  try {
    if (req.url === '/' || req.url === '/index.html') {
      res.writeHead(200, { 'content-type': 'text/html' });
      return res.end(PAGE);
    }
    const file = path.join(root, decodeURIComponent(req.url.split('?')[0]));
    if (!file.startsWith(root)) throw new Error('outside root');
    const body = await fs.readFile(file);
    res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404);
    res.end();
  }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}/`;

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
page.on('console', (m) => m.type() === 'error' && console.error('[page]', m.text()));
page.on('pageerror', (e) => console.error('[page]', e.message));
await page.goto(base);
await page.waitForFunction(() => window.__ready === true, null, { timeout: 60000 });

const PRODUCTS = ['smartphone', 'laptop', 'headphones', 'smartwatch', 'tablet', 'accessories', 'foldable', 'earbuds', 'tv', 'headphonesDark'];
// Portrait studio shots for the Spotlight cards.
const SPOTLIGHT = { iphone: 'smartphone', macbook: 'laptop', ipad: 'tablet', bravia: 'tv', xm6: 'headphonesDark', watch: 'smartwatch' };
const DEPARTMENTS = {
  smartphones: ['smartphone', '#9333EA', 1200, 1400],
  laptops: ['laptop', '#3B82F6', 1600, 1000],
  headphones: ['headphones', '#F97316', 1600, 1000],
  smartwatches: ['smartwatch', '#22C55E', 1200, 1000],
  tablets: ['tablet', '#EC4899', 1200, 1000],
  accessories: ['accessories', '#38BDF8', 1200, 1000],
};

const toBuffer = (dataUrl) => Buffer.from(dataUrl.split(',')[1], 'base64');

await fs.mkdir(out('products'), { recursive: true });
await fs.mkdir(out('departments'), { recursive: true });

for (const name of PRODUCTS) {
  const png = toBuffer(await page.evaluate((n) => window.renderProduct(n, { size: 1000 }), name));
  const trimmed = await sharp(png).trim({ threshold: 1 }).toBuffer();
  // pad to a square so every ring slot shares the same box
  const meta = await sharp(trimmed).metadata();
  const side = Math.max(meta.width, meta.height) + 40;
  const square = await sharp(trimmed)
    .extend({
      top: Math.floor((side - meta.height) / 2),
      bottom: Math.ceil((side - meta.height) / 2),
      left: Math.floor((side - meta.width) / 2),
      right: Math.ceil((side - meta.width) / 2),
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .toBuffer();
  // sharp applies resize before extend within one pipeline, so resize separately
  const sized = await sharp(square).resize(800, 800).toBuffer();
  await sharp(sized).png({ compressionLevel: 9, palette: false }).toFile(out('products', `${name}.png`));
  await sharp(sized).webp({ quality: 86, alphaQuality: 90 }).toFile(out('products', `${name}.webp`));
  console.log('product', name);
}

// second camera angle of every product (shown on hover in The Edit)
for (const name of PRODUCTS) {
  const png = toBuffer(await page.evaluate((n) => window.renderProduct(n, { size: 1000, yaw: 1.05 }), name));
  const trimmed = await sharp(png).trim({ threshold: 1 }).toBuffer();
  const meta = await sharp(trimmed).metadata();
  const side = Math.max(meta.width, meta.height) + 40;
  const square = await sharp(trimmed)
    .extend({
      top: Math.floor((side - meta.height) / 2),
      bottom: Math.ceil((side - meta.height) / 2),
      left: Math.floor((side - meta.width) / 2),
      right: Math.ceil((side - meta.width) / 2),
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .toBuffer();
  await sharp(await sharp(square).resize(800, 800).toBuffer()).webp({ quality: 86, alphaQuality: 90 }).toFile(out('products', `${name}-alt.webp`));
  console.log('alt', name);
}

for (const [dept, [product, accent, w, h]] of Object.entries(DEPARTMENTS)) {
  const png = toBuffer(
    await page.evaluate((a) => window.renderDepartment(a.product, a), { product, accent, width: w, height: h }),
  );
  await sharp(png).webp({ quality: 82 }).toFile(out('departments', `${dept}.webp`));
  await sharp(png).jpeg({ quality: 82, mozjpeg: true }).toFile(out('departments', `${dept}.jpg`));
  console.log('department', dept);
}

await fs.mkdir(out('spotlight'), { recursive: true });
for (const [file, product] of Object.entries(SPOTLIGHT)) {
  const png = toBuffer(
    await page.evaluate((a) => window.renderDepartment(a.product, a), {
      product, accent: '#9333EA', width: 900, height: 1150, shiftX: 0, shiftY: 0.1, margin: 1.02,
    }),
  );
  await sharp(png).webp({ quality: 82 }).toFile(out('spotlight', `${file}.webp`));
  console.log('spotlight', file);
}

await browser.close();
server.close();
