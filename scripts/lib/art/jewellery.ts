/**
 * Handmade jewellery drawers. Every piece is shown on a small display —
 * a linen bust, a ring cone, an earring stand or a stoneware tray — with
 * hand-drawn chains, stones and metal highlights.
 */
import {
  C,
  INK,
  alpha,
  circ,
  darken,
  dotsGrid,
  dotsScatter,
  ell,
  f,
  flower,
  gloss,
  leafPath,
  lighten,
  mix,
  rect,
  shape,
  shadeFill,
  stroke,
  type Rng,
} from './core';
import type { Ctx } from './types';

const METALS = { gold: C.brass, light: C.brassLight, dark: C.brassDark, hi: '#FFF1C8' };
const SILVER = { gold: '#B9B6AE', light: '#EFECE5', dark: '#7E7B74', hi: '#FFFFFF' };

type Metal = typeof METALS;

function metalFor(c: Ctx): Metal {
  return c.metal === C.silver ? (SILVER as Metal) : METALS;
}

function chain(x0: number, y0: number, x1: number, y1: number, sag: number, m: Metal): string {
  const mx = (x0 + x1) / 2;
  const my = (y0 + y1) / 2 + sag;
  return (
    stroke(`M ${x0} ${y0} Q ${mx} ${my} ${x1} ${y1}`, INK, 11) +
    stroke(`M ${x0} ${y0} Q ${mx} ${my} ${x1} ${y1}`, m.gold, 6) +
    `<path d="M ${x0} ${y0} Q ${mx} ${my} ${x1} ${y1}" fill="none" stroke="${m.light}" stroke-width="3" stroke-dasharray="3 9" stroke-linecap="round" opacity="0.85"/>`
  );
}

/** Soft linen necklace bust. */
function bust(c: Ctx, o: { velvet?: boolean } = {}): string {
  const col = o.velvet ? C.forest : c.n;
  const d = 'M -70 -560 C -66 -500 -132 -486 -196 -430 C -246 -386 -244 -260 -214 -120 C -196 -34 -150 0 -100 0 L 100 0 C 150 0 196 -34 214 -120 C 244 -260 246 -386 196 -430 C 132 -486 66 -500 70 -560 Z';
  let deco = `<path d="${d}" fill="${col}"/>`;
  deco += shadeFill('M 40 -560 C 120 -480 240 -380 200 -100 L 240 -100 L 240 -560 Z', darken(col, 0.5), o.velvet ? 0.38 : 0.14);
  if (o.velvet) deco += dotsScatter(-220, -480, 440, 470, 60, lighten(col, 0.25), 1, 2.4, c.rng, 0.25);
  else {
    // linen weave lines + stitched seam
    for (let i = 0; i < 16; i++) deco += `<line x1="-230" y1="${-440 + i * 26}" x2="230" y2="${-440 + i * 26}" stroke="${darken(col, 0.2)}" stroke-width="2" opacity="0.18"/>`;
    deco += `<path d="M -176 -420 C -214 -290 -198 -150 -150 -58" fill="none" stroke="${darken(col, 0.3)}" stroke-width="3.5" stroke-dasharray="8 8" opacity="0.5"/>`;
    deco += `<path d="M 176 -420 C 214 -290 198 -150 150 -58" fill="none" stroke="${darken(col, 0.3)}" stroke-width="3.5" stroke-dasharray="8 8" opacity="0.5"/>`;
  }
  deco += gloss('M -158 -420 C -196 -330 -190 -230 -166 -150', '#FFFFFF', o.velvet ? 0.24 : 0.32, 16);
  // wooden base
  const out = shape(d, 'none', deco, { sw: 5.5 });
  out;
  let base = shape('M -130 -6 C -132 -28 132 -28 130 -6 C 126 16 -126 16 -130 -6 Z', darken(C.wood, 0.05), '', { sw: 5.5 });
  base += shape('M -150 4 L 150 4 L 138 26 C 60 34 -60 34 -138 26 Z', C.wood, `<path d="M -136 12 C -50 20 50 20 136 12" fill="none" stroke="${lighten(C.wood, 0.35)}" stroke-width="4" opacity="0.6"/>`, { sw: 5.5 });
  return base + out;
}

/** Earring display: arched card / wooden bar on a small stand. */
function earringStand(c: Ctx, top = -520, w = 168): string {
  let out = '';
  // stand
  out += shape('M -112 0 C -114 -16 114 -16 112 0 C 80 12 -80 12 -112 0 Z', C.wood, '', { sw: 5.5 });
  out += stroke('M 0 -6 L 0 -250', INK, 20) + stroke('M 0 -6 L 0 -250', C.woodLight, 11);
  // arched card
  const d = `M -${w} -330 C -${w} -${-top} ${w} -${-top} ${w} -330 L ${w} -236 Q ${w} -224 ${w - 12} -224 L -${w - 12} -224 Q -${w} -224 -${w} -236 Z`.replace(/-330/g, `${top + 110}`);
  const card = `M -${w} ${top + 110} C -${w} ${top} ${w} ${top} ${w} ${top + 110} L ${w} ${top + 214} Q ${w} ${top + 226} ${w - 12} ${top + 226} L -${w - 12} ${top + 226} Q -${w} ${top + 226} -${w} ${top + 214} Z`;
  void d;
  let deco = `<path d="${card}" fill="${c.n}"/>`;
  deco += dotsScatter(-w, top + 40, w * 2, 190, 16, darken(c.n, 0.25), 1.6, 3.4, c.rng, 0.35);
  deco += `<path d="M -${w - 16} ${top + 202} C -60 ${top + 190} 60 ${top + 190} ${w - 16} ${top + 202}" fill="none" stroke="${c.b}" stroke-width="4" stroke-dasharray="3 10" stroke-linecap="round" opacity="0.6"/>`;
  out += shape(card, 'none', deco, { sw: 5.5 });
  // brass top bar
  out += stroke(`M -${w - 14} ${top + 110} L ${w - 14} ${top + 110}`, INK, 18) + stroke(`M -${w - 14} ${top + 110} L ${w - 14} ${top + 110}`, C.brass, 10);
  return out;
}

function lotus(x: number, y: number, s: number, petal: string, edge: string): string {
  let g = '';
  for (let i = -2; i <= 2; i++) {
    const a = i * 0.42;
    g += `<g transform="translate(${f(x)} ${f(y)}) rotate(${f((a * 180) / Math.PI)})"><path d="M 0 0 C -16 ${f(-26 * s)} -12 ${f(-52 * s)} 0 ${f(-64 * s)} C 12 ${f(-52 * s)} 16 ${f(-26 * s)} 0 0 Z" fill="${i === 0 ? lighten(petal, 0.25) : petal}" stroke="${edge}" stroke-width="4"/></g>`;
  }
  return g;
}

export function earrings(c: Ctx, kind: 'jhumka' | 'clay' | 'fish' | 'hoop' | 'kundan'): string {
  const m = metalFor(c);
  const r = c.rng;
  let out = '';
  const top = -512;
  if (kind === 'hoop') {
    out += earringStand(c, top - 40, 190);
    for (const dx of [-96, 96]) {
      const cy = -232;
      out += circ(dx, cy, 104, 'none', { stroke: INK, sw: 24 });
      out += circ(dx, cy, 104, 'none', { stroke: m.gold, sw: 16 });
      out += `<circle cx="${dx}" cy="${cy}" r="104" fill="none" stroke="${c.a}" stroke-width="7" stroke-dasharray="18 12" stroke-linecap="round" opacity="0.95"/>`;
      out += circ(dx, cy, 104, 'none', { stroke: m.hi, sw: 3.5, opacity: 0.75 });
      out += `<path d="M ${dx - 68} ${cy - 72} A 100 100 0 0 1 ${dx + 10} ${cy - 100}" fill="none" stroke="${m.hi}" stroke-width="6" stroke-linecap="round" opacity="0.85"/>`;
      out += circ(dx, cy - 112, 12, m.gold, { stroke: INK, sw: 4.5 });
      out += circ(dx, cy + 116, 10, c.a, { stroke: INK, sw: 4.5 }) + circ(dx, cy + 138, 7, C.brassLight, { stroke: INK, sw: 4 });
    }
    return out;
  }
  out += earringStand(c, top, 174);
  const make = (dx: number) => {
    let g = `<g transform="translate(${dx} 0)">`;
    // hook & stud
    g += stroke('M 0 -478 C -6 -510 18 -522 26 -500', INK, 11) + stroke('M 0 -478 C -6 -510 18 -522 26 -500', m.gold, 6);
    if (kind === 'jhumka') {
      // lotus stud
      g += flower(0, -458, 36, 8, c.a, m.gold, { rotate: 10, stroke: INK, sw: 4 });
      g += circ(0, -458, 14, m.gold, { stroke: INK, sw: 4 }) + circ(0, -458, 6, C.rose);
      // connector
      g += stroke('M 0 -424 L 0 -388', INK, 9) + stroke('M 0 -424 L 0 -388', m.gold, 5);
      // jhumka dome
      g += shape('M -86 -388 C -86 -330 -50 -382 0 -382 C 50 -382 86 -330 86 -388 C 60 -410 -60 -410 -86 -388 Z', c.a, `<path d="M -74 -386 C -42 -372 -12 -366 0 -366 C 12 -366 42 -372 74 -386" fill="none" stroke="${m.gold}" stroke-width="7"/><path d="M -58 -388 Q -30 -350 0 -386 Q 30 -350 58 -388" fill="none" stroke="${m.gold}" stroke-width="4" opacity="0.9"/>` + shadeFill('M 20 -404 C 90 -380 90 -350 60 -336 L 100 -336 L 100 -404 Z', darken(c.a, 0.5), 0.25) + gloss('M -70 -378 C -60 -360 -48 -348 -32 -342', '#FFFFFF', 0.35, 9), { sw: 5.5 });
      g += ell(0, -388, 86, 13, darken(c.a, 0.1), { stroke: INK, sw: 5 });
      // pearl fringe
      for (let i = -4; i <= 4; i++) {
        const px = i * 18;
        const py = -340 + Math.abs(i) * -4 + 26;
        g += stroke(`M ${px} ${-338 + Math.abs(i) * -3} L ${px} ${py - 10}`, INK, 6) + stroke(`M ${px} ${-338 + Math.abs(i) * -3} L ${px} ${py - 10}`, m.gold, 3);
        g += circ(px, py, 11, '#FBF4E8', { stroke: INK, sw: 4 }) + circ(px - 3, py - 3, 3.4, '#FFFFFF');
      }
    } else if (kind === 'clay') {
      // brass hook ring
      g += circ(0, -458, 18, 'none', { stroke: INK, sw: 11 }) + circ(0, -458, 18, 'none', { stroke: m.gold, sw: 6 });
      // leaf/teardrop clay body
      const d = 'M 0 -436 C 38 -436 66 -380 58 -300 C 52 -230 26 -196 0 -196 C -26 -196 -52 -230 -58 -300 C -66 -380 -38 -436 0 -436 Z';
      let d2 = `<path d="${d}" fill="${c.a}"/>`;
      d2 += dotsGrid(-48, -400, 96, 170, 26, '#FBF2E2', 6.5, 0.92, true);
      d2 += `<path d="M -40 -360 C -48 -320 -44 -270 -30 -232" fill="none" stroke="${darken(c.a, 0.3)}" stroke-width="5" opacity="0.5" stroke-linecap="round"/>`;
      d2 += gloss('M -34 -396 C -44 -360 -46 -320 -40 -280', '#FFFFFF', 0.3, 10);
      g += shape(d, 'none', d2, { sw: 5.5 });
      g += circ(0, -420, 12, darken(c.a, 0.2), { stroke: INK, sw: 4 });
    } else if (kind === 'fish') {
      // fish meenakari stud on small card disc
      g = '';
      const cx = dx;
      const cy = -300;
      g += circ(cx, -396, 12, m.gold, { stroke: INK, sw: 4.5 });
      g += `<g transform="translate(${cx} ${cy})">`;
      // fish body curving
      g += shape('M -96 14 C -76 -54 4 -76 58 -30 C 72 -16 80 2 88 16 C 72 12 66 28 54 38 C -4 76 -78 60 -96 14 Z', c.a, `<path d="M -70 8 C -40 -24 22 -26 54 -4" fill="none" stroke="${lighten(c.a, 0.5)}" stroke-width="5" opacity="0.7"/><path d="M -56 -6 l -8 34 M -30 -20 l -6 46 M -2 -28 l -4 54 M 26 -28 l 0 54" stroke="${darken(c.a, 0.3)}" stroke-width="4" opacity="0.6"/>` + gloss('M -64 -4 C -40 -34 6 -44 40 -24', '#FFFFFF', 0.25, 10), { sw: 5.5 });
      // tail
      g += shape('M 58 4 C 92 -24 124 -42 150 -44 C 138 -16 138 26 150 58 C 120 52 88 32 58 12 Z', c.c, `<path d="M 80 8 C 100 -6 118 -18 136 -28 M 80 12 C 100 24 116 36 134 44" fill="none" stroke="${lighten(c.c, 0.4)}" stroke-width="4" opacity="0.8"/>`, { sw: 5.5 });
      // scales
      for (let iy = 0; iy < 3; iy++) for (let ix = 0; ix < 4; ix++) {
        const sx = -54 + ix * 24 + (iy % 2 ? 12 : 0);
        const sy = -20 + iy * 20;
        g += `<path d="M ${sx - 10} ${sy} q 10 14 20 0" fill="none" stroke="${m.gold}" stroke-width="4" stroke-linecap="round" opacity="0.85"/>`;
      }
      g += circ(-58, -16, 9, '#FBF3E7', { stroke: INK, sw: 4 }) + circ(-59, -16, 4, INK);
      g += flower(2, 8, 15, 6, m.gold, c.c, { rotate: 10 });
      g += `</g>`;
      return g;
    } else if (kind === 'kundan') {
      // stud + pearl drop
      g += `<g transform="translate(0 -430)">`;
      g += flower(0, 0, 48, 8, m.gold, c.a, { rotate: 10, stroke: INK, sw: 4.5 });
      g += shape('M -22 0 L 0 -24 L 22 0 L 0 24 Z', c.b, gloss('M -10 -8 L 0 -16 L 10 -8', '#FFFFFF', 0.6, 4), { sw: 4.5 });
      g += circ(0, 0, 9, '#FBF2E0', { stroke: INK, sw: 3.4 });
      g += `</g>`;
      g += stroke('M 0 -386 L 0 -344', INK, 8) + stroke('M 0 -386 L 0 -344', m.gold, 4.5);
      g += circ(0, -320, 24, '#FBF4E8', { stroke: INK, sw: 5 }) + circ(-7, -328, 8, '#FFFFFF', { opacity: 0.85 });
      g += flower(0, -272, 18, 6, m.gold, c.b, { stroke: INK, sw: 4 });
    }
    g += `</g>`;
    return g;
  };
  out += make(-92) + make(92);
  if (kind === 'jhumka') out += `<g transform="translate(0 -556)">${flower(0, 0, 46, 10, c.a, m.gold, { rotate: 6, stroke: INK, sw: 4 })}</g>`;
  void r;
  return out;
}

export function necklace(c: Ctx, kind: 'choker' | 'pendant' | 'collar' | 'tikka'): string {
  const m = metalFor(c);
  const r = c.rng;
  if (kind === 'tikka') {
    // maang tikka on a small velvet dome stand
    let out = '';
    out += shape('M -190 0 C -196 -30 -140 -42 0 -42 C 140 -42 196 -30 190 0 C 120 14 -120 14 -190 0 Z', C.wood, `<path d="M -160 -10 C -80 0 80 0 160 -10" fill="none" stroke="${lighten(C.wood, 0.35)}" stroke-width="4" opacity="0.6"/>`, { sw: 5.5 });
    out += shape('M -150 -30 C -160 -190 -130 -380 0 -480 C 130 -380 160 -190 150 -30 C 100 -14 -100 -14 -150 -30 Z', '#F3EADB', dotsScatter(-150, -470, 300, 440, 26, darken('#F3EADB', 0.2), 1.4, 3, r, 0.4) + gloss('M -118 -300 C -130 -380 -80 -440 -30 -460', '#FFFFFF', 0.3, 16) + shadeFill('M 40 -480 C 160 -330 170 -140 110 -16 L 180 -16 L 180 -480 Z', darken('#F3EADB', 0.4), 0.14), { sw: 5.5 });
    // chain from top down centre
    out += chain(-70, -450, -4, -330, 46, m) + chain(70, -450, 4, -330, 46, m);
    out += circ(0, -474, 18, m.gold, { stroke: INK, sw: 5 }) + circ(0, -474, 8, c.b, { stroke: INK, sw: 3.4 });
    // central medallion
    out += flower(0, -300, 58, 10, c.a, m.gold, { rotate: 10, stroke: INK, sw: 5 });
    out += circ(0, -300, 24, C.brassLight, { stroke: INK, sw: 4.5 }) + circ(0, -300, 11, c.b, { stroke: INK, sw: 4 });
    // pearl fringe drops
    for (let i = -2; i <= 2; i++) {
      const px = i * 26;
      const py = i === 0 ? -170 : i % 2 === 0 ? -190 : -214;
      out += stroke(`M ${px * 0.9} -246 L ${px} ${py - 12}`, INK, 6) + stroke(`M ${px * 0.9} -246 L ${px} ${py - 12}`, m.gold, 3);
      out += circ(px, py, 14, '#FBF3E6', { stroke: INK, sw: 4.5 }) + circ(px - 4, py - 4, 4.4, '#FFFFFF');
    }
    return out;
  }
  let out = bust(c, { velvet: kind === 'choker' || kind === 'collar' });
  const wire = (d: string, sw: number, col = m.gold) => stroke(d, INK, sw + 7) + stroke(d, col, sw) + stroke(d, m.hi, sw * 0.28, { opacity: 0.7 });
  if (kind === 'choker') {
    // two draped strands of kundan stones + pearl fringe around neck
    const d1 = 'M -148 -448 C -150 -360 -96 -296 0 -290 C 96 -296 150 -360 148 -448';
    out += wire(d1, 12);
    for (let i = 0; i < 13; i++) {
      const t = i / 12;
      const x = -148 + t * 296;
      const y = -448 + Math.sin(t * Math.PI) * 158;
      const col = i % 3 === 0 ? c.b : i % 3 === 1 ? c.a : C.forestMid;
      out += shape(`M ${f(x)} ${f(y - 22)} L ${f(x + 20)} ${f(y)} L ${f(x)} ${f(y + 22)} L ${f(x - 20)} ${f(y)} Z`, col, gloss(`M ${f(x - 8)} ${f(y - 6)} L ${f(x)} ${f(y - 14)} L ${f(x + 8)} ${f(y - 6)}`, '#FFFFFF', 0.5, 4), { sw: 5 });
      out += circ(x, y, 6, m.gold, { stroke: INK, sw: 3 });
    }
    // pearl drops
    for (let i = 0; i <= 14; i++) {
      const t = (i + 0.5) / 15;
      const x = -146 + t * 292;
      const y = -448 + Math.sin(t * Math.PI) * 182 + 10;
      if (Math.abs(x) < 150) {
        out += stroke(`M ${f(x)} ${f(y - 8)} L ${f(x)} ${f(y + 12)}`, m.gold, 4);
        out += circ(x, y + 24, 10, '#FBF3E6', { stroke: INK, sw: 4 });
      }
    }
    // second upper strand
    out += wire('M -130 -472 C -110 -410 -60 -372 0 -368 C 60 -372 110 -410 130 -472', 8);
    for (let i = -3; i <= 3; i++) {
      const x = i * 34;
      const y = -430 + Math.abs(i) * 10;
      out += circ(x, y, 11, c.a, { stroke: INK, sw: 4.5 }) + circ(x - 3, y - 3, 3.6, m.hi);
    }
  } else if (kind === 'pendant') {
    const d = 'M -116 -490 C -120 -430 -50 -400 0 -400 C 50 -400 120 -430 116 -490';
    out += chain(-116, -494, 0, -404, 72, m) + chain(116, -494, 0, -404, 72, m);
    out += chain(0, -404, 0, -332, 6, m);
    // bail
    out += circ(0, -326, 15, m.gold, { stroke: INK, sw: 5 });
    // crescent moon
    const moon = 'M 6 -292 C -38 -272 -74 -226 -66 -172 C -60 -128 -20 -100 26 -100 C 4 -124 -10 -156 -8 -196 C -6 -232 8 -264 28 -286 C 20 -292 14 -294 6 -292 Z';
    let deco = `<path d="${moon}" fill="${m.gold}"/>`;
    deco += dotsScatter(-64, -280, 92, 172, 14, m.light, 2, 4, r, 0.75);
    deco += gloss('M -46 -236 C -56 -204 -56 -170 -42 -140', m.hi, 0.75, 7);
    out += shape(moon, 'none', deco, { sw: 5.5 });
    // garnet star
    out += circ(26, -196, 22, c.a, { stroke: INK, sw: 5 }) + circ(20, -203, 6, '#FFB9A6', { opacity: 0.8 }) + `<path d="M 26 -226 l 5 8 9 2 -7 7 2 9 -9 -5 -9 5 2 -9 -7 -7 9 -2 Z" fill="${C.brassLight}" stroke="${INK}" stroke-width="3"/>`;
    out += circ(-46, -318, 8, '#FBF3E6', { stroke: INK, sw: 3.6 }) + circ(46, -318, 8, '#FBF3E6', { stroke: INK, sw: 3.6 });
  } else {
    // statement collar: hammered brass discs along curve
    const d = 'M -170 -430 C -186 -330 -110 -250 0 -244 C 110 -250 186 -330 170 -430';
    out += wire(d, 18, m.gold);
    const n = 7;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const x = -166 + t * 332;
      const y = -300 + Math.cos((t - 0.5) * Math.PI) * -98 + (i === 3 ? 22 : 0);
      const rad = i === 3 ? 58 : i === 0 || i === 6 ? 30 : 40;
      out += circ(x, y + 46, rad + 6, darken(m.gold, 0.25), { stroke: INK, sw: 5 });
      out += circ(x, y + 42, rad, m.gold, { stroke: INK, sw: 5 });
      out += dotsGrid(x - rad * 0.7, y + 42 - rad * 0.7, rad * 1.4, rad * 1.4, rad * 0.42, darken(m.gold, 0.32), 3, 0.7, true);
      out += flower(x, y + 42, rad * 0.5, 8, lighten(m.gold, 0.2), m.gold, { rotate: i * 17 });
      out += circ(x, y + 42, 5, m.dark, { stroke: INK, sw: 2.6 });
      out += gloss(`M ${f(x - rad * 0.5)} ${f(y + 42 - rad * 0.4)} A ${rad * 0.7} ${rad * 0.7} 0 0 1 ${f(x)} ${f(y + 42 - rad * 0.7)}`, m.hi, 0.85, 6);
      out += circ(x, y + 4, 8, m.light, { stroke: INK, sw: 4 });
    }
  }
  return out;
}

export function ring(c: Ctx, kind: 'dome' | 'peacock'): string {
  const m = metalFor(c);
  const r = c.rng;
  let out = '';
  // ring cone stand (wooden cone)
  out += shape('M -118 0 C -112 -30 -90 -56 -54 -84 L -30 -486 C -24 -506 24 -506 30 -486 L 54 -84 C 90 -56 112 -30 118 0 C 50 12 -50 12 -118 0 Z', C.wood, `<path d="M -76 -120 C -70 -260 -50 -400 -36 -478 M -20 -104 C -12 -260 -8 -400 0 -492 M 40 -108 C 46 -260 40 -400 28 -482" fill="none" stroke="${darken(C.wood, 0.38)}" stroke-width="4" opacity="0.35"/>` + shadeFill('M 20 -500 C 80 -300 100 -100 80 10 L 140 10 L 140 -500 Z', darken(C.wood, 0.5), 0.2) + gloss('M -32 -470 C -46 -380 -56 -260 -60 -150', '#FFFFFF', 0.3, 12), { sw: 5.5 });
  // ring positioned near top
  const cy = -330;
  if (kind === 'dome') {
    // band
    out += stroke(`M -104 ${cy + 30} C -110 ${cy + 108} 110 ${cy + 108} 104 ${cy + 30}`, INK, 36);
    out += stroke(`M -104 ${cy + 30} C -110 ${cy + 108} 110 ${cy + 108} 104 ${cy + 30}`, m.gold, 24);
    out += stroke(`M -104 ${cy + 30} C -110 ${cy + 108} 110 ${cy + 108} 104 ${cy + 30}`, m.hi, 6, { opacity: 0.6 });
    // dome top
    const dome = `M -108 ${cy + 34} C -116 ${cy - 24} -70 ${cy - 68} 0 ${cy - 68} C 70 ${cy - 68} 116 ${cy - 24} 108 ${cy + 34} C 70 ${cy + 78} -70 ${cy + 78} -108 ${cy + 34} Z`;
    let deco = `<path d="${dome}" fill="${m.gold}"/>`;
    // stamped concentric rings + dots
    for (let k = 1; k <= 3; k++) deco += `<ellipse cx="0" cy="${cy + 6}" rx="${96 - k * 20}" ry="${54 - k * 11}" fill="none" stroke="${m.dark}" stroke-width="5" opacity="0.75"/>`;
    deco += dotsGrid(-86, cy - 42, 172, 96, 24, lighten(m.gold, 0.25), 3.8, 0.85, true);
    deco += flower(0, cy + 6, 40, 10, m.light, m.dark, { rotate: 6 });
    deco += shadeFill(`M 20 ${cy - 70} C 110 ${cy - 40} 124 ${cy + 20} 70 ${cy + 64} L 140 ${cy + 70} L 140 ${cy - 70} Z`, darken(m.gold, 0.5), 0.26);
    deco += gloss(`M -76 ${cy - 14} C -58 ${cy - 44} -26 ${cy - 56} 10 ${cy - 58}`, m.hi, 0.85, 10);
    out += shape(dome, 'none', deco, { sw: 5.5 });
    out += dotsGrid(-14, -462, 28, 90, 18, m.dark, 3, 0.6, true);
  } else {
    // adjustable ring band + peacock enamel face
    out += stroke(`M -104 ${cy + 46} C -112 ${cy + 126} 112 ${cy + 126} 104 ${cy + 46}`, INK, 34);
    out += stroke(`M -104 ${cy + 46} C -112 ${cy + 126} 112 ${cy + 126} 104 ${cy + 46}`, m.gold, 23);
    out += stroke(`M -104 ${cy + 46} C -112 ${cy + 126} 112 ${cy + 126} 104 ${cy + 46}`, m.hi, 5, { opacity: 0.55 });
    // oval bezel
    out += ell(0, cy + 8, 128, 96, C.forest, gloss('M -92 -40 C -60 -72 -10 -84 40 -76', '#FFFFFF', 0.25, 12), { stroke: INK, sw: 30 });
    out += ell(0, cy + 8, 128, 96, 'none', { stroke: m.gold, sw: 20 });
    out += ell(0, cy + 8, 128, 96, 'none', { stroke: INK, sw: 5.5 });
    out += ell(0, cy + 8, 116, 84, 'none', { stroke: m.hi, sw: 3.5, opacity: 0.7 });
    // peacock body
    out += shape(`M -52 ${cy + 54} C -40 ${cy + 12} -8 ${cy - 4} 22 ${cy - 14} C 34 ${cy - 36} 62 ${cy - 40} 72 ${cy - 16} C 78 ${cy + 4} 62 ${cy + 24} 44 ${cy + 26} C 44 ${cy + 48} 24 ${cy + 66} -4 ${cy + 66} C -28 ${cy + 68} -44 ${cy + 64} -52 ${cy + 54} Z`, C.teal, gloss(`M -20 ${cy + 10} C 0 ${cy - 2} 20 ${cy - 8} 38 ${cy - 16}`, '#FFFFFF', 0.3, 8), { sw: 5 });
    // crest
    for (const [dx, dy] of [[52, -52], [64, -58], [76, -50]] as const) out += stroke(`M 58 ${cy - 34} L ${dx} ${cy + dy}`, INK, 7) + circ(dx, cy + dy, 6, C.brassLight, { stroke: INK, sw: 3 });
    // beak & eye
    out += shape(`M 70 ${cy - 20} L 96 ${cy - 10} L 72 ${cy - 6} Z`, m.gold, '', { sw: 4.5 });
    out += circ(56, cy - 18, 7, '#FFFFFF', { stroke: INK, sw: 3.5 }) + circ(57, cy - 18, 3.4, INK);
    // wing swirl
    out += `<path d="M -30 ${cy + 38} C -12 ${cy + 18} 10 ${cy + 18} 24 ${cy + 34} C 8 ${cy + 42} -8 ${cy + 48} -24 ${cy + 56} Z" fill="${C.sage}" stroke="${INK}" stroke-width="4.5"/>`;
    out += dotsScatter(-40, cy + 10, 80, 40, 8, C.brassLight, 2.4, 4.6, r, 0.9);
    out += dotsScatter(-104, cy - 60, 208, 140, 22, m.light, 1.6, 3.4, r, 0.7);
  }
  return out;
}

export function cuff(c: Ctx): string {
  const m = metalFor(c);
  let out = '';
  // cuff band sitting upright (open C-shape) on a linen pad
  out += shape('M -170 0 C -190 -40 -170 -80 0 -80 C 170 -80 190 -40 170 0 Z', c.n, dotsScatter(-170, -80, 340, 80, 26, darken(c.n, 0.25), 1.4, 3, c.rng, 0.25), { sw: 5.5 });
  const cy = -330;
  const R = 210;
  // outer silhouette: open on right side
  const d = `M ${R * 0.72} ${cy - R * 0.7} A ${R} ${R} 0 1 0 ${R * 0.72} ${cy + R * 0.7} L ${R * 0.5} ${cy + R * 0.56} A ${R * 0.72} ${R * 0.72} 0 1 1 ${R * 0.5} ${cy - R * 0.56} Z`;
  let deco = `<path d="${d}" fill="${m.gold}"/>`;
  // repoussé border ridges
  deco += `<path d="M ${R * 0.72 - 16} ${cy - R * 0.7 + 16} A ${R - 16} ${R - 16} 0 1 0 ${R * 0.72 - 16} ${cy + R * 0.7 - 16}" fill="none" stroke="${m.dark}" stroke-width="8" opacity="0.7"/>`;
  deco += `<path d="M ${R * 0.5 - 10} ${cy - R * 0.56} A ${R * 0.72 - 8} ${R * 0.72 - 8} 0 1 0 ${R * 0.5 - 10} ${cy + R * 0.56}" fill="none" stroke="${m.dark}" stroke-width="6" opacity="0.55"/>`;
  deco += dotsGrid(-150, cy - 140, 300, 280, 34, m.dark, 3.4, 0.7, true);
  // pierced lattice motif (dark openings): central diamond + flanking flowers
  const hole = (cx: number, cy2: number, r: number) => {
    let s = `<path d="M ${cx} ${cy2 - r} L ${cx + r} ${cy2} L ${cx} ${cy2 + r} L ${cx - r} ${cy2} Z" fill="#3A2818" stroke="${m.dark}" stroke-width="4"/>`;
    s += `<path d="M ${cx} ${cy2 - r * 0.5} L ${cx + r * 0.5} ${cy2} L ${cx} ${cy2 + r * 0.5} L ${cx - r * 0.5} ${cy2} Z" fill="${m.light}" opacity="0.8"/>`;
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]] as const) s += `<circle cx="${cx + dx * r * 0.92}" cy="${cy2 + dy * r * 0.92}" r="${r * 0.17}" fill="#3A2818"/>`;
    return s;
  };
  deco += hole(-14, cy, 74) + hole(-170, cy, 44) + hole(140, cy, 44);
  deco += `<g transform="translate(-14 ${cy})">${flower(0, 0, 26, 8, m.light, m.dark, { rotate: 8 })}</g>`;
  deco += helixes(cy, R);
  // highlight arc
  deco += `<path d="M ${-R + 28} ${cy - 60} A ${R - 24} ${R - 24} 0 0 1 -30 ${cy - R + 26}" fill="none" stroke="${m.hi}" stroke-width="12" stroke-linecap="round" opacity="0.55"/>`;
  out += shape(d, 'none', deco, { sw: 5.5 });
  // edge highlight along opening
  return out;
}

function helixes(cy: number, R: number): string {
  // decorative triangular notches along outer edges drawn inside
  let s = '';
  for (let i = 0; i < 22; i++) {
    const a = Math.PI * 0.55 + (i / 21) * Math.PI * 1.9;
    const x = Math.cos(a) * (R - 30);
    const y = cy + Math.sin(a) * (R - 30);
    s += `<circle cx="${f(x)}" cy="${f(y)}" r="6" fill="${C.brassDark}" opacity="0.65"/>`;
  }
  return s;
}

export function bangles(c: Ctx, o: { engraved?: boolean } = {}): string {
  const m = metalFor(c);
  const r = c.rng;
  let out = '';
  // display roll / cushion
  out += shape('M -210 0 C -222 -26 -150 -44 0 -44 C 150 -44 222 -26 210 0 C 150 16 -150 16 -210 0 Z', C.wood, `<path d="M -178 -10 C -90 0 90 0 178 -10" fill="none" stroke="${lighten(C.wood, 0.35)}" stroke-width="4" opacity="0.55"/>`, { sw: 5.5 });
  // cylindrical cushion
  out += shape('M -170 -120 C -180 -60 -176 -20 -160 -12 C -90 6 90 6 160 -12 C 176 -20 180 -60 170 -120 C 100 -150 -100 -150 -170 -120 Z', C.blush, `<path d="M -140 -110 C -150 -70 -148 -36 -136 -16 M 0 -134 C 0 -90 0 -40 0 -8 M 140 -110 C 150 -70 148 -36 136 -16" fill="none" stroke="${darken(C.blush, 0.3)}" stroke-width="4" opacity="0.4"/>` + dotsScatter(-160, -130, 320, 120, 26, darken(C.blush, 0.25), 1.4, 3, r, 0.35) + gloss('M -140 -110 C -152 -80 -154 -50 -144 -24', '#FFFFFF', 0.35, 14), { sw: 5.5 });
  out += ell(0, -126, 170, 30, lighten(C.blush, 0.12), { stroke: INK, sw: 5.5 });
  out += `<path d="M -130 -128 C -70 -116 70 -116 130 -128" fill="none" stroke="${darken(C.blush, 0.3)}" stroke-width="4" opacity="0.45"/>`;
  // bangles: ellipses wrapped over the cushion (drawn standing upright, seen edge-on at angle)
  const band = (dx: number, tilt: number, col: string, mirror: boolean) => {
    let g = `<g transform="translate(${dx} -72) rotate(${tilt})">`;
    // thick elliptical ring seen at slight angle
    const rx = 86;
    const ry = 118;
    g += ell(0, 0, rx, ry, 'none', { stroke: INK, sw: 30 });
    g += ell(0, 0, rx, ry, 'none', { stroke: col, sw: 22 });
    g += ell(0, 0, rx - 9, ry - 12, 'none', { stroke: lighten(col, 0.45), sw: 4, opacity: 0.65 });
    g += ell(3, 2, rx + 9, ry + 9, 'none', { stroke: darken(col, 0.35), sw: 4, opacity: 0.55 });
    if (mirror) {
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const px = Math.cos(a) * rx;
        const py = Math.sin(a) * ry;
        g += `<circle cx="${f(px)}" cy="${f(py)}" r="8.5" fill="#DDE6E1" stroke="${INK}" stroke-width="3.5"/><circle cx="${f(px - 2.4)}" cy="${f(py - 2.4)}" r="2.6" fill="#FFFFFF"/>`;
      }
    } else {
      // engraved floral motifs all around
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + 0.2;
        const px = Math.cos(a) * rx;
        const py = Math.sin(a) * ry;
        g += `<g transform="translate(${f(px)} ${f(py)}) rotate(${f((a * 180) / Math.PI + 90)})">${flower(0, 0, 11, 6, darken(col, 0.3), lighten(col, 0.3), { rotate: i * 14 })}</g>`;
      }
      for (let i = 0; i < 40; i++) {
        const a = (i / 40) * Math.PI * 2;
        g += `<circle cx="${f(Math.cos(a) * (rx + 8))}" cy="${f(Math.sin(a) * (ry + 8))}" r="2.4" fill="${darken(col, 0.35)}" opacity="0.75"/>`;
      }
    }
    // front glint
    g += `<path d="M ${-rx * 0.72} ${-ry * 0.6} A ${rx} ${ry} 0 0 1 ${rx * 0.1} ${-ry * 0.94}" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round" opacity="${mirror ? 0.45 : 0.38}"/>`;
    g += `</g>`;
    return g;
  };
  if (o.engraved) {
    // single silver bangle plus a thinner companion
    out += band(30, 12, m.gold, false);
    out += band(-42, -8, lighten(m.gold, 0.15), false).replace(/rotate\(-8\)/, 'rotate(-8) scale(0.9)');
  } else {
    out += band(-44, -14, c.a, true);
    out += band(34, 12, c.b, true);
  }
  return out;
}

export function anklets(c: Ctx, single = false): string {
  const m = { ...METALS, gold: '#BDBAB2', light: '#F2EFE9', dark: '#83807A', hi: '#FFFFFF' };
  const r = c.rng;
  let out = '';
  // stone slab / tray base
  out += shape('M -220 0 C -222 -22 222 -22 220 0 C 180 18 -180 18 -220 0 Z', c.n, dotsScatter(-200, -22, 400, 40, 18, darken(c.n, 0.25), 1.4, 3, r, 0.4), { sw: 5.5 });
  const one = (cx: number, cy: number, s: number) => {
    let g = `<g transform="translate(${cx} ${cy}) scale(${s})">`;
    // chain loop lying as oval
    g += ell(0, 0, 190, 64, 'none', { stroke: INK, sw: 16 });
    g += ell(0, 0, 190, 64, 'none', { stroke: m.gold, sw: 10 });
    g += `<ellipse cx="0" cy="0" rx="190" ry="64" fill="none" stroke="${m.hi}" stroke-width="3.5" stroke-dasharray="4 10" stroke-linecap="round" opacity="0.85"/>`;
    // ghungroo bells around front
    for (let i = 0; i < 11; i++) {
      const t = i / 10;
      const a = Math.PI * (0.06 + t * 0.88);
      const x = Math.cos(a) * 190;
      const y = Math.sin(a) * 64;
      g += circ(x, y, 4, 'none');
      g += circ(x, y + 16, 15, m.gold, { stroke: INK, sw: 4.5 });
      g += `<path d="M ${x - 8} ${y + 16} Q ${x} ${y + 21} ${x + 8} ${y + 16}" fill="none" stroke="${INK}" stroke-width="3.4"/>`;
      g += `<circle cx="${x - 4}" cy="${y + 10}" r="4" fill="${m.hi}" opacity="0.8"/>`;
      g += circ(x, y + 32, 5.5, m.gold, { stroke: INK, sw: 3.4 });
    }
    // small pendant leaves at intervals
    for (const x of [-120, -58, 0, 58, 120]) {
      const y = Math.sqrt(Math.max(0, 1 - (x / 190) ** 2)) * 64;
      g += `<path d="${leafPath(x, y + 6, 34, 10, Math.PI / 2 + (x / 190) * 0.5)}" fill="${m.gold}" stroke="${INK}" stroke-width="4"/>`;
    }
    g += `<ellipse cx="0" cy="0" rx="190" ry="64" fill="none" stroke="${INK}" stroke-width="5.5" opacity="0.9" stroke-dasharray="0.1 42" stroke-linecap="round"/>`;
    g += `</g>`;
    return g;
  };
  out += one(0, -186, 1) + one(-22, -84, 0.96);
  if (!single) out += one(20, 2 + -10, 0.92);
  return out;
}

export function charmBracelet(c: Ctx): string {
  const m = metalFor(c);
  const r = c.rng;
  let out = '';
  // linen ring pad
  out += shape('M -150 0 C -156 -22 156 -22 150 0 C 110 14 -110 14 -150 0 Z', c.n, '', { sw: 5.5 });
  const cy = -280;
  const R = 196;
  // cord loop
  out += ell(0, cy, R, R * 0.56, 'none', { stroke: INK, sw: 26 });
  out += ell(0, cy, R, R * 0.56, 'none', { stroke: '#C7A67A', sw: 17 });
  out += `<ellipse cx="0" cy="${cy}" rx="${R}" ry="${R * 0.56}" fill="none" stroke="#F2DDB8" stroke-width="4" stroke-dasharray="7 9" opacity="0.9"/>`;
  // sliding knot
  out += circ(-R + 10, cy - 6, 26, '#B38E5C', { stroke: INK, sw: 5 }) + stroke(`M ${-R - 4} ${cy + 16} q -20 34 -6 76 M ${-R + 16} ${cy + 18} q 16 34 6 70`, INK, 12) + stroke(`M ${-R - 4} ${cy + 16} q -20 34 -6 76 M ${-R + 16} ${cy + 18} q 16 34 6 70`, '#C7A67A', 6);
  // charms: amethyst, moonstone, garnet, leaf, pearl
  const charms: Array<{ t: number; kind: string; col: string }> = [
    { t: 0.12, kind: 'round', col: C.mauve },
    { t: 0.28, kind: 'moon', col: '#EFE9DD' },
    { t: 0.44, kind: 'tear', col: C.madder },
    { t: 0.6, kind: 'leaf', col: m.gold },
    { t: 0.76, kind: 'round', col: C.teal },
    { t: 0.9, kind: 'pearl', col: '#FBF3E6' },
  ];
  charms.forEach((ch, i) => {
    const a = Math.PI * (0.05 + ch.t * 0.9);
    const x = Math.cos(a) * R;
    const y = cy + Math.sin(a) * R * 0.56;
    out += circ(x, y + 10, 10, m.gold, { stroke: INK, sw: 4.5 });
    if (ch.kind === 'round') {
      const rad = 40 + (i % 2) * 6;
      out += circ(x, y + 22 + rad, rad, ch.col, dotsScatter(x - rad, y + 22 + rad - rad, rad * 2, rad * 2, 6, lighten(ch.col, 0.45), 2, 4, r, 0.55) + gloss(`M ${x - rad * 0.5} ${y + 22 + rad - rad * 0.2} Q ${x - rad * 0.7} ${y + 22 + rad} ${x - rad * 0.45} ${y + 22 + rad + rad * 0.42}`, '#FFFFFF', 0.5, 8), { sw: 5.5 });
      out += `<circle cx="${x}" cy="${y + 22 + rad}" r="${rad - 12}" fill="none" stroke="${darken(ch.col, 0.35)}" stroke-width="3.5" opacity="0.5"/>`;
    } else if (ch.kind === 'moon') {
      const my = y + 64;
      out += shape(`M ${x + 4} ${my - 36} C ${x - 22} ${my - 24} ${x - 34} ${my + 4} ${x - 24} ${my + 28} C ${x - 16} ${my + 42} ${x + 10} ${my + 44} ${x + 26} ${my + 30} C ${x + 6} ${my + 28} ${x - 8} ${my + 8} ${x - 6} ${my - 10} C ${x - 4} ${my - 24} ${x + 2} ${my - 32} ${x + 4} ${my - 36} Z`, ch.col, gloss(`M ${x - 20} ${my - 8} Q ${x - 24} ${my + 10} ${x - 14} ${my + 24}`, '#FFFFFF', 0.8, 5), { sw: 5 });
    } else if (ch.kind === 'tear') {
      const my = y + 26;
      out += shape(`M ${x} ${my} C ${x + 26} ${my + 30} ${x + 26} ${my + 62} ${x} ${my + 72} C ${x - 26} ${my + 62} ${x - 26} ${my + 30} ${x} ${my} Z`, ch.col, `<path d="M ${x - 12} ${my + 34} Q ${x - 14} ${my + 50} ${x - 2} ${my + 60}" fill="none" stroke="#FFD4C8" stroke-width="6" opacity="0.6" stroke-linecap="round"/>`, { sw: 5.5 });
    } else if (ch.kind === 'leaf') {
      out += `<path d="${leafPath(x, y + 22, 84, 24, Math.PI / 2 + 0.12)}" fill="${ch.col}" stroke="${INK}" stroke-width="5"/>` + stroke(`M ${x - 2} ${y + 26} L ${x + 8} ${y + 100}`, darken(m.gold, 0.35), 4);
    } else {
      out += circ(x, y + 52, 24, ch.col, { stroke: INK, sw: 5 }) + circ(x - 7, y + 44, 7, '#FFFFFF', { opacity: 0.85 });
    }
  });
  return out;
}

export function brooch(c: Ctx): string {
  const r = c.rng;
  let out = '';
  // soft folded linen cloth on which brooch is pinned
  const d = 'M -230 0 C -120 -24 120 -24 230 0 C 150 24 100 46 0 52 C -100 46 -150 24 -230 0 Z';
  out += shape(d, c.n, dotsScatter(-220, -20, 440, 70, 22, darken(c.n, 0.25), 1.4, 3, r, 0.3) + `<path d="M -160 -4 C -80 6 80 6 160 -4" fill="none" stroke="${darken(c.n, 0.4)}" stroke-width="4" opacity="0.4"/>`, { sw: 5.5 });
  const cy = -250;
  // sun rays (wavy alternating terracotta rays)
  const rays = 16;
  let rayD = '';
  for (let i = 0; i < rays; i++) {
    const a = (i / rays) * Math.PI * 2;
    const a1 = a - 0.11;
    const a2 = a + 0.11;
    const rIn = 92;
    const rOut = 188 + (i % 2 ? 26 : 6);
    rayD += `M ${f(Math.cos(a1) * rIn)} ${f(cy + Math.sin(a1) * rIn)} L ${f(Math.cos(a + 0.03) * rOut)} ${f(cy + Math.sin(a + 0.03) * rOut)} L ${f(Math.cos(a2) * rIn)} ${f(cy + Math.sin(a2) * rIn)} Z `;
  }
  let deco = `<path d="${rayD}" fill="${lighten(c.a, 0.08)}"/>`;
  for (let i = 0; i < rays; i++) {
    const a = (i / rays) * Math.PI * 2;
    const r1 = 104;
    const r2 = 168;
    deco += `<line x1="${f(Math.cos(a) * r1)}" y1="${f(cy + Math.sin(a) * r1)}" x2="${f(Math.cos(a) * r2)}" y2="${f(cy + Math.sin(a) * r2)}" stroke="${darken(c.a, 0.32)}" stroke-width="4.5" stroke-linecap="round" opacity="0.65"/>`;
  }
  out += shape(rayD, 'none', deco, { sw: 5.5 });
  // disc face
  out += circ(0, cy, 108, C.brass, gloss('M -74 -62 C -50 -82 -14 -92 22 -88', '#FFFFFF', 0.35, 12), { stroke: INK, sw: 5.5 });
  out += circ(0, cy, 92, c.a, '', { stroke: INK, sw: 5 });
  out += circ(0, cy, 92, lighten(c.a, 0.08));
  out += dotsGrid(-76, cy - 76, 152, 152, 24, '#F4E3C6', 3.8, 0.8, true);
  // swirls
  out += `<path d="M 0 ${cy} m -12 0 a 12 12 0 1 1 24 0 a 28 28 0 1 1 -56 0 a 44 44 0 1 1 88 0 a 60 60 0 1 1 -120 0" fill="none" stroke="${darken(c.a, 0.35)}" stroke-width="5" stroke-linecap="round" opacity="0.7"/>`;
  out += circ(0, cy, 22, C.brassLight, { stroke: INK, sw: 5 }) + circ(0, cy, 10, darken(c.a, 0.25), { stroke: INK, sw: 3.5 });
  out += dotsScatter(-84, cy - 84, 168, 168, 16, '#FBF2E2', 2, 4.5, r, 0.8);
  // little brass pin bar peeking under
  out += `<ellipse cx="126" cy="${cy + 84}" rx="52" ry="14" fill="${darken(C.brass, 0.22)}" stroke="${INK}" stroke-width="5" transform="rotate(24 126 ${cy + 84})"/>`;
  return out;
}
