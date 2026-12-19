import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { C, hashSeed } from './lib/art/core';
import { deriveCtx } from './lib/art/palettes';
import { scene, styleFor } from './lib/art/scene';
import { rasterize } from './lib/art/render';
import * as V from './lib/art/vessels';

const outDir = path.join(process.env.TEMP!, 'opencode', 'preview');
fs.mkdirSync(outDir, { recursive: true });

interface Spec {
  name: string;
  cat: string;
  title: string;
  blurb?: string;
  materials?: string;
  accent: string;
  draw: (c: ReturnType<typeof deriveCtx>) => string;
  scale?: number;
  shadowRx?: number;
  seedOffset?: number;
}

const specs: Spec[] = [
  { name: '01-vase-bottle', cat: 'terracotta-ceramics', title: 'Sunrise Two-Tone Vase', blurb: 'A wheel-thrown vase dipped in ivory glaze', materials: 'Terracotta clay, matte stoneware glaze', accent: C.terra, draw: (c) => V.vaseBottle(c, { twoTone: true }) },
  { name: '02-moon-jar', cat: 'terracotta-ceramics', title: 'Moon Jar in Ash Glaze', blurb: 'A generous wood-fired moon jar with pooled ash glaze', materials: 'Stoneware, wood ash glaze', accent: C.terra, draw: (c) => V.vaseMoon({ ...c, a: '#E6D6BD', b: '#F4ECDD', d: '#9A7F63' }) },
  { name: '03-monsoon-bowl', cat: 'terracotta-ceramics', title: 'Monsoon Serving Bowl', blurb: 'A deep midnight-blue glazed bowl with an unglazed clay rim', materials: 'Terracotta, mineral blue glaze', accent: C.terra, draw: (c) => V.bowlDeep({ ...c, a: C.indigo, b: C.indigoLight }, { rimColor: C.terra }) },
  { name: '04-kulhad', cat: 'terracotta-ceramics', title: 'Kutch Breakfast Cup', blurb: 'A handleless stoneware cup dressed in white slip and iron speckles', materials: 'Stoneware, food-safe glaze', accent: C.terra, draw: (c) => V.cupKulhad({ ...c, a: '#F1E8D8', b: C.charcoalLight }) },
  { name: '05-platter', cat: 'terracotta-ceramics', title: 'Platter of Slow Mornings', blurb: 'An oval serving platter carved with an olive-branch sgraffito', materials: 'Stoneware, clear glaze', accent: C.terra, draw: (c) => V.platterOval({ ...c, a: '#E9DAC2' }, { motif: 'olive' }), scale: 1.05 },
  { name: '06-bud-trio', cat: 'terracotta-ceramics', title: 'Bud Vase Trio', blurb: 'Three miniature wheel-thrown bud vases in terracotta, sage and ivory', materials: 'Terracotta, matte glaze', accent: C.terra, draw: (c) => V.vaseBudTrio({ ...c, a: C.terra, b: C.sage, n: '#F1E8D8', c: C.indigo }), scale: 1.2 },
  { name: '07-planter', cat: 'terracotta-ceramics', title: 'Forest Floor Planter', blurb: 'A roomy planter wearing a moss-green reactive glaze that breaks to rust', materials: 'Stoneware, reactive glaze', accent: C.terra, draw: (c) => V.planter({ ...c, a: '#5D7353', b: '#A7663F', c: C.sage }, { plant: true }), scale: 1.0 },
  { name: '08-dinner-set', cat: 'terracotta-ceramics', title: 'Sandstone Dinner Set', blurb: 'Four hand-glazed dinner plates with a toasted sand speckle', materials: 'Stoneware, food-safe satin glaze', accent: C.terra, draw: (c) => V.dinnerSet({ ...c, a: '#D9C3A2', b: C.terra }), scale: 1.05 },
  { name: '09-mug', cat: 'terracotta-ceramics', title: 'Amber Chai Mug', blurb: 'A sturdy stoneware mug glazed in honey amber', materials: 'Stoneware, lead-free glaze', accent: C.terra, draw: (c) => V.mug({ ...c, a: C.amber, b: C.honey }, { thumbRest: true }), scale: 1.1 },
  { name: '10-jar', cat: 'terracotta-ceramics', title: 'Raindrop Pickle Jar', blurb: 'A lidded jar with an indigo drip glaze', materials: 'Stoneware, cork', accent: C.terra, draw: (c) => V.jar({ ...c, a: '#EDE3D2', b: C.indigo }, { drips: true, cork: true }), scale: 1.1 },
  { name: '11-slip-bowl', cat: 'terracotta-ceramics', title: 'White Slip Serving Bowl', blurb: 'A wide sharing bowl decorated with white slip trailing', materials: 'Terracotta, white slip', accent: C.terra, draw: (c) => V.bowlWide({ ...c, a: C.terra }, { slip: true }), scale: 1.05 },
  { name: '12-pitcher', cat: 'terracotta-ceramics', title: 'Kumbhar Water Pitcher', blurb: 'A porous terracotta pitcher that keeps drinking water cool', materials: 'Unglazed river clay', accent: C.terra, draw: (c) => V.pitcher({ ...c, a: '#C1735A' }), scale: 1.0 },
];

const only = process.argv[2];
const chosen = only ? specs.filter((s) => s.name.includes(only)) : specs;

const thumbs: Buffer[] = [];
for (const s of chosen) {
  const seed = hashSeed(s.title) + (s.seedOffset ?? 0);
  const ctx = deriveCtx(s.cat, s.title, s.blurb ?? '', s.materials ?? '', seed);
  const inner = scene({
    accent: s.accent,
    seed,
    heroSvg: s.draw(ctx),
    scale: s.scale,
    shadowRx: s.shadowRx,
    style: styleFor(seed),
  });
  const t0 = Date.now();
  await rasterize(inner, path.join(outDir, `${s.name}.webp`), { width: 360, quality: 80 });
  const buf = fs.readFileSync(path.join(outDir, `${s.name}.webp`));
  thumbs.push(buf);
  if (only) await rasterize(inner, path.join(outDir, `${s.name}-full.webp`), { quality: 84 });
  console.log('ok', s.name, Date.now() - t0, 'ms');
}

if (!only && thumbs.length) {
  const cols = 4;
  const rows = Math.ceil(thumbs.length / cols);
  const cw = 360;
  const ch = 450;
  const composites = thumbs.map((input, i) => ({ input, left: (i % cols) * cw, top: Math.floor(i / cols) * ch }));
  const sheet = path.join(outDir, 'sheet.webp');
  await sharp({ create: { width: cols * cw, height: rows * ch, channels: 3, background: '#ddd' } }).composite(composites).webp({ quality: 82 }).toFile(sheet);
  console.log('sheet', sheet);
}
