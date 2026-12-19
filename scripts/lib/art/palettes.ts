import { C, darken, lighten, makeRng } from './core';
import type { Ctx } from './types';

const CATEGORY_COLORS: Record<string, string[]> = {
  'terracotta-ceramics': [C.terra, '#E3CFB2', C.indigo, C.sage, C.charcoal, C.amber, '#EFE4D2'],
  'handloom-weaves': [C.forest, C.terra, '#D3B693', C.indigo, C.sage, C.ochre, '#EAE0CE'],
  'woodcraft-carving': [C.wood, C.woodLight, C.woodDark, C.chestnut, '#B58555', '#7C5836'],
  'handmade-jewellery': [C.brass, C.silver, C.terra, C.forest, C.brassLight, '#B5B0A6'],
  'baskets-cane': [C.cane, C.caneLight, C.caneDark, C.jute, '#D9B77E', '#BF9457'],
  'block-print-natural-dye': [C.indigo, C.madder, C.sage, C.forest, C.terra, '#EDE3D0', C.ochre],
  'embroidery-threadwork': ['#EFE6D6', C.terra, C.rose, C.forest, C.mustard, C.plum, C.sage],
  'brass-metalwork': [C.brass, C.brassDark, C.copper, C.brassLight, '#BA8C46'],
  'paper-book-arts': [C.kraft, C.sage, C.terra, '#8D9BA8', '#D5BE9B', C.forest, '#E8DCC8'],
  'leather-craft': [C.chestnut, C.espresso, '#A9744A', '#7B4A2C', C.olive, '#9C6B3F'],
  'folk-art-painting': [C.terra, C.forest, C.ochre, C.indigo, C.charcoal, C.madder, '#E8DCC4'],
  'natural-home-ritual': [C.amber, C.rose, C.sage, C.charcoal, C.honey, '#D8B195', C.olive],
  'crochet-macrame-soft-crafts': ['#EFE7D8', C.sage, C.terra, C.mustard, '#D8BE9B', C.rose, C.forest],
};

interface Rule {
  re: RegExp;
  color: string;
}

/** Colour names in the copy win over category defaults, so "Indigo Dusk Dupatta" stays indigo. */
const COLOR_RULES: Rule[] = [
  { re: /indigo|neel\b|midnight|evening/i, color: C.indigo },
  { re: /espresso/i, color: C.espresso },
  { re: /chestnut/i, color: C.chestnut },
  { re: /charcoal|soot|iron black|black\b/i, color: C.charcoal },
  { re: /turmeric|mustard|honey amber|golden/i, color: C.mustard },
  { re: /sage/i, color: C.sage },
  { re: /forest|moss/i, color: C.forest },
  { re: /madder/i, color: C.madder },
  { re: /terracotta|rust\b|sunrise/i, color: C.terra },
  { re: /amber/i, color: C.amber },
  { re: /rose|pink clay|blush/i, color: C.rose },
  { re: /lavender/i, color: '#A58BA8' },
  { re: /sand\b|sandstone/i, color: '#D2B48E' },
  { re: /honey|beeswax/i, color: C.honey },
  { re: /jewel/i, color: C.plum },
  { re: /teal/i, color: C.teal },
  { re: /silver|oxidised/i, color: C.silver },
  { re: /copper/i, color: C.copper },
  { re: /olive/i, color: C.olive },
];

export function deriveCtx(categorySlug: string, title: string, blurb: string, materials: string, seed: number, detail = false): Ctx {
  const rng = makeRng(seed);
  const pal = CATEGORY_COLORS[categorySlug] ?? [C.terra, C.sage, C.indigo, C.ochre];
  const text = `${title} ${blurb} ${materials}`;
  let a = pal[seed % pal.length];
  let override = false;
  for (const rule of COLOR_RULES) {
    if (rule.re.test(title)) {
      a = rule.color;
      override = true;
      break;
    }
  }
  if (!override) {
    // weaker match: materials, then blurb
    for (const rule of COLOR_RULES) {
      if (rule.re.test(materials) || rule.re.test(blurb)) {
        a = rule.color;
        break;
      }
    }
  }
  // White / ivory objects: keep body light, pick a richer secondary
  const isIvory = a === '#EFE6D6' || a === C.ivory || a === '#EFE4D2' || a === '#EAE0CE';
  if (isIvory) a = '#F1E8D8';
  const others = pal.filter((p) => p !== a && Math.abs(hueish(p) - hueish(a)) > 0);
  const b = others[rng.int(0, others.length - 1)] ?? C.terra;
  const c = others.filter((p) => p !== b)[rng.int(0, Math.max(0, others.length - 2))] ?? C.ochre;
  const n = rng.pick(['#F6EFE2', '#F3EADB', C.ivory]);
  let metal: string | undefined;
  if (/brass/i.test(materials)) metal = C.brass;
  if (/silver/i.test(materials)) metal = C.silver;
  if (/copper/i.test(materials)) metal = C.copper;
  if (/gold/i.test(text)) metal = metal ?? C.brassLight;
  const d = darken(a, a === C.silver || a === '#F1E8D8' ? 0.5 : 0.42);
  void lighten;
  return { rng, a, b, c, n, d, metal, detail };
}

function hueish(hex: string): number {
  return hex
    .replace('#', '')
    .split('')
    .reduce((s, ch) => s + parseInt(ch, 16), 0);
}
