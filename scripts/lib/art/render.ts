import sharp from 'sharp';
import { makeRng } from './core';

/**
 * Fine paper-grain tile generated deterministically and composited at render
 * time. Rasterising 200+ large SVG feTurbulence filters proved slow and noisy;
 * a tiled overlay gives a gentler, more controllable printed-paper feel.
 */
function grainTile(seed: number, size = 256, amp = 0.11): Buffer {
  const rng = makeRng(seed || 7);
  const buf = Buffer.alloc(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    // averaged draws → gently soft paper grain; light/dark speckles at low alpha
    const n = (rng.next() + rng.next() + rng.next()) / 3 - 0.5;
    const v = n * 2 * amp;
    if (v > 0) {
      buf[i * 4] = 255;
      buf[i * 4 + 1] = 250;
      buf[i * 4 + 2] = 236;
      buf[i * 4 + 3] = Math.round(Math.min(1, v) * 255);
    } else {
      buf[i * 4] = 60;
      buf[i * 4 + 1] = 44;
      buf[i * 4 + 2] = 30;
      buf[i * 4 + 3] = Math.round(Math.min(1, -v) * 255);
    }
  }
  return buf;
}

export interface RasterOpts {
  width?: number;
  quality?: number;
  /** paper grain strength 0..1 (default 0.55) */
  grain?: number;
}

/** Rasterise an SVG string to WebP, applying the paper-grain overlay. */
export async function rasterize(svg: string, outPath: string, o: RasterOpts = {}): Promise<{ size: number }> {
  let pipeline = sharp(Buffer.from(svg));
  if (o.width) pipeline = pipeline.resize({ width: o.width, withoutEnlargement: false });
  const base = await pipeline.png().toBuffer({ resolveWithObject: true });
  const grain = o.grain ?? 0.55;
  let out = sharp(base.data);
  if (grain > 0) {
    const tile = await sharp(grainTile(11, 256, 0.11 * grain), { raw: { width: 256, height: 256, channels: 4 } }).png().toBuffer();
    out = out.composite([{ input: tile, tile: true }]);
  }
  const info = await out.webp({ quality: o.quality ?? 82, effort: 4 }).toFile(outPath);
  return { size: info.size };
}
