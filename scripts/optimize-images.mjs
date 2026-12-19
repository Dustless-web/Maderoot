import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(process.cwd(), 'public', 'images');
if (!fs.existsSync(root)) {
  console.log('No public/images directory found.');
  process.exit(0);
}

let scanned = 0;
let savedBytes = 0;

async function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(full);
    else if (/\.(png|jpe?g)$/i.test(entry.name)) {
      const before = fs.statSync(full).size;
      const out = full.replace(/\.(png|jpe?g)$/i, '.webp');
      await sharp(full).resize({ width: 1400, withoutEnlargement: true }).webp({ quality: 82 }).toFile(out);
      const after = fs.statSync(out).size;
      savedBytes += Math.max(0, before - after);
      scanned++;
    }
  }
}

await walk(root);
console.log(`Optimized ${scanned} non-WebP image(s). Saved ${(savedBytes / 1024).toFixed(1)} KB.`);
