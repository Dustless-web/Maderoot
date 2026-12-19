/**
 * Natural home & ritual drawers: soaps, coconut bowls, wax wraps, shower
 * steamers, sachets, plus a few shared jar/box building blocks.
 */
import {
  C,
  INK,
  circ,
  darken,
  dotsScatter,
  ell,
  f,
  flower,
  fringe,
  gloss,
  leafPath,
  lighten,
  mix,
  rect,
  shape,
  shadeFill,
  sprig,
  stripesH,
  stripesV,
  stroke,
  wave,
  type Rng,
} from './core';
import type { Ctx } from './types';

function petalsOnTable(r: Rng, x: number, y: number, n: number, colors: string[], size = 9): string {
  let out = '';
  for (let i = 0; i < n; i++) {
    const px = x + r.range(-110, 110);
    const py = y + r.range(-16, 18);
    const col = colors[i % colors.length];
    out += `<ellipse cx="${f(px)}" cy="${f(py)}" rx="${f(size * r.range(0.7, 1.1))}" ry="${f(size * r.range(0.36, 0.55))}" fill="${col}" opacity="0.9" transform="rotate(${f(r.range(-40, 40))} ${f(px)} ${f(py)})"/>`;
  }
  return out;
}

/** Cold-process soap bars, stacked with a botanical garnish. */
export function soapStack(c: Ctx, o: { base?: string; garnish?: 'rose' | 'charcoal' | 'turmeric' | 'plain'; bars?: number } = {}): string {
  const r = c.rng;
  const base = o.base ?? c.a;
  const bars = o.bars ?? 2;
  let out = '';
  const w = 250;
  const bh = 84;
  const draw = (y: number, dx: number, rot: number, col: string, top: boolean): string => {
    const d = `M -${w / 2} ${y - bh + 18} C -${w / 2} ${y - bh} -${w / 2 + 16} ${y - bh} -${w / 2 + 26} ${y - bh} L ${w / 2 - 26} ${y - bh} C ${w / 2 - 16} ${y - bh} ${w / 2} ${y - bh} ${w / 2} ${y - bh + 18} L ${w / 2} ${y - 14} C ${w / 2} ${y + 2} ${w / 2 - 14} ${y + 4} ${w / 2 - 28} ${y + 4} L -${w / 2 + 28} ${y + 4} C -${w / 2 + 14} ${y + 4} -${w / 2} ${y + 2} -${w / 2} ${y - 14} Z`;
    let deco = `<path d="${d}" fill="${col}"/>`;
    // top face
    deco += `<path d="M -${w / 2 - 4} ${y - bh + 22} C -${w / 2 + 10} ${y - bh - 16} ${w / 2 - 10} ${y - bh - 16} ${w / 2 - 4} ${y - bh + 22} L ${w / 2 - 14} ${y - bh + 42} C ${w / 2 - 50} ${y - bh + 30} -${w / 2 + 50} ${y - bh + 30} -${w / 2 + 14} ${y - bh + 42} Z" fill="${lighten(col, 0.22)}" opacity="0.9"/>`;
    deco += dotsScatter(-w / 2, y - bh, w, bh, 16, darken(col, 0.35), 1.4, 3.2, r, 0.4);
    deco += `<path d="M -${w / 2} ${y - 16} C -${w / 2 + 60} ${y - 8} ${w / 2 - 60} ${y - 8} ${w / 2} ${y - 16}" fill="none" stroke="${darken(col, 0.3)}" stroke-width="4" opacity="0.35"/>`;
    deco += gloss(`M -${w / 2 + 22} ${y - bh + 40} L -${w / 2 + 22} ${y - 20}`, '#FFFFFF', 0.3, 11);
    if (top) {
      // embossed stamp
      const stamp = o.garnish === 'rose' ? base : darken(col, 0.22);
      deco += `<ellipse cx="0" cy="${y - bh + 16}" rx="62" ry="17" fill="none" stroke="${stamp}" stroke-width="4" opacity="0.75"/>`;
      deco += flower(0, y - bh + 16, 24, 8, stamp, lighten(col, 0.28), { rotate: 10 });
      deco += `<path d="M -42 ${y - bh + 16} Q 0 ${y - bh + 6} 42 ${y - bh + 16}" fill="none" stroke="${stamp}" stroke-width="3" opacity="0.6" transform="translate(0 12)"/>`;
    }
    return `<g transform="translate(${f(dx)} 0) rotate(${f(rot)})">${shape(d, 'none', deco, { sw: 5.5 })}</g>`;
  };
  for (let i = bars - 1; i >= 0; i--) {
    const col = i === bars - 1 ? base : mix(base, lighten(base, 0.25), 0.45);
    out += draw(-i * (bh - 6), i === 0 ? 0 : (i % 2 ? 16 : -14), i === 0 ? 0 : (i % 2 ? -4 : 3), col, i === 0);
  }
  const topY = -(bars - 1) * (bh - 6);
  // garnish
  if (o.garnish === 'rose') {
    out += `<g transform="translate(108 ${topY - bh + 12}) rotate(18)">${sprig(0, 0, 120, -0.5, C.sageDark, r, 1)}${flower(14, -42, 26, 6, C.rose, C.madder, { rotate: 12 })}${flower(46, -22, 22, 6, lighten(C.rose, 0.1), C.madder, { rotate: 30 })}</g>`;
    out += `<g transform="translate(-118 ${topY - bh + 6})">${sprig(-10, 0, 100, -2.5, C.sage, r, 0.9)}</g>`;
    out += petalsOnTable(r, 0, 20, 9, [C.rose, C.madder, lighten(C.rose, 0.2), C.rose]);
  } else if (o.garnish === 'charcoal') {
    // neem leaves + charcoal chunks
    out += `<g transform="translate(116 ${topY - bh + 8})">${sprig(-10, 0, 130, -0.6, C.moss, r, 1.05)}</g>`;
    const chunk = (x: number, y: number, s: number) =>
      `<g transform="translate(${x} ${y}) scale(${s})">${shape('M -30 4 L -22 -26 L 2 -38 L 26 -26 L 32 0 L 14 12 L -12 12 Z', '#3A3836', `<path d="M -14 -24 L 4 -30 L 12 -14" fill="none" stroke="#6A6762" stroke-width="4" opacity="0.8" stroke-linecap="round"/>`, { sw: 5 })}</g>`;
    out += chunk(-124, 6, 1) + chunk(-84, 22, 0.72) + chunk(150, 22, 0.8);
  } else if (o.garnish === 'turmeric') {
    out += `<g transform="translate(112 ${topY - bh + 14}) rotate(-14)">${shape('M -8 -16 C 18 -30 68 -20 86 -4 C 92 2 88 10 78 10 C 56 12 14 12 -8 -2 Z', '#E0A33F', dotsScatter(-4, -22, 82, 32, 12, '#B77A22', 1.4, 3, r, 0.5) + gloss('M 8 -10 C 30 -18 56 -14 72 -4', '#FFFFFF', 0.35, 7), { sw: 5 })}${sprig(60, 18, 96, -1.9, C.sageDark, r, 0.95)}</g>`;
    out += petalsOnTable(r, 0, 20, 7, ['#E8BE5C', '#D7A63F', '#F0D27F'], 8);
  }
  return out;
}

/** Polished coconut-shell bowl. */
export function coconutBowl(c: Ctx): string {
  const r = c.rng;
  const rimY = -170;
  // outer shell
  const outer = `M -214 ${rimY} C -214 ${rimY + 96} -120 ${rimY + 168} 0 ${rimY + 168} C 120 ${rimY + 168} 214 ${rimY + 96} 214 ${rimY} Z`;
  let deco = shadeFill(`M 50 ${rimY} C 150 ${rimY + 40} 160 ${rimY + 130} 90 ${rimY + 168} L 250 ${rimY + 168} L 250 ${rimY} Z`, '#1E120B', 0.3);
  // fibrous streaks
  for (let i = 0; i < 26; i++) {
    const x = r.range(-190, 190);
    const y0 = rimY + r.range(10, 70);
    const len = r.range(50, 120);
    deco += `<path d="M ${f(x)} ${f(y0)} q ${f(r.range(-8, 8))} ${f(len * 0.5)} ${f(r.range(-14, 14))} ${f(len)}" fill="none" stroke="${i % 2 ? '#3C2618' : '#6A4A30'}" stroke-width="${f(r.range(2.5, 4.5))}" opacity="0.5" stroke-linecap="round"/>`;
  }
  deco += gloss(`M -168 ${rimY + 40} C -156 ${rimY + 84} -124 ${rimY + 116} -90 ${rimY + 134}`, '#FFFFFF', 0.3, 14);
  const shell = shape(outer, '#6B4A31', deco, { sw: 5.5 });
  // rim: outer husk ring, white flesh ring, inner hollow
  const rim =
    ell(0, rimY, 214, 44, '#573A26', { stroke: INK, sw: 5.5 }) +
    ell(0, rimY + 1, 196, 36, '#F4EAD8', { stroke: INK, sw: 4.5 }) +
    ell(0, rimY + 2, 172, 27, '#D9C6A6') +
    ell(0, rimY + 8, 168, 22, '#8E6E4B', { opacity: 0.9 }) +
    `<path d="M -150 ${rimY + 6} Q 0 ${rimY + 34} 150 ${rimY + 6}" fill="none" stroke="#5F452D" stroke-width="4" opacity="0.5"/>`;
  // a few trinkets / rock salt crystals in the bowl
  let gems = '';
  const gc = [C.rose, '#EADBC1', C.brassLight, C.sageLight, '#F1E4D3'];
  for (let i = 0; i < 7; i++) {
    const gx = r.range(-110, 110);
    const gy = rimY + r.range(-2, 12);
    gems += `<ellipse cx="${f(gx)}" cy="${f(gy)}" rx="${f(r.range(10, 16))}" ry="${f(r.range(6, 10))}" fill="${gc[i % gc.length]}" stroke="${INK}" stroke-width="3" opacity="0.95"/>`;
  }
  return shell + rim + gems;
}

/** Reusable beeswax food wraps with botanical print, partly rolled. */
export function beeswaxWraps(c: Ctx): string {
  const r = c.rng;
  const base = c.a;
  const sheet = (dx: number, dy: number, rot: number, w: number, h: number, col: string, pat: 'leaves' | 'berries' | 'honey') => {
    const d = `M ${-w / 2 + 14} ${-h / 2} L ${w / 2 - 14} ${-h / 2} Q ${w / 2} ${-h / 2} ${w / 2} ${-h / 2 + 14} L ${w / 2} ${h / 2 - 14} Q ${w / 2} ${h / 2} ${w / 2 - 14} ${h / 2} L ${-w / 2 + 14} ${h / 2} Q ${-w / 2} ${h / 2} ${-w / 2} ${h / 2 - 14} L ${-w / 2} ${-h / 2 + 14} Q ${-w / 2} ${-h / 2} ${-w / 2 + 14} ${-h / 2} Z`;
    let deco = `<path d="${d}" fill="${col}"/>`;
    // honeycomb emboss
    for (let yy = -h / 2 + 20; yy < h / 2 - 10; yy += 26) {
      for (let xx = -w / 2 + 20; xx < w / 2 - 10; xx += 30) {
        const ox = xx + (Math.round(yy / 26) % 2 ? 15 : 0);
        deco += `<path d="M ${f(ox)} ${f(yy - 10)} l 9 5 l 0 11 l -9 5 l -9 -5 l 0 -11 Z" fill="none" stroke="${darken(col, 0.22)}" stroke-width="2.4" opacity="0.5"/>`;
      }
    }
    if (pat === 'leaves') {
      for (let i = 0; i < 4; i++) {
        const lx = r.range(-w / 2 + 50, w / 2 - 60);
        const ly = r.range(-h / 2 + 40, h / 2 - 40);
        const a = r.range(0, 6.28);
        deco += `<path d="${leafPath(lx, ly, 56, 15, a)}" fill="${C.forestMid}" opacity="0.82"/><path d="M ${f(lx)} ${f(ly)} l ${f(Math.cos(a) * 52)} ${f(Math.sin(a) * 52)}" stroke="${lighten(C.forestMid, 0.4)}" stroke-width="2.4" opacity="0.8"/>`;
      }
    } else if (pat === 'berries') {
      for (let i = 0; i < 5; i++) {
        const lx = r.range(-w / 2 + 44, w / 2 - 50);
        const ly = r.range(-h / 2 + 40, h / 2 - 40);
        deco += `<circle cx="${f(lx)}" cy="${f(ly)}" r="11" fill="${C.madder}" opacity="0.85"/><circle cx="${f(lx + 16)}" cy="${f(ly + 8)}" r="9" fill="${C.terra}" opacity="0.85"/><path d="${leafPath(lx - 6, ly - 6, 36, 10, -0.7)}" fill="${C.forestMid}" opacity="0.8"/>`;
      }
    } else {
      for (let i = 0; i < 3; i++) {
        const fx = r.range(-w / 2 + 60, w / 2 - 60);
        const fy = r.range(-h / 2 + 50, h / 2 - 50);
        deco += flower(fx, fy, 24, 6, C.honey, darken(C.honey, 0.3), { rotate: i * 30 });
      }
    }
    deco += gloss(`M ${-w / 2 + 24} ${-h / 2 + 20} L ${-w / 2 + 24} ${h / 2 - 44}`, '#FFFFFF', 0.28, 10);
    return `<g transform="translate(${dx} ${dy}) rotate(${rot})">${shape(d, 'none', deco, { sw: 5.5 })}</g>`;
  };
  let out = '';
  out += sheet(-96, -46, -9, 300, 230, lighten(base, 0.12), 'leaves');
  out += sheet(74, -52, 8, 300, 240, base, 'berries');
  // a rolled wrap in front
  const roll = `<g transform="translate(-30 14) rotate(-3)">` +
    shape('M -170 -36 L 150 -36 C 184 -36 190 14 164 26 C 100 34 -100 34 -156 28 C -186 22 -188 -30 -170 -36 Z', lighten(base, 0.06), stripesH(-170, -30, 350, 60, 15, darken(base, 0.25), 3, 0.3) + gloss('M -140 -24 L 120 -24', '#FFFFFF', 0.3, 8), { sw: 5.5 }) +
    ell(164, -5, 22, 31, lighten(base, 0.2), { stroke: INK, sw: 5 }) + stroke('M 164 -5 C 156 -16 172 -20 176 -6 C 178 6 162 10 158 -2', darken(base, 0.35), 4) + `</g>`;
  out += roll;
  // honey dipper lying beside
  out += `<g transform="translate(120 26) rotate(-10)">${stroke('M -86 0 L 20 0', INK, 14) + stroke('M -86 0 L 20 0', C.woodLight, 8)}${shape('M 14 -14 C 44 -26 84 -20 90 0 C 84 20 44 26 14 14 C 4 8 4 -8 14 -14 Z', C.wood, stripesV(14, -24, 76, 48, 11, darken(C.wood, 0.35), 3, 0.45), { sw: 5 })}</g>`;
  return out;
}

/** Eucalyptus shower steamers: round pressed tablets. */
export function showerSteamers(c: Ctx): string {
  const r = c.rng;
  let out = '';
  const disc = (cx: number, cy: number, s: number, col: string, face: boolean) => {
    const rx = 104 * s;
    const ry = 36 * s;
    const th = 34 * s;
    let g = shape(`M ${cx - rx} ${cy} L ${cx - rx} ${cy + th} A ${rx} ${ry} 0 0 0 ${cx + rx} ${cy + th} L ${cx + rx} ${cy} A ${rx} ${ry} 0 0 0 ${cx - rx} ${cy} Z`, darken(col, 0.12), ``, { sw: 5.5 });
    g += shape(`M ${cx - rx} ${cy} A ${rx} ${ry} 0 1 1 ${cx + rx} ${cy} A ${rx} ${ry} 0 1 1 ${cx - rx} ${cy} Z`, col, dotsScatter(cx - rx, cy - ry, rx * 2, ry * 2, 26, darken(col, 0.3), 1.5 * s, 3.4 * s, r, 0.5), { sw: 5.5 });
    if (face) {
      // embossed eucalyptus sprig
      g += `<path d="M ${cx - 50 * s} ${cy + 8 * s} Q ${cx - 6 * s} ${cy - 14 * s} ${cx + 50 * s} ${cy - 8 * s}" fill="none" stroke="${C.forest}" stroke-width="${f(5 * s)}" stroke-linecap="round"/>`;
      for (let i = 0; i < 5; i++) {
        const px = cx - 38 * s + i * 20 * s;
        const py = cy - 2 * s;
        g += `<ellipse cx="${f(px)}" cy="${f(py - (i % 2 ? 9 : -4) * s)}" rx="${f(11 * s)}" ry="${f(8 * s)}" fill="${C.forestMid}" stroke="${C.forest}" stroke-width="${f(2.5 * s)}"/>`;
      }
    }
    return g;
  };
  out += disc(20, -150, 0.92, lighten(c.a, 0.1), true);
  out += disc(-22, -112, 0.92, c.a, true);
  out += disc(10, -68, 0.98, lighten(c.a, 0.06), true);
  // leaning disc
  out += `<g transform="translate(178 4) rotate(-64)">${disc(0, -30, 0.86, c.a, true)}</g>`;
  // eucalyptus sprigs
  out += `<g transform="translate(-150 8)">${sprig(0, 0, 250, -1.05, C.sageDark, r, 1.25)}${sprig(40, 10, 190, -1.25, C.sage, r, 1.1)}</g>`;
  out += `<g transform="translate(118 18) rotate(24)">${sprig(0, 0, 150, -0.2, C.moss, r, 1.1)}</g>`;
  return out;
}

/** Jute drawstring sachets filled with dried botanicals. */
export function sachets(c: Ctx): string {
  const r = c.rng;
  const specs = [
    { x: -132, s: 0.92, fill: C.mauve, label: 'lavender' },
    { x: 118, s: 0.86, fill: C.sageDark, label: 'lemongrass' },
    { x: -6, s: 1.06, fill: C.rose, label: 'rose' },
  ] as const;
  let out = '';
  specs.forEach((sp, i) => {
    const w = 118 * sp.s;
    const h = 250 * sp.s;
    const neckY = -h + 30 * sp.s;
    const d = `M ${sp.x - w * 0.62} ${-12} C ${sp.x - w * 1.02} -h * 0.34 ${sp.x - w * 0.86} ${neckY + 40} ${sp.x - w * 0.36} ${neckY} C ${sp.x - w * 0.2} ${neckY - 8} ${sp.x + w * 0.2} ${neckY - 8} ${sp.x + w * 0.36} ${neckY} C ${sp.x + w * 0.86} ${neckY + 40} ${sp.x + w * 1.02} -h * 0.34} ${sp.x + w * 0.62} -12 C ${sp.x + w * 0.3} ${2} ${sp.x - w * 0.3} ${2} ${sp.x - w * 0.62} -12 Z`;
    // ruffle top
    const ruffleD = `M ${sp.x - w * 0.4} ${neckY + 6} C ${sp.x - w * 0.6} ${neckY - 28} ${sp.x - w * 0.5} ${neckY - 58} ${sp.x - w * 0.24} ${neckY - 44} C ${sp.x - w * 0.1} ${neckY - 68} ${sp.x + w * 0.16} ${neckY - 68} ${sp.x + w * 0.26} ${neckY - 42} C ${sp.x + w * 0.5} ${neckY - 56} ${sp.x + w * 0.6} ${neckY - 26} ${sp.x + w * 0.4} ${neckY + 6} Z`;
    out += shape(ruffleD, lighten(C.jute, 0.1), stripesV(sp.x - w * 0.6, neckY - 70, w * 1.2, 80, 15 * sp.s, darken(C.jute, 0.2), 3, 0.35), { sw: 5.5 });
    let deco = `<path d="${d}" fill="${C.jute}"/>`;
    // woven jute texture
    for (let k = 0; k < 9; k++) {
      deco += `<line x1="${sp.x - w}" y1="${-20 - k * h * 0.1}" x2="${sp.x + w}" y2="${-20 - k * h * 0.1}" stroke="${darken(C.jute, 0.3)}" stroke-width="2.4" opacity="0.22"/>`;
    }
    for (let k = 0; k < 7; k++) deco += `<line x1="${sp.x - w * 0.7 + k * w * 0.24}" y1="${neckY + 20}" x2="${sp.x - w * 0.56 + k * w * 0.2}" y2="0" stroke="${darken(C.jute, 0.25)}" stroke-width="2.2" opacity="0.2"/>`;
    deco += shadeFill(`M ${sp.x + w * 0.2} ${neckY - 10} C ${sp.x + w * 1.1} ${-h * 0.4} ${sp.x + w} -40 ${sp.x + w * 0.4} 10 L ${sp.x + w * 1.3} 10 L ${sp.x + w * 1.3} ${neckY - 10} Z`, darken(C.jute, 0.5), 0.2);
    deco += gloss(`M ${sp.x - w * 0.58} -30 C ${sp.x - w * 0.84} ${-h * 0.34} ${sp.x - w * 0.72} ${neckY + 60} ${sp.x - w * 0.44} ${neckY + 30}`, '#FFFFFF', 0.26, 12);
    out += shape(d, 'none', deco, { sw: 5.5 });
    // twine tie
    out += stroke(`M ${sp.x - w * 0.42} ${neckY + 12} Q ${sp.x} ${neckY + 22} ${sp.x + w * 0.42} ${neckY + 12}`, INK, 16) + stroke(`M ${sp.x - w * 0.42} ${neckY + 12} Q ${sp.x} ${neckY + 22} ${sp.x + w * 0.42} ${neckY + 12}`, '#B48C5C', 9);
    out += stroke(`M ${sp.x + w * 0.3} ${neckY + 16} q 30 16 42 36 M ${sp.x + w * 0.3} ${neckY + 16} q -4 30 -22 42`, INK, 9) + stroke(`M ${sp.x + w * 0.3} ${neckY + 16} q 30 16 42 36 M ${sp.x + w * 0.3} ${neckY + 16} q -4 30 -22 42`, '#B48C5C', 5);
    // little stamped label with botanical icon
    const ly = -h * 0.42;
    out += `<rect x="${sp.x - 36 * sp.s}" y="${f(ly)}" width="${72 * sp.s}" height="${58 * sp.s}" rx="6" fill="#F5EBD9" stroke="${INK}" stroke-width="4" opacity="0.96"/>`;
    if (sp.label === 'lavender') {
      out += sprig(sp.x, ly + 46 * sp.s, 40 * sp.s, -1.57, C.mauve, r, 1.1);
    } else if (sp.label === 'rose') {
      out += flower(sp.x, ly + 28 * sp.s, 20 * sp.s, 6, C.roseDark, darken(C.roseDark, 0.25), { rotate: 15 });
    } else {
      out += sprig(sp.x, ly + 48 * sp.s, 42 * sp.s, -1.57, C.moss, r, 1.1);
    }
    void i;
  });
  // loose dried buds on table
  out += petalsOnTable(r, 0, 16, 14, [C.mauve, lighten(C.mauve, 0.2), C.rose, C.sageDark, C.ochre], 6);
  return out;
}

/** A clean wrapped bar of soap with paper band (used for guest soaps / gifts). */
export function soapWrapped(c: Ctx): string {
  const col = c.a;
  const d = 'M -170 -110 L 120 -110 C 150 -110 164 -92 164 -62 L 164 -10 C 164 14 150 20 126 20 L -150 20 C -174 20 -180 2 -178 -22 L -178 -84 C -178 -102 -176 -110 -170 -110 Z';
  const deco = `<rect x="-178" y="-110" width="344" height="132" fill="${lighten(col, 0.1)}"/>` + `<rect x="-56" y="-114" width="112" height="140" fill="${c.n}" stroke="${darken(c.n, 0.3)}" stroke-width="3"/>` + flower(0, -44, 26, 8, col, darken(col, 0.22)) + dotsScatter(-170, -108, 340, 130, 12, darken(col, 0.3), 1.6, 3.4, c.rng, 0.35) + gloss('M -156 -84 L -156 0', '#FFFFFF', 0.3, 10);
  return shape(d, 'none', deco, { sw: 5.5 }) + stroke('M -178 -70 Q -60 -58 0 -66 T 164 -70', darken(col, 0.3), 3.5, { opacity: 0.45 });
}
