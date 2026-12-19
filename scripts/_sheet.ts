import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { hashSeed, resetUid, type SetStyle } from './lib/art/core';
import { deriveCtx } from './lib/art/palettes';
import { scene, styleFor } from './lib/art/scene';
import { rasterize } from './lib/art/render';

export interface SheetItem {
  title: string;
  cat: string;
  accent: string;
  draw: (c: ReturnType<typeof deriveCtx>) => string;
  scale?: number;
  shadowRx?: number;
  style?: SetStyle;
  detail?: boolean;
  blurb?: string;
  materials?: string;
}

export const outDir = path.join(process.env.TEMP!, 'opencode', 'preview');

export async function renderSheet(name: string, items: SheetItem[], opts: { cols?: number; full?: boolean; tw?: number; th?: number } = {}): Promise<void> {
  fs.mkdirSync(outDir, { recursive: true });
  const cols = opts.cols ?? 5;
  const tw = opts.tw ?? 320;
  const th = opts.th ?? 400;
  const thumbs: Buffer[] = [];
  const t0 = Date.now();
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    resetUid();
    const seed = hashSeed(it.title);
    const ctx = deriveCtx(it.cat, it.title, it.blurb ?? '', it.materials ?? '', seed, it.detail);
    const svg = scene({
      accent: it.accent,
      seed,
      heroSvg: it.draw(ctx),
      scale: it.scale,
      shadowRx: it.shadowRx,
      style: it.style ?? styleFor(seed),
      detail: it.detail,
    });
    const file = path.join(outDir, `_t${i}.webp`);
    await rasterize(svg, file, { width: tw, quality: 78 });
    thumbs.push(fs.readFileSync(file));
    if (opts.full) {
      await rasterize(svg, path.join(outDir, `${name}-${String(i).padStart(2, '0')}.webp`), { quality: 84 });
    }
  }
  const rows = Math.ceil(thumbs.length / cols);
  const composites = thumbs.map((input, i) => ({ input, left: (i % cols) * tw, top: Math.floor(i / cols) * th }));
  const out = path.join(outDir, `${name}.webp`);
  await sharp({ create: { width: cols * tw, height: rows * th, channels: 3, background: '#e6e0d6' } })
    .composite(composites)
    .webp({ quality: 80 })
    .toFile(out);
  console.log(`sheet ${name}: ${items.length} images in ${((Date.now() - t0) / 1000).toFixed(1)}s -> ${out}`);
}
