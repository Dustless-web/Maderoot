/**
 * Fast, deterministic local asset builder for MadeRoot.
 *
 * Uses the seeded editorial SVG art studio in scripts/lib/art/ to produce a
 * unique, title-and-material-matched WebP image for EVERY product, gallery
 * detail shot, maker portrait, and journal story cover in the catalogue.
 *
 * Usage:
 *   npx tsx scripts/build-local-assets.ts
 *   npx tsx scripts/build-local-assets.ts --force
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { categories, type RawCategory, type RawProduct } from '../server/src/seed/catalog';
import { artisans } from '../server/src/seed/artisans';
import { stories } from '../server/src/seed/stories';
import { uniqueSlug } from '../shared/slug';
import { hashSeed, resetUid, type SetStyle } from './lib/art/core';
import { deriveCtx } from './lib/art/palettes';
import { scene, styleFor } from './lib/art/scene';
import { rasterize } from './lib/art/render';
import * as V from './lib/art/vessels';
import * as T from './lib/art/textiles';
import * as W from './lib/art/wood';
import * as J from './lib/art/jewellery';
import * as B from './lib/art/baskets';
import * as Br from './lib/art/brass';
import * as P from './lib/art/paper';
import * as H from './lib/art/home';
import * as X from './lib/art/extra';
import type { Ctx } from './lib/art/types';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(root, 'public');
const FORCE = process.argv.includes('--force');

function outPath(urlPath: string): string {
  return path.join(PUBLIC_DIR, urlPath.replace(/^\//, '').split('/').join(path.sep));
}

function drawProduct(cat: RawCategory, product: RawProduct, c: Ctx, idx: number): { svg: string; scale?: number; shadowRx?: number } {
  const t = product.title.toLowerCase();
  switch (cat.slug) {
    case 'terracotta-ceramics': {
      if (t.includes('moon jar')) return { svg: V.vaseMoon(c) };
      if (t.includes('bud vase')) return { svg: V.vaseBudTrio(c), scale: 1.18 };
      if (t.includes('vase')) return { svg: V.vaseBottle(c, { twoTone: true, drips: idx % 2 === 1 }) };
      if (t.includes('platter')) return { svg: V.platterOval(c, { motif: 'olive' }), scale: 1.05 };
      if (t.includes('wall plate')) return { svg: V.plateRound(c, { motif: 'flowers', stand: true }), scale: 1.08 };
      if (t.includes('dinner set')) return { svg: V.dinnerSet(c), scale: 1.04 };
      if (t.includes('planter')) return { svg: V.planter(c, { plant: true, tall: idx % 2 === 0 }), scale: 1.02 };
      if (t.includes('cup')) return { svg: V.cupKulhad(c), scale: 1.15 };
      if (t.includes('mug')) return { svg: V.mug(c, { thumbRest: true }), scale: 1.12 };
      if (t.includes('jar')) return { svg: V.jar(c, { drips: true, cork: true }), scale: 1.08 };
      if (t.includes('pitcher')) return { svg: V.pitcher(c), scale: 1.02 };
      if (t.includes('roaster')) return { svg: V.roaster(c), scale: 1.06 };
      if (t.includes('handi')) return { svg: V.handi(c), scale: 1.06 };
      if (t.includes('tea light')) return { svg: V.diyaSet(c), scale: 1.12 };
      if (t.includes('incense')) return { svg: V.incenseTower(c), scale: 1.08 };
      if (t.includes('white slip')) return { svg: V.bowlWide(c, { slip: true }), scale: 1.06 };
      return { svg: V.bowlDeep(c, { rimColor: c.b, swirl: idx % 2 === 0 }), scale: 1.08 };
    }
    case 'handloom-weaves': {
      const pats = ['ikat', 'stripe', 'border', 'check', 'floral'] as const;
      const pat = pats[idx % pats.length];
      if (t.includes('sari')) return { svg: T.sareeHang(c, { pattern: pat }), scale: 1.02 };
      if (t.includes('dupatta') || t.includes('stole') || t.includes('scarf')) return { svg: T.drapeHang(c, { pattern: pat }), scale: 1.04 };
      if (t.includes('cushion')) return { svg: T.cushion(c, { pattern: pat }), scale: 1.08 };
      if (t.includes('runner') || t.includes('placemat')) return { svg: T.tableCloth(c, { pattern: pat }), scale: 1.06 };
      if (t.includes('towel')) return { svg: T.towelRail(c, { towels: 2, pattern: pat }), scale: 1.04 };
      if (t.includes('napkin')) return { svg: T.flatStack(c, { pattern: pat, count: 4 }), scale: 1.08 };
      if (t.includes('yardage')) return { svg: T.fabricBolt(c, { pattern: pat, sheet: true }), scale: 1.02 };
      if (t.includes('chatai')) return { svg: T.flatStack(c, { pattern: 'stripe', count: 2, w: 320 }), scale: 1.04 };
      return { svg: T.fabricStack(c, { pattern: pat }), scale: 1.06 };
    }
    case 'woodcraft-carving': {
      if (t.includes('keepsake')) return { svg: W.carvedBox(c, { jaali: true }), scale: 1.08 };
      if (t.includes('serving board')) return { svg: W.servingBoard(c, { round: false }), scale: 1.04 };
      if (t.includes('fruit bowl')) return { svg: W.woodBowl(c, { pedestal: true, fruits: true }), scale: 1.04 };
      if (t.includes('bowl')) return { svg: W.woodBowl(c, { pedestal: idx % 2 === 0 }), scale: 1.08 };
      if (t.includes('spice box')) return { svg: W.spiceBox(c), scale: 1.06 };
      if (t.includes('mirror')) return { svg: W.wallMirror(c, { square: false }), scale: 1.02 };
      if (t.includes('elephant')) return { svg: W.elephantToy(c, { puzzle: true }), scale: 1.08 };
      if (t.includes('stacking')) return { svg: W.elephantToy(c, { stacking: true }), scale: 1.08 };
      if (t.includes('bookend')) return { svg: W.bookends(c), scale: 1.08 };
      if (t.includes('roller')) return { svg: W.rollingSet(c), scale: 1.06 };
      if (t.includes('coaster')) return { svg: W.coasters(c, { shape: idx % 2 ? 'square' : 'round' }), scale: 1.1 };
      if (t.includes('stamp')) return { svg: W.blockStamps(c), scale: 1.06 };
      if (t.includes('jharokha')) return { svg: W.jharokhaFrame(c), scale: 1.02 };
      if (t.includes('photo frame')) return { svg: W.photoFrame(c, { inner: 'botanical' }), scale: 1.02 };
      if (t.includes('bedside tray')) return { svg: W.bedsideTray(c), scale: 1.06 };
      if (t.includes('honey dipper')) return { svg: W.honeyDipper(c), scale: 1.08 };
      if (t.includes('shelf')) return { svg: W.archShelf(c), scale: 1.02 };
      return { svg: W.rotiBox(c), scale: 1.08 };
    }
    case 'handmade-jewellery': {
      if (t.includes('jhumka')) return { svg: J.earrings(c, 'jhumka'), scale: 1.16 };
      if (t.includes('clay earring')) return { svg: J.earrings(c, 'clay'), scale: 1.16 };
      if (t.includes('fish')) return { svg: J.earrings(c, 'fish'), scale: 1.16 };
      if (t.includes('hoop')) return { svg: J.earrings(c, 'hoop'), scale: 1.16 };
      if (t.includes('stud')) return { svg: J.earrings(c, 'kundan'), scale: 1.18 };
      if (t.includes('choker')) return { svg: J.necklace(c, 'choker'), scale: 1.1 };
      if (t.includes('pendant')) return { svg: J.necklace(c, 'pendant'), scale: 1.1 };
      if (t.includes('tikka')) return { svg: J.necklace(c, 'tikka'), scale: 1.12 };
      if (t.includes('necklace')) return { svg: J.necklace(c, 'collar'), scale: 1.08 };
      if (t.includes('peacock ring')) return { svg: J.ring(c, 'peacock'), scale: 1.18 };
      if (t.includes('ring')) return { svg: J.ring(c, 'dome'), scale: 1.18 };
      if (t.includes('cuff')) return { svg: J.cuff(c), scale: 1.14 };
      if (t.includes('bangle')) return { svg: J.bangles(c, { engraved: t.includes('silver') }), scale: 1.12 };
      if (t.includes('anklet') || t.includes('payal')) return { svg: J.anklets(c, false), scale: 1.12 };
      if (t.includes('bracelet')) return { svg: J.charmBracelet(c), scale: 1.14 };
      return { svg: J.brooch(c), scale: 1.16 };
    }
    case 'baskets-cane': {
      if (t.includes('moon basket')) return { svg: B.liddedBasket(c, { open: false }) };
      if (t.includes('tote')) return { svg: B.wovenTote(c) };
      if (t.includes('winnowing')) return { svg: B.winnowingTray(c, { fruit: true }) };
      if (t.includes('lampshade')) return { svg: B.caneLampshade(c) };
      if (t.includes('market')) return { svg: B.marketBasket(c, { veg: true }) };
      if (t.includes('storage duo')) return { svg: B.nestingBaskets(c) };
      if (t.includes('wall disc')) return { svg: B.wallDisc(c) };
      if (t.includes('fruit bowl')) return { svg: B.pedestalBowl(c, { fruit: true, weave: true }) };
      if (t.includes('planter sleeve')) return { svg: B.planterSleeve(c) };
      if (t.includes('tiffin')) return { svg: B.tiffinBasket(c) };
      if (t.includes('magazine')) return { svg: B.magazineRack(c) };
      if (t.includes('steamer')) return { svg: V.steamers(c) };
      if (t.includes('picnic')) return { svg: B.picnicCaddy(c) };
      if (t.includes('hanging')) return { svg: B.hangingCone(c) };
      if (t.includes('serving tray')) return { svg: B.caneServingTray(c, { contents: 'tea' }) };
      return { svg: B.spiralCoasters(c) };
    }
    case 'block-print-natural-dye': {
      const pats = ['floral', 'ajrakh', 'block', 'dots', 'ikat'] as const;
      const pat = pats[idx % pats.length];
      if (t.includes('bedcover')) return { svg: T.fabricStack(c, { pattern: pat }), scale: 1.04 };
      if (t.includes('runner') || t.includes('table cloth')) return { svg: T.tableCloth(c, { pattern: pat }), scale: 1.04 };
      if (t.includes('cushion')) return { svg: T.cushion(c, { pattern: pat }), scale: 1.08 };
      if (t.includes('stole') || t.includes('dupatta') || t.includes('scarf')) return { svg: T.drapeHang(c, { pattern: pat }), scale: 1.04 };
      if (t.includes('apron')) return { svg: T.apron(c, { pattern: pat, pocket: true }), scale: 1.04 };
      if (t.includes('napkin')) return { svg: T.flatStack(c, { pattern: 'dots', count: 4 }), scale: 1.08 };
      if (t.includes('yardage')) return { svg: T.fabricBolt(c, { pattern: pat, sheet: true }), scale: 1.02 };
      if (t.includes('bandana')) return { svg: T.bandana(c, { pattern: pat }), scale: 1.1 };
      if (t.includes('curtain')) return { svg: T.curtain(c, { pattern: pat }), scale: 1.02 };
      return { svg: T.giftWrapSet(c), scale: 1.08 };
    }
    case 'embroidery-threadwork': {
      if (t.includes('wall') || t.includes('tree of life')) return { svg: X.embroideryPiece(c, 'art') };
      if (t.includes('coaster')) return { svg: X.embroideryPiece(c, 'coasters') };
      if (t.includes('pouch') || t.includes('clutch')) return { svg: X.embroideryPiece(c, 'pouch') };
      if (t.includes('stole') || t.includes('dupatta') || t.includes('blanket')) return { svg: T.drapeHang(c, { pattern: 'floral' }) };
      if (t.includes('runner') || t.includes('mats')) return { svg: T.tableCloth(c, { pattern: 'floral' }) };
      return { svg: X.embroideryPiece(c, 'cushion') };
    }
    case 'brass-metalwork': {
      if (t.includes('lamp')) return { svg: Br.tableLamp(c) };
      if (t.includes('urli')) return { svg: Br.brassUrli(c) };
      if (t.includes('bowl')) return { svg: Br.hammeredBowl(c) };
      if (t.includes('bell')) return { svg: Br.templeBell(c) };
      if (t.includes('tray')) return { svg: Br.engravedTray(c) };
      if (t.includes('planter on stand')) return { svg: Br.planterOnStand(c) };
      if (t.includes('hanging planter')) return { svg: Br.hangingPlanterBrass(c) };
      if (t.includes('elephant')) return { svg: Br.elephantFigurine(c) };
      if (t.includes('knocker')) return { svg: Br.doorKnocker(c) };
      if (t.includes('copper water bottle')) return { svg: V.copperBottle(c) };
      if (t.includes('diya')) return { svg: Br.brassDiyaPair(c) };
      if (t.includes('bookmark')) return { svg: Br.moonBookmark(c) };
      if (t.includes('spoon')) return { svg: Br.brassSpoons(c) };
      if (t.includes('clock')) return { svg: Br.brassWallClock(c) };
      if (t.includes('mirror')) return { svg: W.wallMirror(c, { square: true, metal: true }) };
      return { svg: Br.boatIncense(c) };
    }
    case 'paper-book-arts': {
      if (t.includes('journal') || t.includes('writing pad')) return { svg: P.copticJournal(c, { open: idx % 2 === 1 }) };
      if (t.includes('sketchbook') || t.includes('art book')) return { svg: P.sketchbook(c) };
      if (t.includes('card') || t.includes('envelope') || t.includes('bookmark')) return { svg: P.botanicalCards(c) };
      if (t.includes('marbled') || t.includes('eco-printed')) return { svg: P.marbledNotebooks(c) };
      if (t.includes('lamp')) return { svg: P.paperLampshade(c) };
      if (t.includes('box')) return { svg: P.papierMacheBox(c) };
      if (t.includes('tag')) return { svg: P.giftTags(c) };
      return { svg: P.accordionAlbum(c) };
    }
    case 'leather-craft': {
      if (t.includes('tote')) return { svg: X.leatherBag(c, 'tote') };
      if (t.includes('satchel')) return { svg: X.leatherBag(c, 'satchel') };
      if (t.includes('crossbody')) return { svg: X.leatherBag(c, 'crossbody') };
      if (t.includes('coin pouch')) return { svg: X.leatherBag(c, 'pouch') };
      if (t.includes('sleeve')) return { svg: X.leatherBag(c, 'sleeve') };
      if (t.includes('passport')) return { svg: X.leatherSmall(c, 'passport') };
      if (t.includes('journal') || t.includes('bookmark')) return { svg: X.leatherSmall(c, 'journal') };
      if (t.includes('belt')) return { svg: X.leatherSmall(c, 'belt') };
      if (t.includes('key ring')) return { svg: X.leatherSmall(c, 'keyring') };
      if (t.includes('strap')) return { svg: X.leatherSmall(c, 'strap') };
      if (t.includes('organiser')) return { svg: X.leatherSmall(c, 'organiser') };
      if (t.includes('cable roll')) return { svg: X.leatherSmall(c, 'roll') };
      if (t.includes('glasses')) return { svg: X.leatherSmall(c, 'glasses') };
      if (t.includes('frame')) return { svg: W.photoFrame(c, { tooled: true, inner: 'hills' }) };
      return { svg: X.leatherSmall(c, 'wallet') };
    }
    case 'folk-art-painting': {
      const tradition = t.includes('madhubani') ? 'madhubani' : t.includes('warli') ? 'warli' : 'gond';
      return { svg: X.folkPainting(c, tradition, product.title), scale: 1.02, shadowRx: 180 };
    }
    case 'natural-home-ritual': {
      if (t.includes('soy candle')) return { svg: V.candleJar(c, { label: true }) };
      if (t.includes('beeswax honeycomb')) return { svg: V.candleTapers(c) };
      if (t.includes('clay pot')) return { svg: V.candlePot(c) };
      if (t.includes('rose & clay soap')) return { svg: H.soapStack(c, { garnish: 'rose', bars: 3 }) };
      if (t.includes('charcoal')) return { svg: H.soapStack(c, { garnish: 'charcoal', bars: 2 }) };
      if (t.includes('turmeric')) return { svg: H.soapWrapped(c) };
      if (t.includes('incense sticks')) return { svg: V.incenseSticks(c) };
      if (t.includes('incense cones')) return { svg: V.incenseCones(c) };
      if (t.includes('diffuser')) return { svg: V.diffuserPot(c) };
      if (t.includes('bath salt')) return { svg: V.bathSaltJar(c) };
      if (t.includes('coconut')) return { svg: H.coconutBowl(c) };
      if (t.includes('mist')) return { svg: V.sprayBottle(c) };
      if (t.includes('wraps')) return { svg: H.beeswaxWraps(c) };
      if (t.includes('steamer')) return { svg: H.showerSteamers(c) };
      if (t.includes('sachet')) return { svg: H.sachets(c) };
      return { svg: V.oilBurner(c) };
    }
    case 'crochet-macrame-soft-crafts': {
      if (t.includes('elephant')) return { svg: X.macramePiece(c, 'elephant') };
      if (t.includes('dreamcatcher')) return { svg: X.macramePiece(c, 'dreamcatcher') };
      if (t.includes('hanger')) return { svg: X.macramePiece(c, 'hanger') };
      if (t.includes('coaster')) return { svg: X.macramePiece(c, 'coasters') };
      if (t.includes('market bag')) return { svg: X.macramePiece(c, 'bag') };
      if (t.includes('basket')) return { svg: X.macramePiece(c, 'basket') };
      if (t.includes('runner')) return { svg: T.tableCloth(c, { pattern: 'stripe' }) };
      if (t.includes('blanket')) return { svg: T.fabricStack(c, { pattern: 'check' }) };
      return { svg: X.macramePiece(c, 'wall') };
    }
    default:
      return { svg: V.vaseBottle(c, { twoTone: true }) };
  }
}

async function main() {
  const t0 = Date.now();
  let written = 0;
  let skipped = 0;

  // 1. Products & Gallery details (matching seed.ts slug generation exactly)
  const usedSlugs = new Set<string>();
  const accentBySlug = new Map<string, string>();
  for (const cat of categories) {
    accentBySlug.set(cat.slug, cat.accent);
    for (let i = 0; i < cat.products.length; i++) {
      const product = cat.products[i];
      const slug = uniqueSlug(product.title, usedSlugs);
      const url = `/images/products/${cat.slug}/${slug}.webp`;
      const dest = outPath(url);
      if (FORCE || !fs.existsSync(dest)) {
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        resetUid();
        const seed = hashSeed(`${cat.slug}/${slug}`);
        const ctx = deriveCtx(cat.slug, product.title, product.blurb, product.materials, seed, false);
        const drawn = drawProduct(cat, product, ctx, i);
        const svg = scene({
          accent: cat.accent,
          seed,
          heroSvg: drawn.svg,
          scale: drawn.scale ?? 1.08,
          shadowRx: drawn.shadowRx,
          style: styleFor(seed),
        });
        await rasterize(svg, dest, { width: 640, quality: 82, grain: 0.45 });
        written++;
      } else {
        skipped++;
      }

      if (product.gallery) {
        const baseStyle: SetStyle = styleFor(hashSeed(`${cat.slug}/${slug}`));
        for (let g = 1; g <= product.gallery; g++) {
          const dUrl = `/images/products/${cat.slug}/${slug}-detail-${g}.webp`;
          const dDest = outPath(dUrl);
          if (FORCE || !fs.existsSync(dDest)) {
            resetUid();
            const dSeed = hashSeed(`${cat.slug}/${slug}-detail-${g}`);
            const dCtx = deriveCtx(cat.slug, product.title, product.blurb, product.materials, dSeed, true);
            const drawn = drawProduct(cat, product, dCtx, i + g);
            const dSvg = scene({
              accent: cat.accent,
              seed: dSeed,
              heroSvg: drawn.svg,
              scale: (drawn.scale ?? 1.08) * (g === 1 ? 1.06 : 1.12),
              shadowRx: drawn.shadowRx,
              style: styleFor(dSeed, baseStyle),
              detail: g === 2,
            });
            await rasterize(dSvg, dDest, { width: 640, quality: 82, grain: 0.45 });
            written++;
          } else {
            skipped++;
          }
        }
      }
    }
  }

  // 2. Makers (17 illustrated editorial portraits)
  for (const a of artisans) {
    const dest = outPath(`/images/makers/${a.slug}.webp`);
    if (FORCE || !fs.existsSync(dest)) {
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      resetUid();
      const cat = categories.find((c) => c.slug === a.craftSlug);
      const svg = X.renderMakerPortrait(a.slug, a.displayName, cat?.name ?? 'Handmade Craft', a.location, cat?.accent ?? '#B8664D', hashSeed(a.slug));
      await rasterize(svg, dest, { width: 640, quality: 84, grain: 0.45 });
      written++;
    } else {
      skipped++;
    }
  }

  // 3. Stories (8 editorial covers)
  for (const s of stories) {
    const dest = outPath(s.coverImage);
    if (FORCE || !fs.existsSync(dest)) {
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      resetUid();
      const accent = (s.categorySlug && accentBySlug.get(s.categorySlug)) || '#B8664D';
      const svg = X.renderStoryCover(s.slug, s.title, s.categorySlug, accent, hashSeed(s.slug));
      await rasterize(svg, dest, { width: 960, quality: 84, grain: 0.45 });
      written++;
    } else {
      skipped++;
    }
  }

  // 4. Editorial workshops (5 illustrated scenes)
  const workshops: Array<'pottery' | 'loom' | 'blockprint' | 'paper' | 'botanicals'> = ['pottery', 'loom', 'blockprint', 'paper', 'botanicals'];
  for (const w of workshops) {
    const dest = outPath(`/images/editorial/workshop-${w}.webp`);
    if (FORCE || !fs.existsSync(dest)) {
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      resetUid();
      const svg = X.renderWorkshopScene(w);
      await rasterize(svg, dest, { width: 960, quality: 84, grain: 0.45 });
      written++;
    } else {
      skipped++;
    }
  }

  console.log(`Built MadeRoot local assets: ${written} written, ${skipped} skipped in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
