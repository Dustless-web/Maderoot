/**
 * Original image generation pipeline for MadeRoot.
 *
 * Every prompt in this file was written specifically for MadeRoot and every
 * output is saved locally under public/images. Two keyless services are used:
 *
 *   - OVHcloud AI Endpoints (Stable Diffusion XL base 1.0), anonymous tier:
 *     2 requests/minute per IP. Reliable, used for the bulk of the catalogue.
 *   - Hugging Face public FLUX.1 [schnell] Space, used opportunistically when
 *     ZeroGPU quota is available (hero / editorial images).
 *
 * The script is resumable: existing valid .webp files are skipped unless
 * --force is passed.
 *
 * Usage:
 *   npx tsx scripts/generate-images.ts --group=editorial
 *   npx tsx scripts/generate-images.ts --group=all
 *   npx tsx scripts/generate-images.ts --group=products --limit=5 --force
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { categories, type RawCategory, type RawProduct } from '../server/src/seed/catalog';
import { artisans } from '../server/src/seed/artisans';
import { stories } from '../server/src/seed/stories';
import { slugify } from '../shared/slug';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(root, 'public');
const RAW_DIR = path.join(root, 'raw-images', 'raw');

const OVH_URL = 'https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/images/generations';
const OVH_MODEL = 'stable-diffusion-xl-base-v10';
const HF_SPACE = 'https://black-forest-labs-flux-1-schnell.hf.space/gradio_api/call/infer';

type Group = 'editorial' | 'makers' | 'stories' | 'products' | 'extras';

interface Job {
  id: string;
  group: Group;
  prompt: string;
  /** Final webp dimensions */
  width: number;
  height: number;
  /** OVHcloud size string */
  ovhSize: '1024x1024' | '1024x1536' | '1536x1024' | '1024x1792' | '1792x1024';
  /** Optional HF FLUX dimensions */
  hfWidth: number;
  hfHeight: number;
  out: string;
  /** Priority bucket: lower runs first */
  priority: number;
  quality?: number;
}

const STYLE =
  'soft diffused natural window light, earthy palette of warm terracotta, ivory cream, deep forest green and sage, authentic handmade texture, premium craft magazine still life photography, shallow depth of field, crisp focus on the hero object';

const NEG = 'blank background, no text, no lettering, no watermark, no people';

function clean(text: string): string {
  return text.replace(/\s+/g, ' ').replace(/\u2014/g, ',').replace(/\u2013/g, '-').trim();
}

function productPrompt(cat: RawCategory, product: RawProduct, index: number): string {
  const scene = cat.scenes[index % cat.scenes.length];
  const materials = product.materials.split(',')[0].trim().toLowerCase();
  return clean(
    `Editorial product photograph of a handmade ${product.title}, ${product.blurb} Crafted from ${materials}. The object is the hero, centered and fully visible, styled on ${scene}. ${STYLE}. Vertical composition, ${NEG}.`,
  );
}

function extraPrompt(cat: RawCategory, product: RawProduct, index: number, variant: 1 | 2): string {
  const scene = cat.scenes[(index + 1) % cat.scenes.length];
  const materials = product.materials.split(',')[0].trim().toLowerCase();
  if (variant === 1) {
    return clean(
      `Overhead flat lay editorial product photograph of a handmade ${product.title}, ${product.blurb} Made from ${materials}, arranged neatly on ${scene} with a few understated styling props near the edges and generous empty space around the object. ${STYLE}. Vertical composition, ${NEG}.`,
    );
  }
  return clean(
    `Intimate close-up macro detail photograph of a handmade ${product.title}, showing the handcrafted surface texture, material grain and finishing details. Made from ${materials}, resting on ${scene}, creamy blurred background. ${STYLE}. Vertical composition, ${NEG}.`,
  );
}

function buildManifest(): Job[] {
  const jobs: Job[] = [];
  const out = (urlPath: string) => path.join(PUBLIC_DIR, urlPath.replace(/^\//, '').split('/').join(path.sep));

  const editorial: Array<{ name: string; w: number; h: number; ovh: Job['ovhSize']; hfW: number; hfH: number; prompt: string }> = [
    {
      name: 'hero-workshop.webp',
      w: 1344,
      h: 768,
      ovh: '1792x1024',
      hfW: 1344,
      hfH: 768,
      prompt:
        'Wide cinematic editorial lifestyle photograph inside an Indian artisan’s sunlit pottery and craft studio, a potter’s hands shaping a terracotta vase on a wheel in the right half of the frame, shelves of handmade ceramics, handloom textiles, brass vessels and woven baskets softly out of focus behind, warm ivory plaster walls, terracotta and forest green accents, morning window light with gentle shadows, earthy palette of cream, terracotta, sage and deep forest green, authentic handmade atmosphere, premium editorial magazine photography, 16:9 horizontal composition with generous empty copy space on the left, no text, no logos, no watermark.',
    },
    {
      name: 'crafted-still-life.webp',
      w: 1216,
      h: 816,
      ovh: '1536x1024',
      hfW: 1216,
      hfH: 816,
      prompt:
        'Curated editorial still life of handmade Indian crafts arranged on a warm ivory plaster surface: a two-tone terracotta vase, a hand-hammered brass bowl, folded indigo block-printed textile, a small cane basket and a handmade paper journal, natural linen cloth draped beneath, soft diffused daylight and long gentle shadows, terracotta, forest green, sand and sage palette, premium design magazine photography, horizontal composition with generous negative space, no text, no logos, no watermark.',
    },
    {
      name: 'artisan-community.webp',
      w: 1344,
      h: 768,
      ovh: '1792x1024',
      hfW: 1344,
      hfH: 768,
      prompt:
        'Warm documentary group portrait of four Indian artisans of different ages and backgrounds standing together in a bright craft courtyard, wearing natural cotton clothing, holding handmade pottery, woven cane and handloom textiles, relaxed genuine smiles, warm ivory walls with naturally dyed fabrics hanging behind them, soft golden afternoon light, dignified editorial magazine photography, earthy terracotta, cream and forest green palette, 16:9 horizontal, no text, no logos, no watermark, avoid distorted faces.',
    },
    {
      name: 'maker-hands-clay.webp',
      w: 1216,
      h: 816,
      ovh: '1536x1024',
      hfW: 1216,
      hfH: 816,
      prompt:
        'Close-up editorial photograph of an Indian woman artisan’s clay-covered hands carefully shaping a wet terracotta bowl on a spinning potter’s wheel, warm ivory studio apron, soft window light from the left, shallow depth of field, earthy terracotta and cream palette, authentic craft documentary photography, horizontal composition, no face, no text, no logos, no watermark.',
    },
    {
      name: 'workshop-pottery.webp',
      w: 1216,
      h: 816,
      ovh: '1536x1024',
      hfW: 1216,
      hfH: 816,
      prompt:
        'Editorial interior photograph of a sunlit Indian pottery studio with rows of freshly thrown terracotta and ivory-glazed pots drying on wooden shelves, a kick wheel dusted with clay, open shelves of glazed bowls and vases, warm ivory plaster wall, soft morning light streaming through a large window, earthy terracotta, sand and forest green palette, craft documentary photography, horizontal composition, no people, no text, no logos, no watermark.',
    },
    {
      name: 'workshop-loom.webp',
      w: 1216,
      h: 816,
      ovh: '1536x1024',
      hfW: 1216,
      hfH: 816,
      prompt:
        'Atmospheric editorial photograph of a traditional wooden handloom with natural-dyed cotton yarn in terracotta, indigo, sage green and ivory, partly woven fabric stretched across the loom, baskets of yarn spools on a terracotta floor, sunbeams through a workshop window with dust motes, warm earthy tones, documentary craft photography, horizontal composition, no people, no text, no logos, no watermark.',
    },
    {
      name: 'workshop-blockprint.webp',
      w: 1216,
      h: 816,
      ovh: '1536x1024',
      hfW: 1216,
      hfH: 816,
      prompt:
        'Editorial photograph inside a Kutch block-printing courtyard, freshly printed indigo and madder red Ajrakh cotton fabric hanging on a line, carved teak printing blocks and copper dye vats in the foreground, warm morning sunlight, earthy terracotta, deep indigo and ivory palette, craft documentary photography, horizontal composition, no people, no text, no logos, no watermark.',
    },
    {
      name: 'workshop-botanicals.webp',
      w: 1216,
      h: 816,
      ovh: '1536x1024',
      hfW: 1216,
      hfH: 816,
      prompt:
        'Editorial photograph of a sunlit Wayanad veranda workshop table with hand-poured soy candles in amber glass jars, handmade soap bars on a bamboo tray, a terracotta oil burner, bundles of drying lemongrass, lavender and rose petals, lush green foliage softly blurred beyond the railing, warm golden morning light, sage, cream and terracotta palette, craft documentary photography, horizontal composition, no people, no text, no logos, no watermark.',
    },
    {
      name: 'workshop-paper.webp',
      w: 1216,
      h: 816,
      ovh: '1536x1024',
      hfW: 1216,
      hfH: 816,
      prompt:
        'Editorial photograph inside a Kolkata handmade paper studio, freshly pulled sheets of cotton rag paper hanging from a clothesline in a courtyard, a wooden vat of pale pulp, bamboo papermaking screen, stacks of deckle-edged paper and spools of linen thread on a workbench, soft warm morning light, ivory, sand and cream palette, craft documentary photography, horizontal composition, no people, no text, no logos, no watermark.',
    },
    {
      name: 'about-studio.webp',
      w: 1216,
      h: 816,
      ovh: '1536x1024',
      hfW: 1216,
      hfH: 816,
      prompt:
        'Editorial still life photograph of a craftsperson’s workbench by a window: a half-finished hand-bound journal, waxed thread, brass scissors, a cup of chai, clay bowl of indigo dye, folded handloom cloth and a small stack of handmade paper, warm ivory plaster wall, soft late afternoon light, calm lived-in atmosphere, earthy palette, craft magazine photography, horizontal composition, no people, no text, no logos, no watermark.',
    },
  ];

  for (const e of editorial) {
    jobs.push({
      id: `editorial/${e.name}`,
      group: 'editorial',
      prompt: e.prompt,
      width: e.w,
      height: e.h,
      ovhSize: e.ovh,
      hfWidth: e.hfW,
      hfHeight: e.hfH,
      out: out(`/images/editorial/${e.name}`),
      priority: 0,
      quality: 84,
    });
  }

  for (const a of artisans) {
    jobs.push({
      id: `maker/${a.slug}`,
      group: 'makers',
      prompt: clean(
        `${a.portraitPrompt} Natural candid expression, environmental craft portrait, soft natural light, earthy terracotta and cream palette, editorial craft magazine photography, vertical portrait composition.`,
      ),
      width: 896,
      height: 1120,
      ovhSize: '1024x1536',
      hfWidth: 896,
      hfHeight: 1120,
      out: out(`/images/makers/${a.slug}.webp`),
      priority: 2,
      quality: 82,
    });
  }

  for (const s of stories) {
    jobs.push({
      id: `story/${s.slug}`,
      group: 'stories',
      prompt: clean(`${s.coverPrompt}`),
      width: 1216,
      height: 816,
      ovhSize: '1536x1024',
      hfWidth: 1216,
      hfHeight: 816,
      out: out(s.coverImage),
      priority: 3,
      quality: 82,
    });
  }

  for (const cat of categories) {
    cat.products.forEach((product, index) => {
      const slug = slugify(product.title);
      jobs.push({
        id: `product/${cat.slug}/${slug}`,
        group: 'products',
        prompt: productPrompt(cat, product, index),
        width: 896,
        height: 1120,
        ovhSize: '1024x1536',
        hfWidth: 896,
        hfHeight: 1120,
        out: out(`/images/products/${cat.slug}/${slug}.webp`),
        priority: product.featured ? 1 : 4,
        quality: 80,
      });
      if (product.gallery) {
        for (let v = 1; v <= product.gallery; v++) {
          jobs.push({
            id: `extra/${cat.slug}/${slug}-detail-${v}`,
            group: 'extras',
            prompt: extraPrompt(cat, product, index, v as 1 | 2),
            width: 896,
            height: 1120,
            ovhSize: '1024x1536',
            hfWidth: 896,
            hfHeight: 1120,
            out: out(`/images/products/${cat.slug}/${slug}-detail-${v}.webp`),
            priority: 5,
            quality: 80,
          });
        }
      }
    });
  }

  return jobs;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// ---------------------------------------------------------------------------
// OVHcloud SDXL (anonymous)
// ---------------------------------------------------------------------------

let lastOvhStart = 0;
let ovhGapMs = 31500;

async function ovhGenerate(job: Job, attempt = 1): Promise<Buffer> {
  const wait = lastOvhStart + ovhGapMs - Date.now();
  if (wait > 0) await sleep(wait);
  lastOvhStart = Date.now();
  try {
    const res = await fetch(OVH_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: OVH_MODEL, prompt: job.prompt, n: 1, size: job.ovhSize, response_format: 'b64_json' }),
      signal: AbortSignal.timeout(120000),
    });
    if (res.status === 429) {
      const retryAfter = Number(res.headers.get('retry-after') || 0);
      ovhGapMs = Math.min(45000, ovhGapMs + 1500);
      lastOvhStart = Date.now();
      await sleep(Math.max(20, retryAfter || Math.ceil(ovhGapMs / 1000)) * 1000);
      if (attempt >= 8) throw new Error('rate limited repeatedly');
      return ovhGenerate(job, attempt + 1);
    }
    if (!res.ok) {
      const text = (await res.text()).slice(0, 300);
      throw new Error(`OVH HTTP ${res.status}: ${text}`);
    }
    const json = (await res.json()) as { data?: Array<{ b64_json?: string; url?: string }> };
    const item = json.data?.[0];
    if (item?.b64_json) return Buffer.from(item.b64_json, 'base64');
    if (item?.url) {
      const img = await fetch(item.url, { signal: AbortSignal.timeout(60000) });
      if (!img.ok) throw new Error(`OVH image download HTTP ${img.status}`);
      return Buffer.from(await img.arrayBuffer());
    }
    throw new Error('OVH response contained no image');
  } catch (err) {
    if (attempt >= 5) throw err;
    const pause = 8000 * attempt;
    console.warn(`  retry ${attempt} for ${job.id} in ${Math.round(pause / 1000)}s: ${(err as Error).message}`);
    await sleep(pause);
    return ovhGenerate(job, attempt + 1);
  }
}

// ---------------------------------------------------------------------------
// Hugging Face FLUX.1 [schnell] Space (optional, used for 16:9 hero images)
// ---------------------------------------------------------------------------

async function hfGenerate(job: Job, seed: number): Promise<Buffer> {
  const start = await fetch(HF_SPACE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ data: [job.prompt, seed, false, job.hfWidth, job.hfHeight, 4] }),
    signal: AbortSignal.timeout(30000),
  });
  if (!start.ok) throw new Error(`HF start HTTP ${start.status}`);
  const { event_id } = (await start.json()) as { event_id?: string };
  if (!event_id) throw new Error('HF returned no event id');
  const sse = await fetch(`${HF_SPACE}/${event_id}`, { signal: AbortSignal.timeout(150000) });
  const text = await sse.text();
  if (/event: error/i.test(text)) throw new Error('HF generation error (quota or load)');
  const lines = text.split(/\r?\n/).filter((l) => l.startsWith('data:')).map((l) => l.slice(5).trim());
  const last = lines[lines.length - 1];
  if (!last) throw new Error('HF empty response');
  const parsed = JSON.parse(last);
  const url = (Array.isArray(parsed) ? parsed[0] : parsed)?.url as string | undefined;
  if (!url) throw new Error('HF response missing url');
  const img = await fetch(url, { signal: AbortSignal.timeout(60000) });
  if (!img.ok) throw new Error(`HF image download HTTP ${img.status}`);
  return Buffer.from(await img.arrayBuffer());
}

function hashSeed(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (Math.abs(h) % 2147483000) + 1;
}

// ---------------------------------------------------------------------------

function isValidWebp(file: string): boolean {
  try {
    if (!fs.existsSync(file)) return false;
    const stat = fs.statSync(file);
    if (stat.size < 4000) return false;
    const fd = fs.openSync(file, 'r');
    const head = Buffer.alloc(12);
    fs.readSync(fd, head, 0, 12, 0);
    fs.closeSync(fd);
    return head.subarray(0, 4).toString('ascii') === 'RIFF' && head.subarray(8, 12).toString('ascii') === 'WEBP';
  } catch {
    return false;
  }
}

async function processAndSave(job: Job, raw: Buffer): Promise<void> {
  fs.mkdirSync(RAW_DIR, { recursive: true });
  fs.writeFileSync(path.join(RAW_DIR, job.id.replace(/[\\/]/g, '__') + '.png'), raw);
  fs.mkdirSync(path.dirname(job.out), { recursive: true });
  const tmp = job.out + '.tmp';
  await sharp(raw)
    .resize(job.width, job.height, { fit: 'cover', position: 'centre' })
    .webp({ quality: job.quality ?? 80, effort: 4 })
    .toFile(tmp);
  fs.renameSync(tmp, job.out);
}

async function main() {
  const args = process.argv.slice(2);
  const getArg = (name: string) => {
    const hit = args.find((a) => a.startsWith(`--${name}=`));
    return hit ? hit.split('=')[1] : undefined;
  };
  const group = (getArg('group') ?? 'all') as Group | 'all';
  const limit = getArg('limit') ? Number(getArg('limit')) : undefined;
  const force = args.includes('--force');
  const provider = (getArg('provider') ?? 'ovh') as 'ovh' | 'hf';

  let jobs = buildManifest();
  if (group !== 'all') jobs = jobs.filter((j) => j.group === group);
  jobs.sort((a, b) => a.priority - b.priority);
  const pending = jobs.filter((j) => force || !isValidWebp(j.out));
  const toRun = limit ? pending.slice(0, limit) : pending;

  console.log(
    `[${new Date().toISOString()}] Manifest ${jobs.length} jobs (group=${group}); ${pending.length} missing; running ${toRun.length} via ${provider.toUpperCase()}.`,
  );

  let done = 0;
  let failed = 0;
  for (const job of toRun) {
    const t0 = Date.now();
    try {
      let raw: Buffer;
      if (provider === 'hf') {
        raw = await hfGenerate(job, hashSeed(job.id));
      } else {
        raw = await ovhGenerate(job);
      }
      await processAndSave(job, raw);
      done++;
      const size = fs.statSync(job.out).size;
      const secs = ((Date.now() - t0) / 1000).toFixed(1);
      console.log(`[${done + failed}/${toRun.length}] ok ${job.id} (${size}b, ${secs}s)`);
    } catch (err) {
      failed++;
      console.error(`[${done + failed}/${toRun.length}] FAIL ${job.id}: ${(err as Error).message}`);
    }
  }
  console.log(`[${new Date().toISOString()}] Finished. generated=${done} failed=${failed} skipped=${jobs.length - toRun.length}`);
  if (failed > 0) process.exitCode = 1;
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
