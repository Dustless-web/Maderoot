import {
  BASE,
  C,
  H,
  W,
  buildBackground,
  eucalyptusProp,
  frondProp,
  grassProp,
  groundShadow,
  hero,
  makeRng,
  mix,
  overlays,
  scatter,
  svgDoc,
  type Rng,
  type SetStyle,
} from './core';

const STYLES: SetStyle[] = ['arch', 'sun', 'niche', 'halo', 'blocks', 'drape', 'arch', 'sun', 'niche'];

export function styleFor(seed: number, exclude?: SetStyle): SetStyle {
  const rng = makeRng(seed + 101);
  let s = STYLES[(seed + rng.int(0, 2)) % STYLES.length];
  if (exclude && s === exclude) s = STYLES[(STYLES.indexOf(s) + 3) % STYLES.length];
  return s;
}

export interface SceneOpts {
  accent: string;
  seed: number;
  /** SVG fragment in local coords (baseline at 0,0, centred on x=0) */
  heroSvg: string;
  /** how big the (already scaled) drawing should sit in the frame */
  scale?: number;
  cx?: number;
  style?: SetStyle;
  /** half-width of the contact shadow in final pixels */
  shadowRx?: number;
  props?: boolean;
  detail?: boolean;
  frame?: boolean;
  petals?: string[];
  /** fade table strip shorter for some compositions */
  tableY?: number;
}

/** Props sitting on the table behind the hero object */
export function propCluster(rng: Rng, side: 'left' | 'right', accent: string, opts: { tall?: number; baseY?: number; x?: number } = {}): string {
  const x = opts.x ?? (side === 'left' ? 104 : W - 104);
  const baseY = opts.baseY ?? BASE + 30;
  const tall = opts.tall ?? rng.range(380, 500);
  const dir = side === 'left' ? 1 : -1;
  const botanicals = [mix(C.sageDark, accent, 0.08), mix(C.olive, accent, 0.06), '#B99A6C', mix('#7F9178', accent, 0.1), '#C9AC7C'];
  const c1 = rng.pick(botanicals);
  const kind = rng.pick(['frond', 'eucalyptus', 'grass'] as const);
  const lean = dir * rng.range(70, 150);
  let out = '';
  // soft shadow at base
  out += `<ellipse cx="${x + 6}" cy="${baseY + 4}" rx="64" ry="9" fill="#2A1A10" opacity="0.11" filter="url(#blur6)"/>`;
  if (kind === 'frond') out += frondProp(x, baseY, tall, lean, c1, rng);
  else if (kind === 'eucalyptus') out += eucalyptusProp(x, baseY, tall, lean, c1, rng);
  else out += grassProp(x, baseY, tall, lean, c1, rng);
  return out;
}

export function scene(o: SceneOpts): string {
  const seed = o.seed;
  const style = o.style ?? styleFor(seed);
  const rng = makeRng(seed + 17);
  const detail = Boolean(o.detail);
  const bg = buildBackground(o.accent, rng, detail ? styleFor(seed, style) : style, { tableY: o.tableY });
  const scale = o.scale ?? 1.12;
  const cx = o.cx ?? W / 2 + rng.range(-14, 14);
  const baseY = detail ? 1016 : BASE + 2;
  const drawScale = detail ? scale * 1.5 : scale;
  const drawCx = detail ? cx + rng.range(-12, 12) : cx;
  const shadowRx = o.shadowRx ?? 190 * (detail ? 1.5 : 1);

  let behind = '';
  if (o.props !== false) {
    if (detail) {
      behind += propCluster(rng, 'left', o.accent, { tall: rng.range(560, 680), baseY: BASE + 46, x: 78 });
    } else {
      behind += propCluster(rng, 'left', o.accent, { tall: rng.range(360, 470), baseY: BASE + 24 });
      behind += propCluster(rng, 'right', o.accent, { tall: rng.range(350, 480), baseY: BASE + 24 });
    }
  }

  const shadow = groundShadow(drawCx, baseY - 4, shadowRx, 0.3, detail ? 30 : 22);
  const heroGroup = `<g filter="url(#rough)">${hero(drawCx, baseY, drawScale, o.heroSvg)}</g>`;

  const petalCols = o.petals ?? [C.terraLight, C.sandDark, C.olive, '#C9A77A'];
  let fg = '';
  if (detail) {
    fg += scatter(160, H - 44, 110, 5, petalCols, makeRng(seed + 5), 9);
  } else {
    fg += scatter(190 + rng.range(-40, 20), BASE + 62 + rng.range(-8, 16), 70, 4, petalCols, makeRng(seed + 5), 7);
    fg += scatter(W - 206 + rng.range(-20, 40), BASE + 104 + rng.range(-10, 16), 64, 3, petalCols, makeRng(seed + 6), 6.5);
  }

  return svgDoc(`${bg.svg}${behind}${shadow}${heroGroup}${fg}${overlays(seed, { frame: o.frame })}`);
}

/** A flat editorial panel (for folk paintings, frames and wall pieces) rather than a still life */
export function panelScene(o: {
  accent: string;
  seed: number;
  panel: string;
  panelW: number;
  panelH: number;
  style?: SetStyle;
  detail?: boolean;
  frame?: boolean;
  nails?: boolean;
  caption?: string;
}): string {
  const rng = makeRng(o.seed + 23);
  const style = o.style ?? styleFor(o.seed);
  const bg = buildBackground(o.accent, rng, style, { tableY: BASE + 14 });
  const cx = W / 2;
  const cy = 470 + rng.range(-24, 24);
  const tilt = rng.range(-1.6, 1.6);
  const s = o.detail ? 1.32 : 1;
  const shadow = `<rect x="${cx - (o.panelW * s) / 2 + 18}" y="${cy - (o.panelH * s) / 2 + 22}" width="${o.panelW * s}" height="${o.panelH * s}" rx="6" fill="#2E1E14" opacity="0.26" filter="url(#blur14)"/>`;
  const cord = o.nails
    ? `<path d="M ${cx - 60} 150 L ${cx} 120 L ${cx + 60} 150" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/><circle cx="${cx}" cy="120" r="9" fill="${C.brassDark}" stroke="${C.ink}" stroke-width="4"/>`
    : '';
  const panel = `<g transform="translate(${cx} ${cy}) rotate(${tilt.toFixed(2)}) scale(${s})"><g filter="url(#rough)">${o.panel}</g></g>`;
  return svgDoc(`${bg.svg}${cord}${shadow}${panel}${overlays(o.seed, { frame: o.frame })}`);
}
