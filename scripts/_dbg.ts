import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { C, hashSeed } from './lib/art/core';
import { deriveCtx } from './lib/art/palettes';
import { scene, styleFor } from './lib/art/scene';
import * as V from './lib/art/vessels';

const seed = hashSeed('Sunrise Two-Tone Vase');
const ctx = deriveCtx('terracotta-ceramics', 'Sunrise Two-Tone Vase', 'blurb', 'Terracotta clay', seed);
const svg = scene({ accent: C.terra, seed, heroSvg: V.vaseBottle(ctx, { twoTone: true }), scale: 1.12, style: styleFor(seed) });
const dir = path.join(process.env.TEMP!, 'opencode', 'preview');
fs.writeFileSync(path.join(dir, 'dbg.svg'), svg);
await sharp(Buffer.from(svg), { density: 96 }).png().toFile(path.join(dir, 'dbg-raw.png'));
const meta = await sharp(path.join(dir, 'dbg-raw.png')).metadata();
console.log(meta.width, meta.height, meta.channels, meta.depth, meta.space);
const raw = await sharp(path.join(dir, 'dbg-raw.png')).raw().toBuffer({ resolveWithObject: true });
console.log('raw info', raw.info.width, raw.info.height, raw.info.channels);
