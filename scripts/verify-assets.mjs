import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const dbPath = path.resolve(process.cwd(), 'data', 'maderoot.sqlite');
if (!fs.existsSync(dbPath)) {
  console.error('Database not found at', dbPath);
  process.exit(1);
}

const db = new DatabaseSync(dbPath);
const urls = new Set();

for (const r of db.prepare('SELECT url FROM product_images').all()) urls.add(r.url);
for (const r of db.prepare('SELECT image_url FROM categories').all()) if (r.image_url) urls.add(r.image_url);
for (const r of db.prepare('SELECT portrait_url, workshop_url FROM artisan_profiles').all()) {
  if (r.portrait_url) urls.add(r.portrait_url);
  if (r.workshop_url) urls.add(r.workshop_url);
}
for (const r of db.prepare('SELECT cover_image, body FROM stories').all()) {
  if (r.cover_image) urls.add(r.cover_image);
  for (const b of JSON.parse(r.body || '[]')) {
    if (b.type === 'image' && b.url) urls.add(b.url);
  }
}

const missing = [...urls].filter((u) => !fs.existsSync(path.join(process.cwd(), 'public', String(u).replace(/^\//, ''))));
const dupes = db.prepare('SELECT url, COUNT(*) as c FROM product_images GROUP BY url HAVING c > 1').all();

console.log(`Checked ${urls.size} unique asset URLs.`);
console.log(`Missing files: ${missing.length}`);
console.log(`Duplicate product_images URLs: ${dupes.length}`);

if (missing.length > 0) {
  console.error('Missing:\n' + missing.slice(0, 30).join('\n'));
  process.exitCode = 1;
}
if (dupes.length > 0) {
  console.error('Duplicates:', dupes);
  process.exitCode = 1;
}
db.close();
