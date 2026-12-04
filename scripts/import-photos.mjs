/**
 * Crops downloaded Wikimedia Commons photos into the site's image slots and writes
 * public/assets/photos/<out>.webp plus public/assets/photos/CREDITS.md (licences/authors).
 * Usage: node scripts/import-photos.mjs <download-dir>   (dir holds meta.json from the fetch script)
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = process.argv[2];
if (!dir) throw new Error('usage: node scripts/import-photos.mjs <download-dir>');
const meta = JSON.parse(await fs.readFile(path.join(dir, 'meta.json'), 'utf8'));
const { items } = JSON.parse(await fs.readFile(path.join(root, 'scripts/photos.json'), 'utf8'));
const outDir = path.join(root, 'public/assets/photos');

const used = new Map();
for (const it of items) {
  const m = meta[it.src];
  if (!m) {
    console.warn('missing source, skipped:', it.src);
    continue;
  }
  const dest = path.join(outDir, `${it.out}.webp`);
  await fs.mkdir(path.dirname(dest), { recursive: true });
  await sharp(path.join(dir, path.basename(m.file)))
    .rotate()
    .resize(it.w, it.h, { fit: 'cover', position: sharp.strategy.attention })
    .modulate({ saturation: 1.04 })
    .webp({ quality: 80 })
    .toFile(dest);
  used.set(it.src, m);
  console.log('ok', it.out);
}

const lines = [
  '# Photo credits',
  '',
  'Product photos are from Wikimedia Commons under the licences listed. CC BY / CC BY-SA require',
  'attribution (below); CC BY-SA adaptations (these crops) are shared under the same licence.',
  '',
  ...[...used.entries()].map(
    ([title, m]) => `- **${title}**: ${m.artist || 'Unknown author'}, ${m.license}${m.license_url ? ` (${m.license_url})` : ''}. Source: ${m.page}`,
  ),
  '',
];
await fs.writeFile(path.join(outDir, 'CREDITS.md'), lines.join('\n'));
console.log('credits written');
