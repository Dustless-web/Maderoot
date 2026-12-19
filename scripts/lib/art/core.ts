/**
 * Core drawing utilities for the MadeRoot original illustration engine.
 *
 * Every product, maker, story and editorial illustration in MadeRoot is drawn
 * from scratch by the code in scripts/lib/art using seeded vector geometry.
 * Nothing is fetched, traced or sampled from stock libraries — the only
 * external pixels in the project are the two AI-generated hero photographs in
 * public/images/editorial that are documented in the README.
 */

export const W = 896;
export const H = 1120;
export const BASE = 900;

export const INK = '#3A2C23';
export const INK_SOFT = '#5B4638';

export interface Rng {
  next(): number;
  range(a: number, b: number): number;
  int(a: number, b: number): number;
  pick<T>(arr: readonly T[]): T;
  chance(p: number): boolean;
  shuffle<T>(arr: readonly T[]): T[];
}

export function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function makeRng(seed: number): Rng {
  let s = (seed >>> 0) || 1;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const rng: Rng = {
    next,
    range: (a, b) => a + (b - a) * next(),
    int: (a, b) => Math.floor(a + (b - a + 1) * next()),
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    chance: (p) => next() < p,
    shuffle: (arr) => {
      const copy = [...arr];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    },
  };
  return rng;
}

// ---------------------------------------------------------------------------
// Colour helpers
// ---------------------------------------------------------------------------

function parseHex(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  return [parseInt(full.slice(0, 2), 16), parseInt(full.slice(2, 4), 16), parseInt(full.slice(4, 6), 16)];
}

export function mix(a: string, b: string, t: number): string {
  const A = parseHex(a);
  const B = parseHex(b);
  const c = A.map((v, i) => Math.round(v + (B[i] - v) * Math.max(0, Math.min(1, t))));
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

export const lighten = (c: string, t: number) => mix(c, '#FFF9EE', t);
export const darken = (c: string, t: number) => mix(c, '#241811', t);
export const alpha = (hex: string, a: number) => {
  const [r, g, b] = parseHex(hex);
  return `rgba(${r},${g},${b},${a})`;
};

/** Brand + material colour vocabulary */
export const C = {
  ink: INK,
  ivory: '#FAF7F0',
  cream: '#F3EADB',
  paper: '#F7F1E5',
  sand: '#E7D9C6',
  sandDark: '#CDB897',
  terra: '#B8664D',
  terraDark: '#964C37',
  terraLight: '#D99C84',
  blush: '#E4BFAE',
  forest: '#294B3B',
  forestMid: '#3E6350',
  forestLight: '#7E9A88',
  sage: '#A5B39A',
  sageLight: '#CBD5C2',
  sageDark: '#7A8C6F',
  olive: '#7C8757',
  moss: '#5F7350',
  brass: '#C79A55',
  brassLight: '#E4C383',
  brassDark: '#8F6A30',
  copper: '#B06A45',
  copperLight: '#DB9C75',
  silver: '#C4C1B8',
  silverDark: '#8E8B83',
  silverLight: '#EAE7DF',
  indigo: '#33435F',
  indigoDark: '#232F47',
  indigoLight: '#6F82A1',
  madder: '#A64B3A',
  madderDark: '#7F3528',
  rose: '#C98D7D',
  roseDark: '#A5685A',
  ochre: '#D29B45',
  mustard: '#D7A63F',
  amber: '#C47A30',
  amberDark: '#9A5A1F',
  honey: '#E0AE5E',
  wood: '#9B6A43',
  woodLight: '#C18F60',
  woodDark: '#6E4729',
  chestnut: '#8B5330',
  espresso: '#5C3925',
  charcoal: '#3B3833',
  charcoalLight: '#5C5850',
  kraft: '#C9AE86',
  cane: '#D2A760',
  caneLight: '#E3C48C',
  caneDark: '#AA7F41',
  jute: '#B59165',
  clay: '#D8B195',
  grey: '#9A968C',
  black: '#2C2925',
  white: '#FFFDF8',
  teal: '#3F6F6B',
  mauve: '#9B7E8C',
  plum: '#6B4354',
} as const;

// ---------------------------------------------------------------------------
// Path / shape helpers
// ---------------------------------------------------------------------------

let uidCounter = 0;
export function uid(prefix = 'u'): string {
  uidCounter += 1;
  return `${prefix}${uidCounter.toString(36)}`;
}
export function resetUid(): void {
  uidCounter = 0;
}

export const f = (n: number) => (Math.round(n * 10) / 10).toString();

/** Point on a quadratic bezier */
export function qPoint(p0: [number, number], p1: [number, number], p2: [number, number], t: number): [number, number] {
  const m = 1 - t;
  return [m * m * p0[0] + 2 * m * t * p1[0] + t * t * p2[0], m * m * p0[1] + 2 * m * t * p1[1] + t * t * p2[1]];
}

/** Direction (radians) of a quadratic bezier at t */
export function qAngle(p0: [number, number], p1: [number, number], p2: [number, number], t: number): number {
  const dx = 2 * (1 - t) * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]);
  const dy = 2 * (1 - t) * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]);
  return Math.atan2(dy, dx);
}

/** Leaf shape starting at (x,y) pointing along angle */
export function leafPath(x: number, y: number, len: number, width: number, angle: number): string {
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  const nx = -dy;
  const ny = dx;
  const tipX = x + dx * len;
  const tipY = y + dy * len;
  const c1x = x + dx * len * 0.42 + nx * width;
  const c1y = y + dy * len * 0.42 + ny * width;
  const c2x = x + dx * len * 0.42 - nx * width;
  const c2y = y + dy * len * 0.42 - ny * width;
  return `M ${f(x)} ${f(y)} Q ${f(c1x)} ${f(c1y)} ${f(tipX)} ${f(tipY)} Q ${f(c2x)} ${f(c2y)} ${f(x)} ${f(y)} Z`;
}

export interface ShapeOpts {
  sw?: number;
  ink?: string;
  stroke?: boolean;
  opacity?: number;
  fillOpacity?: number;
  dash?: string;
}

/**
 * Filled shape with clipped decoration layer and an ink outline on top.
 * `deco` is SVG authored in the same coordinate space; it is clipped to `d`.
 */
export function shape(d: string, fill: string, deco = '', o: ShapeOpts = {}): string {
  const id = uid('c');
  const strokeAttr = o.stroke === false ? '' : ` stroke="${o.ink ?? INK}" stroke-width="${o.sw ?? 5.5}" stroke-linejoin="round" stroke-linecap="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}`;
  const outline = strokeAttr ? `<path d="${d}" fill="none"${strokeAttr}/>` : '';
  return (
    `<clipPath id="${id}"><path d="${d}"/></clipPath>` +
    `<g${o.opacity !== undefined ? ` opacity="${o.opacity}"` : ''}>` +
    `<path d="${d}" fill="${fill}"${fill !== 'none' ? ` fill-opacity="${o.fillOpacity ?? 1}"` : ''}/>` +
    (deco ? `<g clip-path="url(#${id})">${deco}</g>` : '') +
    outline +
    `</g>`
  );
}

/** Stroke-only path */
export function stroke(d: string, color = INK, sw = 5, o: { opacity?: number; dash?: string; cap?: string } = {}): string {
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="${o.cap ?? 'round'}"${o.opacity !== undefined ? ` opacity="${o.opacity}"` : ''}${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`;
}

/** Soft highlight or shading arc clipped by caller */
export function gloss(d: string, color = '#FFFFFF', opacity = 0.32, sw = 10): string {
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" opacity="${opacity}"/>`;
}

export function shadeFill(d: string, color = '#2A1A10', opacity = 0.16): string {
  return `<path d="${d}" fill="${color}" opacity="${opacity}"/>`;
}

export function ell(cx: number, cy: number, rx: number, ry: number, fill: string, o: { stroke?: string; sw?: number; opacity?: number; rotate?: number } = {}): string {
  return `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}"${o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw ?? 5}"` : ''}${o.opacity !== undefined ? ` opacity="${o.opacity}"` : ''}${o.rotate ? ` transform="rotate(${f(o.rotate)} ${f(cx)} ${f(cy)})"` : ''}/>`;
}

export function circ(cx: number, cy: number, r: number, fill: string, o: { stroke?: string; sw?: number; opacity?: number } = {}): string {
  return ell(cx, cy, r, r, fill, o);
}

export function rect(x: number, y: number, w: number, h: number, fill: string, o: { rx?: number; stroke?: string; sw?: number; opacity?: number } = {}): string {
  return `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${f(o.rx ?? 0)}" fill="${fill}"${o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw ?? 5}" stroke-linejoin="round"` : ''}${o.opacity !== undefined ? ` opacity="${o.opacity}"` : ''}/>`;
}

export function line(x1: number, y1: number, x2: number, y2: number, color = INK, sw = 4, opacity = 1): string {
  return `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" opacity="${opacity}"/>`;
}

// ---------------------------------------------------------------------------
// Pattern helpers — intended to be used inside a clipped `deco` layer.
// ---------------------------------------------------------------------------

export function dotsGrid(x0: number, y0: number, w: number, h: number, step: number, color: string, r = 5, opacity = 1, stagger = false): string {
  let out = '';
  let row = 0;
  for (let y = y0; y <= y0 + h; y += step, row++) {
    const off = stagger && row % 2 ? step / 2 : 0;
    for (let x = x0 + off; x <= x0 + w; x += step) {
      out += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${color}" opacity="${opacity}"/>`;
    }
  }
  return out;
}

export function dotsScatter(x0: number, y0: number, w: number, h: number, n: number, color: string, rMin: number, rMax: number, rng: Rng, opacity = 1): string {
  let out = '';
  for (let i = 0; i < n; i++) {
    out += `<circle cx="${f(rng.range(x0, x0 + w))}" cy="${f(rng.range(y0, y0 + h))}" r="${f(rng.range(rMin, rMax))}" fill="${color}" opacity="${f(opacity * rng.range(0.5, 1))}"/>`;
  }
  return out;
}

export function stripesH(x0: number, y0: number, w: number, h: number, gap: number, color: string, sw = 6, opacity = 1): string {
  let out = '';
  for (let y = y0; y <= y0 + h; y += gap) out += `<rect x="${f(x0)}" y="${f(y - sw / 2)}" width="${f(w)}" height="${f(sw)}" fill="${color}" opacity="${opacity}"/>`;
  return out;
}

export function stripesV(x0: number, y0: number, w: number, h: number, gap: number, color: string, sw = 6, opacity = 1): string {
  let out = '';
  for (let x = x0; x <= x0 + w; x += gap) out += `<rect x="${f(x - sw / 2)}" y="${f(y0)}" width="${f(sw)}" height="${f(h)}" fill="${color}" opacity="${opacity}"/>`;
  return out;
}

/** Simple five/six-petal folk flower */
export function flower(cx: number, cy: number, r: number, petals: number, petalColor: string, centreColor: string, o: { opacity?: number; stroke?: string; sw?: number; rotate?: number } = {}): string {
  let out = '';
  const rot = ((o.rotate ?? 0) * Math.PI) / 180;
  for (let i = 0; i < petals; i++) {
    const a = rot + (i / petals) * Math.PI * 2;
    const px = cx + Math.cos(a) * r * 0.58;
    const py = cy + Math.sin(a) * r * 0.58;
    out += `<ellipse cx="${f(px)}" cy="${f(py)}" rx="${f(r * 0.46)}" ry="${f(r * 0.3)}" fill="${petalColor}"${o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw ?? 2}"` : ''}${o.opacity !== undefined ? ` opacity="${o.opacity}"` : ''} transform="rotate(${f((a * 180) / Math.PI)} ${f(px)} ${f(py)})"/>`;
  }
  out += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 0.24)}" fill="${centreColor}"/>`;
  return out;
}

/** Scalloped border along a straight edge (returns path d) */
export function scallop(x0: number, y: number, x1: number, r: number): string {
  const n = Math.max(1, Math.round(Math.abs(x1 - x0) / (r * 2)));
  const step = (x1 - x0) / n;
  let d = `M ${f(x0)} ${f(y)}`;
  for (let i = 0; i < n; i++) {
    const sx = x0 + step * i;
    const sweep = step > 0 ? 1 : 0;
    d += ` A ${f(Math.abs(step) / 2)} ${f(r)} 0 0 ${sweep} ${f(sx + step)} ${f(y)}`;
  }
  return d;
}

/** Wavy horizontal line path */
export function wave(x0: number, x1: number, y: number, amp: number, periods: number): string {
  const len = (x1 - x0) / periods;
  let d = `M ${f(x0)} ${f(y)}`;
  for (let i = 0; i < periods; i++) {
    const sx = x0 + i * len;
    d += ` q ${f(len / 2)} ${f(i % 2 === 0 ? -amp : amp)} ${f(len)} 0`;
  }
  return d;
}

/** Fringe / tassels along an edge */
export function fringe(x0: number, y0: number, x1: number, y1: number, count: number, len: number, color: string, rng: Rng, o: { sw?: number; sway?: number; opacity?: number } = {}): string {
  let out = '';
  const dx = (x1 - x0) / Math.max(1, count - 1);
  const dy = (y1 - y0) / Math.max(1, count - 1);
  const nx = -(y1 - y0);
  const ny = x1 - x0;
  const nl = Math.hypot(nx, ny) || 1;
  for (let i = 0; i < count; i++) {
    const px = x0 + dx * i;
    const py = y0 + dy * i;
    const sway = rng.range(-(o.sway ?? 6), o.sway ?? 6);
    const l = len * rng.range(0.85, 1.12);
    out += `<path d="M ${f(px)} ${f(py)} q ${f((nx / nl) * l * 0.1 + sway)} ${f((ny / nl) * l * 0.5)} ${f((nx / nl) * l + sway)} ${f((ny / nl) * l)}" fill="none" stroke="${color}" stroke-width="${o.sw ?? 3}" stroke-linecap="round" opacity="${o.opacity ?? 1}"/>`;
  }
  return out;
}

// ---------------------------------------------------------------------------
// Global defs + overlays
// ---------------------------------------------------------------------------

export function defs(): string {
  return `<defs>
    <filter id="rough" x="-8%" y="-8%" width="116%" height="116%">
      <feTurbulence type="fractalNoise" baseFrequency="0.032" numOctaves="2" seed="7" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="3.4" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <filter id="roughSoft" x="-8%" y="-8%" width="116%" height="116%">
      <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="1" seed="3" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="2" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <filter id="blur6" x="-150%" y="-350%" width="400%" height="800%"><feGaussianBlur stdDeviation="6"/></filter>
    <filter id="blur14" x="-60%" y="-160%" width="220%" height="420%"><feGaussianBlur stdDeviation="14"/></filter>
    <filter id="blur28" x="-50%" y="-90%" width="200%" height="280%"><feGaussianBlur stdDeviation="28"/></filter>
  </defs>`;
}

/** Final grain, vignette, light wash and optional paper frame */
export function overlays(seed: number, o: { frame?: boolean; vignette?: number; grain?: number; w?: number; h?: number } = {}): string {
  const w = o.w ?? W;
  const h = o.h ?? H;
  const grainOp = o.grain ?? 0.26;
  const rng = makeRng(seed);
  const frame = o.frame === false ? '' : `<rect x="26" y="26" width="${w - 52}" height="${h - 52}" fill="none" stroke="${INK}" stroke-width="2" opacity="0.16"/>`;
  let dust = '';
  for (let i = 0; i < 22; i++) {
    dust += `<circle cx="${f(rng.range(40, w - 40))}" cy="${f(rng.range(40, h - 40))}" r="${f(rng.range(0.6, 1.7))}" fill="${INK}" opacity="${f(rng.range(0.04, 0.11))}"/>`;
  }
  void grainOp;
  return `${dust}${frame}`;
}

// ---------------------------------------------------------------------------
// Background sets
// ---------------------------------------------------------------------------

export type SetStyle = 'arch' | 'sun' | 'niche' | 'drape' | 'blocks' | 'halo';

export interface Bg {
  svg: string;
  tableY: number;
  tint: string;
  table: string;
}

function walls(accent: string, rng: Rng, o: { light?: boolean } = {}): { wallTop: string; wallBottom: string; tableTop: string; tableFront: string; tint: string; tint2: string } {
  const warm = rng.pick(['#FAF5EB', '#F8F1E4', '#F9F3E8', '#F6EEE0']);
  const wallTop = mix(o.light ? '#FDFAF3' : warm, accent, 0.035);
  const wallBottom = mix(mix(warm, C.sand, 0.4), accent, 0.08);
  const tableTop = mix(mix(C.sand, C.cream, 0.32), accent, 0.08);
  const tableFront = darken(mix(C.sand, accent, 0.12), 0.04);
  const tint = mix(accent, C.ivory, 0.52);
  const tint2 = mix(accent, C.ivory, 0.26);
  return { wallTop, wallBottom, tableTop, tableFront, tint, tint2 };
}

export function buildBackground(accent: string, rng: Rng, style: SetStyle, o: { tableY?: number; light?: boolean } = {}): Bg {
  const tableY = o.tableY ?? BASE + 6;
  const { wallTop, wallBottom, tableTop, tableFront, tint, tint2 } = walls(accent, rng, o);
  const cx = W / 2 + rng.range(-26, 26);
  let set = '';

  if (style === 'arch') {
    const w = rng.range(372, 428);
    const top = rng.range(270, 330);
    const r = w / 2;
    const x0 = cx - r;
    const x1 = cx + r;
    const d = `M ${f(x0)} ${tableY} L ${f(x0)} ${f(top + r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x1)} ${f(top + r)} L ${f(x1)} ${tableY} Z`;
    set += shape(d, tint, shadeFill(`M ${f(x0)} ${f(top + r)} L ${f(x0)} ${tableY} L ${f(x0 + 70)} ${tableY} L ${f(x0 + 70)} ${f(top + 40)} Z`, darken(tint, 0.4), 0.14), { stroke: false });
    set += `<path d="${d}" fill="none" stroke="${darken(tint, 0.35)}" stroke-width="2.5" opacity="0.4"/>`;
    // inner echo arch
    set += `<path d="M ${f(x0 + 26)} ${tableY} L ${f(x0 + 26)} ${f(top + r)} A ${f(r - 26)} ${f(r - 26)} 0 0 1 ${f(x1 - 26)} ${f(top + r)} L ${f(x1 - 26)} ${tableY}" fill="none" stroke="${C.ivory}" stroke-width="2.5" opacity="0.55"/>`;
  } else if (style === 'sun') {
    const cy = rng.range(470, 540);
    const r = rng.range(236, 276);
    set += circ(cx, cy, r, tint);
    set += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r + 24)}" fill="none" stroke="${tint2}" stroke-width="3" opacity="0.55"/>`;
    // horizon band
    set += rect(0, tableY - 86, W, 86, tint2, { opacity: 0.4 });
    set += dotsScatter(cx - r, cy - r, r * 2, r * 2, 14, C.ivory, 2, 5, rng, 0.5);
  } else if (style === 'niche') {
    const w = rng.range(540, 600);
    const x0 = cx - w / 2;
    const top = rng.range(230, 280);
    const d = `M ${f(x0)} ${tableY} L ${f(x0)} ${f(top + w / 2)} A ${f(w / 2)} ${f(w / 2)} 0 0 1 ${f(x0 + w)} ${f(top + w / 2)} L ${f(x0 + w)} ${tableY} Z`;
    set += shape(d, tint, shadeFill(`M ${f(x0)} ${f(top + 120)} L ${f(x0 + w)} ${f(top + 120)} L ${f(x0 + w)} ${f(top + 240)} L ${f(x0)} ${f(top + 240)} Z`, darken(tint, 0.4), 0.1), { stroke: false });
    set += `<path d="${d}" fill="none" stroke="${darken(tint, 0.3)}" stroke-width="3" opacity="0.45"/>`;
    set += `<path d="M ${f(x0 - 30)} ${tableY} L ${f(x0 - 30)} ${f(top + w / 2)} A ${f(w / 2 + 30)} ${f(w / 2 + 30)} 0 0 1 ${f(x0 + w + 30)} ${f(top + w / 2)} L ${f(x0 + w + 30)} ${tableY}" fill="none" stroke="${tint2}" stroke-width="2.5" opacity="0.5"/>`;
  } else if (style === 'drape') {
    // hanging cloth folds
    const x0 = rng.range(180, 240);
    const x1 = W - x0;
    const n = 5;
    const step = (x1 - x0) / n;
    for (let i = 0; i < n; i++) {
      const sx = x0 + i * step;
      const col = i % 2 === 0 ? tint : mix(tint, C.ivory, 0.32);
      const fold = rng.range(-8, 8);
      const d = `M ${f(sx)} 0 L ${f(sx + step)} 0 L ${f(sx + step + fold)} ${tableY} Q ${f(sx + step / 2 + fold)} ${tableY + 26} ${f(sx + fold)} ${tableY} Z`;
      set += `<path d="${d}" fill="${col}"/>`;
      set += `<path d="M ${f(sx + step)} 0 L ${f(sx + step + fold)} ${tableY}" stroke="${darken(col, 0.3)}" stroke-width="2.5" opacity="0.35" fill="none"/>`;
    }
    set += `<path d="M ${f(x0 + 30)} 0 L ${f(x0 + 30)} ${tableY}" stroke="${C.ivory}" stroke-width="4" opacity="0.35"/>`;
  } else if (style === 'blocks') {
    const bw = rng.range(430, 520);
    const bx = cx - bw / 2 - rng.range(0, 30);
    const by = rng.range(250, 300);
    set += shape(`M ${f(bx + 26)} ${f(by)} L ${f(bx + bw - 26)} ${f(by)} Q ${f(bx + bw)} ${f(by)} ${f(bx + bw)} ${f(by + 26)} L ${f(bx + bw)} ${tableY} L ${f(bx)} ${tableY} L ${f(bx)} ${f(by + 26)} Q ${f(bx)} ${f(by)} ${f(bx + 26)} ${f(by)} Z`, tint, '', { stroke: false });
    set += circ(cx + rng.range(150, 200), rng.range(470, 560), rng.range(110, 150), tint2, { opacity: 0.72 });
    set += rect(rng.range(70, 120), rng.range(560, 660), rng.range(90, 130), rng.range(140, 220), mix(C.sage, C.ivory, 0.3), { rx: 16, opacity: 0.55 });
    set += `<path d="M ${f(cx + 120)} 820 q 40 -60 90 -10" fill="none" stroke="${C.ivory}" stroke-width="3" opacity="0.5"/>`;
  } else {
    // halo
    const cy = rng.range(480, 540);
    set += circ(cx, cy, rng.range(200, 236), tint, { opacity: 0.85 });
    set += `<circle cx="${f(cx)}" cy="${f(cy)}" r="292" fill="none" stroke="${tint2}" stroke-width="30" opacity="0.35"/>`;
    set += `<circle cx="${f(cx)}" cy="${f(cy)}" r="330" fill="none" stroke="${tint2}" stroke-width="2.5" opacity="0.55" stroke-dasharray="2 14" stroke-linecap="round"/>`;
  }

  const bgId = uid('bg');
  const beamId = uid('beam');
  const tableId = uid('tb');
  const burst = `
    <linearGradient id="${bgId}" x1="0" y1="0" x2="0.25" y2="1">
      <stop offset="0" stop-color="${wallTop}"/><stop offset="1" stop-color="${wallBottom}"/>
    </linearGradient>
    <linearGradient id="${tableId}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${tableTop}"/><stop offset="1" stop-color="${tableFront}"/>
    </linearGradient>
    <linearGradient id="${beamId}" x1="0" y1="0" x2="0.8" y2="1">
      <stop offset="0" stop-color="#FFF8E9" stop-opacity="0.55"/><stop offset="0.55" stop-color="#FFF8E9" stop-opacity="0.12"/><stop offset="1" stop-color="#FFF8E9" stop-opacity="0"/>
    </linearGradient>`;

  const wall = `<rect y="0" width="${W}" height="${H}" fill="url(#${bgId})"/>`;
  const table = `<rect x="0" y="${f(tableY)}" width="${W}" height="${f(H - tableY)}" fill="url(#${tableId})"/>` +
    `<rect x="0" y="${f(tableY)}" width="${W}" height="5" fill="${mix(tableTop, C.ivory, 0.35)}" opacity="0.8"/>` +
    `<rect x="0" y="${f(tableY)}" width="${W}" height="16" fill="${darken(tableFront, 0.3)}" opacity="0.16"/>` +
    dotsScatter(0, tableY, W, H - tableY, 42, darken(tableFront, 0.3), 0.8, 2.4, rng, 0.18);

  const sun = `<radialGradient id="${bgId}Sun"><stop offset="0" stop-color="#FFF7E6" stop-opacity="0.9"/><stop offset="0.55" stop-color="#FFF7E6" stop-opacity="0.32"/><stop offset="1" stop-color="#FFF7E6" stop-opacity="0"/></radialGradient><ellipse cx="${f(rng.range(120, 260))}" cy="${f(rng.range(80, 180))}" rx="460" ry="360" fill="url(#${bgId}Sun)" opacity="0.75"/>`;
  const beamD = `M -40 -20 L ${f(W * 0.42)} -20 L ${f(W + 60)} ${f(tableY + 30)} L ${f(W - 190)} ${f(tableY + 30)} Z`;
  const beam = `<path d="${beamD}" fill="url(#${beamId})"/>`;

  return {
    svg: burst + wall + set + sun + table + beam,
    tableY,
    tint,
    table: tableTop,
  };
}

/** Soft blurred contact shadow on the table */
export function groundShadow(cx: number, baseY: number, rx: number, opacity = 0.3, ry = 22): string {
  return `<ellipse cx="${f(cx + 14)}" cy="${f(baseY + 6)}" rx="${f(rx)}" ry="${f(ry)}" fill="#38251A" opacity="${opacity}" filter="url(#blur14)"/><ellipse cx="${f(cx)}" cy="${f(baseY + 2)}" rx="${f(rx * 0.62)}" ry="${f(ry * 0.5)}" fill="#2A1B12" opacity="${f(opacity * 0.9)}" filter="url(#blur6)"/>`;
}

// ---------------------------------------------------------------------------
// Botanical props (drawn in canvas coordinates)
// ---------------------------------------------------------------------------

/** Single broad leaf (banana/palm-like) */
export function frondProp(x: number, y: number, h: number, lean: number, color: string, rng: Rng, o: { sw?: number } = {}): string {
  const p0: [number, number] = [x, y];
  const p1: [number, number] = [x + lean * 0.35, y - h * 0.62];
  const p2: [number, number] = [x + lean, y - h];
  let out = '';
  const n = rng.int(9, 12);
  for (let i = 1; i <= n; i++) {
    const t = 0.12 + (i / (n + 1)) * 0.86;
    const [px, py] = qPoint(p0, p1, p2, t);
    const ang = qAngle(p0, p1, p2, t);
    const len = h * 0.34 * Math.pow(Math.sin(Math.PI * Math.min(1, t + 0.12)), 0.6) + 26;
    const col = i % 2 ? color : mix(color, C.ink, 0.12);
    out += `<path d="${leafPath(px, py, len, len * 0.16, ang - 0.95 - rng.range(0, 0.2))}" fill="${col}" opacity="0.95"/>`;
    out += `<path d="${leafPath(px, py + 6, len * 0.92, len * 0.14, ang + 0.95 + rng.range(0, 0.2))}" fill="${mix(col, C.ivory, 0.12)}" opacity="0.92"/>`;
  }
  out += `<path d="M ${f(p0[0])} ${f(p0[1])} Q ${f(p1[0])} ${f(p1[1])} ${f(p2[0])} ${f(p2[1])}" fill="none" stroke="${darken(color, 0.3)}" stroke-width="${o.sw ?? 5}" stroke-linecap="round"/>`;
  return out;
}

/** Eucalyptus-like branch with round leaves */
export function eucalyptusProp(x: number, y: number, h: number, lean: number, color: string, rng: Rng): string {
  const p0: [number, number] = [x, y];
  const p1: [number, number] = [x + lean * 0.2, y - h * 0.7];
  const p2: [number, number] = [x + lean, y - h];
  let out = '';
  const n = rng.int(7, 10);
  for (let i = 1; i <= n; i++) {
    const t = 0.16 + (i / (n + 1)) * 0.82;
    const [px, py] = qPoint(p0, p1, p2, t);
    const ang = qAngle(p0, p1, p2, t);
    const r = (h * 0.062) * (1 - t * 0.45) + 8;
    const side = i % 2 ? 1 : -1;
    const lx = px + Math.cos(ang + side * 1.25) * r * 0.95;
    const ly = py + Math.sin(ang + side * 1.25) * r * 0.95;
    const col = side > 0 ? color : mix(color, C.ivory, 0.2);
    out += `<ellipse cx="${f(lx)}" cy="${f(ly)}" rx="${f(r)}" ry="${f(r * 0.82)}" fill="${col}" stroke="${darken(color, 0.25)}" stroke-width="2" opacity="0.96" transform="rotate(${f(rng.range(-40, 40))} ${f(lx)} ${f(ly)})"/>`;
  }
  const [tx, ty] = qPoint(p0, p1, p2, 0.98);
  out += `<ellipse cx="${f(tx + 4)}" cy="${f(ty - 4)}" rx="${f(h * 0.035)}" ry="${f(h * 0.03)}" fill="${mix(color, C.ivory, 0.15)}" stroke="${darken(color, 0.25)}" stroke-width="2"/>`;
  out += `<path d="M ${f(p0[0])} ${f(p0[1])} Q ${f(p1[0])} ${f(p1[1])} ${f(p2[0])} ${f(p2[1])}" fill="none" stroke="${darken(color, 0.35)}" stroke-width="4" stroke-linecap="round"/>`;
  return out;
}

/** Cluster of dried grasses with seed heads */
export function grassProp(x: number, y: number, h: number, lean: number, color: string, rng: Rng): string {
  let out = '';
  const blades = rng.int(6, 9);
  for (let i = 0; i < blades; i++) {
    const spread = (i / (blades - 1) - 0.5) * 2;
    const bx = x + spread * 22 + rng.range(-6, 6);
    const tipX = x + lean + spread * h * 0.28 + rng.range(-18, 18);
    const tipY = y - h * rng.range(0.72, 1.02);
    const cx = x + lean * 0.25 + spread * h * 0.06;
    const cy = y - h * 0.55;
    const col = i % 3 === 0 ? mix(color, C.ink, 0.16) : i % 3 === 1 ? color : mix(color, C.ivory, 0.22);
    out += `<path d="M ${f(bx)} ${f(y)} Q ${f(cx)} ${f(cy)} ${f(tipX)} ${f(tipY)}" fill="none" stroke="${col}" stroke-width="${f(rng.range(3.2, 5))}" stroke-linecap="round"/>`;
    if (rng.chance(0.75)) {
      const ang = Math.atan2(tipY - cy, tipX - cx);
      for (let k = 0; k < 4; k++) {
        const px = tipX - Math.cos(ang) * k * 12;
        const py = tipY - Math.sin(ang) * k * 12;
        out += `<ellipse cx="${f(px)}" cy="${f(py)}" rx="8" ry="4.4" fill="${mix(col, C.ochre, 0.5)}" transform="rotate(${f((ang * 180) / Math.PI + (k % 2 ? 28 : -28))} ${f(px)} ${f(py)})"/>`;
      }
    }
  }
  return out;
}

/** Small sprig lying flat or standing */
export function sprig(x: number, y: number, len: number, angle: number, color: string, rng: Rng, leafSize = 1): string {
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  const p0: [number, number] = [x, y];
  const p1: [number, number] = [x + dx * len * 0.5 - dy * len * 0.12, y + dy * len * 0.5 + dx * len * 0.12];
  const p2: [number, number] = [x + dx * len, y + dy * len];
  let out = `<path d="M ${f(x)} ${f(y)} Q ${f(p1[0])} ${f(p1[1])} ${f(p2[0])} ${f(p2[1])}" fill="none" stroke="${darken(color, 0.3)}" stroke-width="3.4" stroke-linecap="round"/>`;
  const n = Math.max(4, Math.round(len / 34));
  for (let i = 1; i <= n; i++) {
    const t = i / (n + 0.6);
    const [px, py] = qPoint(p0, p1, p2, t);
    const ang = qAngle(p0, p1, p2, t);
    const l = len * 0.19 * leafSize * (1 - t * 0.35);
    out += `<path d="${leafPath(px, py, l, l * 0.26, ang - 0.8)}" fill="${i % 2 ? color : mix(color, C.ivory, 0.2)}"/>`;
    out += `<path d="${leafPath(px, py, l, l * 0.26, ang + 0.8)}" fill="${i % 2 ? mix(color, C.ink, 0.1) : color}"/>`;
  }
  return out;
}

/** A scattering of petals / small dots on the table foreground */
export function scatter(x: number, y: number, spread: number, n: number, colors: string[], rng: Rng, size = 7): string {
  let out = '';
  for (let i = 0; i < n; i++) {
    const px = x + rng.range(-spread, spread);
    const py = y + rng.range(-spread * 0.22, spread * 0.22);
    const c = rng.pick(colors);
    out += `<ellipse cx="${f(px)}" cy="${f(py)}" rx="${f(size * rng.range(0.6, 1.15))}" ry="${f(size * rng.range(0.3, 0.6))}" fill="${c}" opacity="0.9" transform="rotate(${f(rng.range(-50, 50))} ${f(px)} ${f(py)})"/>`;
  }
  return out;
}

/** Transform wrapper for hero drawings (local coords, baseline 0,0) */
export function hero(cx: number, baseY: number, scale: number, inner: string, rotate = 0): string {
  return `<g transform="translate(${f(cx)} ${f(baseY)})${rotate ? ` rotate(${f(rotate)})` : ''} scale(${f(scale)})">${inner}</g>`;
}

/** Compose a finished SVG document */
export function svgDoc(inner: string, w = W, h = H): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${defs()}${inner}</svg>`;
}
