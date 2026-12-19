/**
 * Woodcraft drawers: boxes, boards, bowls, frames, mirrors, toys and trays.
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
  fringe,
  gloss,
  leafPath,
  lighten,
  mix,
  rect,
  shape,
  shadeFill,
  sprig,
  stripesV,
  stroke,
  type Rng,
} from './core';
import type { Ctx } from './types';

export function grain(x: number, y: number, w: number, h: number, col: string, rng: Rng, n = 10, op = 0.3, sw = 3.4): string {
  let out = '';
  for (let i = 0; i < n; i++) {
    const yy = y + ((i + rng.range(0.1, 0.9)) * h) / n;
    const amp = rng.range(4, 12);
    const ph = rng.range(0, 40);
    out += `<path d="M ${f(x - 10)} ${f(yy)} Q ${f(x + w * 0.3)} ${f(yy - amp + ph * 0.2)} ${f(x + w * 0.55)} ${f(yy + amp * 0.5)} T ${f(x + w + 10)} ${f(yy + rng.range(-amp, amp) * 0.4)}" fill="none" stroke="${col}" stroke-width="${sw}" opacity="${op}" stroke-linecap="round"/>`;
  }
  return out;
}

function knot(cx: number, cy: number, r: number, col: string, op = 0.4): string {
  return `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(r)}" ry="${f(r * 0.62)}" fill="none" stroke="${col}" stroke-width="3.4" opacity="${op}"/><ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(r * 0.52)}" ry="${f(r * 0.32)}" fill="none" stroke="${col}" stroke-width="3" opacity="${op}"/><ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(r * 0.16)}" ry="${f(r * 0.1)}" fill="${col}" opacity="${op}"/>`;
}

// ---------------------------------------------------------------------------

export function carvedBox(c: Ctx, o: { base?: string; jaali?: boolean; wide?: number } = {}): string {
  const r = c.rng;
  const base = o.base ?? c.a;
  const W2 = o.wide ?? 200;
  const gcol = darken(base, 0.4);
  const lcol = lighten(base, 0.25);
  let out = '';
  // feet
  out += shape(`M ${-W2 + 28} -8 L ${-W2 + 16} 0 L ${-W2 + 70} 0 L ${-W2 + 74} -8 Z`, darken(base, 0.2), '', { sw: 5 });
  out += shape(`M ${W2 - 28} -8 L ${W2 - 16} 0 L ${W2 - 70} 0 L ${W2 - 74} -8 Z`, darken(base, 0.2), '', { sw: 5 });
  // lid top face (perspective)
  const lidTop = `M ${-W2} -252 L ${W2} -252 L ${W2 - 26} -286 L ${-W2 + 26} -286 Z`;
  let topDeco = `<path d="${lidTop}" fill="${lighten(base, 0.14)}"/>`;
  // jaali floral cut-work: dark holes in symmetric pattern
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < 6; i++) {
      const cx = (i - 2.5) * 62;
      const cy = -278 + row * 14;
      topDeco += `<ellipse cx="${cx}" cy="${cy}" rx="17" ry="4.6" fill="${darken(base, 0.55)}" opacity="0.85"/>`;
    }
  }
  for (let i = 0; i < 5; i++) {
    const cx = (i - 2) * 80;
    topDeco += flower(cx, -268, 19, 8, darken(base, 0.5), lighten(base, 0.2), { rotate: i * 12 });
  }
  out += shape(lidTop, 'none', topDeco, { sw: 5.5 });
  // lid front band
  const lidD = `M ${-W2 - 6} -252 L ${W2 + 6} -252 L ${W2 + 6} -206 L ${-W2 - 6} -206 Z`;
  let lidDeco = `<path d="${lidD}" fill="${base}"/>`;
  lidDeco += grain(-W2, -252, W2 * 2, 46, gcol, r, 3, 0.3);
  for (let i = 0; i < 7; i++) {
    const cx = -W2 + 34 + i * ((W2 * 2 - 68) / 6);
    lidDeco += `<path d="M ${cx - 16} -229 Q ${cx} -248 ${cx + 16} -229 Q ${cx} -210 ${cx - 16} -229 Z" fill="${darken(base, 0.3)}" opacity="0.8"/>`;
    lidDeco += circ(cx, -229, 4, lighten(base, 0.35));
  }
  lidDeco += gloss(`M ${-W2 + 16} -246 L ${-W2 + 70} -246`, '#FFFFFF', 0.35, 7);
  out += shape(lidD, 'none', lidDeco, { sw: 5.5 });
  // body
  const bodyD = `M ${-W2} -4 L ${-W2} -204 Q ${-W2} -214 ${-W2 + 10} -214 L ${W2 - 10} -214 Q ${W2} -214 ${W2} -204 L ${W2} -4 Q ${W2} 4 ${W2 - 10} 4 L ${-W2 + 10} 4 Q ${-W2} 4 ${-W2} -4 Z`;
  let bDeco = `<path d="${bodyD}" fill="${base}"/>`;
  bDeco += grain(-W2, -210, W2 * 2, 214, gcol, r, 9, 0.26);
  bDeco += shadeFill(`M ${W2 * 0.35} -220 C ${W2 + 10} -150 ${W2 + 10} -40 ${W2 * 0.4} 10 L ${W2 + 30} 10 L ${W2 + 30} -220 Z`, darken(base, 0.5), 0.2);
  // carved front panel
  bDeco += `<rect x="${-W2 + 22}" y="-190" width="${W2 * 2 - 44}" height="162" rx="8" fill="${darken(base, 0.1)}" stroke="${darken(base, 0.35)}" stroke-width="4"/>`;
  // central lotus medallion + vines
  bDeco += flower(0, -110, 46, 12, lighten(base, 0.12), darken(base, 0.35), { rotate: 7 });
  bDeco += flower(0, -110, 24, 8, base, lcol, { rotate: 22 });
  for (const dir of [-1, 1]) {
    let d = `M ${dir * 44} -110`;
    for (let k = 1; k <= 3; k++) d += ` Q ${dir * (44 + k * 22)} ${-110 - (k % 2 ? 26 : 14)} ${dir * (30 + k * 36)} ${-110 + (k % 2 ? -20 : 14)}`;
    bDeco += `<path d="${d}" fill="none" stroke="${darken(base, 0.38)}" stroke-width="4.5" stroke-linecap="round" opacity="0.7"/>`;
    for (let k = 1; k <= 3; k++) {
      bDeco += `<path d="${leafPath(dir * (46 + k * 34), -110 + (k % 2 ? -14 : 4), 30, 9, dir > 0 ? -0.7 + k * 0.6 : Math.PI + 0.7 - k * 0.6)}" fill="${lighten(base, 0.16)}" stroke="${darken(base, 0.35)}" stroke-width="2.5"/>`;
    }
  }
  // corner brass brackets
  for (const [sx, sy] of [[-W2 + 10, -204], [W2 - 10, -204], [-W2 + 10, -6], [W2 - 10, -6]] as const) {
    const dx = sx < 0 ? 1 : -1;
    const dy = sy < -100 ? 1 : -1;
    bDeco += `<path d="M ${sx} ${sy} l ${dx * 30} 0 l ${-dx * 30} ${dy * 30} Z" fill="${C.brass}" stroke="${INK}" stroke-width="3.4"/>`;
  }
  // brass clasp
  bDeco += shape(`M -22 -252 L 22 -252 L 22 -176 Q 22 -160 10 -158 L -10 -158 Q -22 -160 -22 -176 Z`, C.brass, gloss('M -10 -242 L -10 -190', '#FFFFFF', 0.4, 6), { sw: 5 });
  bDeco += circ(0, -196, 9, darken(C.brass, 0.35), { stroke: INK, sw: 3.5 }) + `<rect x="-4" y="-200" width="8" height="14" rx="3" fill="${darken(C.brass, 0.6)}"/>`;
  out += shape(bodyD, 'none', bDeco, { sw: 5.5 });
  return out;
}

export function servingBoard(c: Ctx, o: { base?: string; round?: boolean } = {}): string {
  const r = c.rng;
  const base = o.base ?? c.a;
  const gcol = darken(base, 0.42);
  let out = '';
  if (o.round) {
    const d = `M -196 0 C -200 -120 -150 -230 0 -230 C 150 -230 200 -120 196 0 Z`;
    let deco = `<path d="${d}" fill="${base}"/>`;
    deco += grain(-200, -220, 400, 210, gcol, r, 12, 0.3, 4);
    deco += `<path d="M -156 -16 C -160 -112 -118 -196 0 -196 C 118 -196 160 -112 156 -16" fill="none" stroke="${gcol}" stroke-width="6" opacity="0.5"/>`;
    deco += gloss('M -150 -60 C -146 -120 -114 -170 -60 -188', '#FFFFFF', 0.3, 12);
    return shape(d, 'none', deco, { sw: 5.5 }) + ell(0, -3, 150, 16, darken(base, 0.2), { stroke: INK, sw: 4.5 });
  }
  // paddle board leaning upright, handle at top
  const d = 'M -122 0 C -160 -80 -176 -190 -160 -290 C -150 -380 -110 -470 -74 -548 L -56 -612 C -52 -640 -26 -648 0 -648 C 26 -648 52 -640 56 -612 L 74 -548 C 110 -470 150 -380 160 -290 C 176 -190 160 -80 122 0 C 60 10 -60 10 -122 0 Z';
  let deco = `<path d="${d}" fill="${base}"/>`;
  // vertical grain since board stands
  for (let i = 0; i < 11; i++) {
    const x = -150 + i * 30 + r.range(-6, 6);
    deco += `<path d="M ${f(x * 0.6)} -620 C ${f(x * 1.1)} -460 ${f(x * 1.2 + r.range(-14, 14))} -240 ${f(x * 0.9)} 12" fill="none" stroke="${gcol}" stroke-width="${f(r.range(2.6, 4.4))}" opacity="0.32" stroke-linecap="round"/>`;
  }
  deco += knot(-40, -330, 34, gcol, 0.4) + knot(64, -120, 26, gcol, 0.34);
  // juice groove
  deco += `<path d="M -104 -26 C -136 -96 -146 -196 -132 -286 C -124 -356 -94 -420 -66 -470 L -46 -520 L 46 -520 L 66 -470 C 94 -420 124 -356 132 -286 C 146 -196 136 -96 104 -26 C 50 -18 -50 -18 -104 -26 Z" fill="none" stroke="${gcol}" stroke-width="6" opacity="0.65"/>`;
  deco += `<path d="M -118 -30 C -150 -100 -160 -196 -146 -288 C -138 -360 -104 -430 -76 -480" fill="none" stroke="${lighten(base, 0.4)}" stroke-width="4" opacity="0.5"/>`;
  deco += shadeFill('M 70 -560 C 160 -420 190 -160 120 12 L 200 12 L 200 -560 Z', darken(base, 0.5), 0.18);
  deco += gloss('M -122 -70 C -140 -150 -142 -250 -118 -350', '#FFFFFF', 0.26, 13);
  // hanging hole + leather loop
  deco += circ(0, -588, 17, darken(base, 0.52), { stroke: INK, sw: 4.5 });
  out += shape(d, 'none', deco, { sw: 5.5 });
  out += stroke('M -12 -600 C -30 -666 30 -680 20 -616', INK, 16) + stroke('M -12 -600 C -30 -666 30 -680 20 -616', C.chestnut, 9);
  out += circ(0, -588, 22, 'none', { stroke: INK, sw: 5 }) + circ(0, -588, 22, 'none', { stroke: C.brass, sw: 3.2, opacity: 0.9 });
  return out;
}

export function woodBowl(c: Ctx, o: { pedestal?: boolean; fruits?: boolean; base?: string; dark?: boolean } = {}): string {
  const r = c.rng;
  const base = o.base ?? (o.dark ? C.chestnut : c.a);
  const gcol = darken(base, 0.45);
  const rimY = -190;
  const rimW = 232;
  let out = '';
  if (o.pedestal) {
    out += shape(`M -108 -40 L -86 -74 L 86 -74 L 108 -40 Z`, darken(base, 0.1), grain(-90, -76, 180, 36, gcol, r, 3, 0.3), { sw: 5.5 });
    out += shape(`M -108 -40 C -100 -22 -60 -8 0 -8 C 60 -8 100 -22 108 -40 Z`, darken(base, 0.18), '', { sw: 5.5 });
  }
  // bowl body
  const body = `M ${-rimW} ${rimY} C ${-rimW + 12} ${rimY + 96} -130 ${rimY + 178} -56 ${rimY + (o.pedestal ? 122 : 186)} L 56 ${rimY + (o.pedestal ? 122 : 186)} C 130 ${rimY + 178} ${rimW - 12} ${rimY + 96} ${rimW} ${rimY} Z`;
  let deco = `<path d="${body}" fill="${base}"/>`;
  // horizontal turned grain rings
  for (let i = 0; i < 9; i++) {
    const t = (i + 1) / 10;
    const yy = rimY + t * 170;
    const half = rimW * Math.sqrt(Math.max(0.05, 1 - Math.pow(t, 2.2) * 0.82));
    deco += `<path d="M ${f(-half)} ${f(yy)} Q 0 ${f(yy + 22 + t * 14)} ${f(half)} ${f(yy)}" fill="none" stroke="${gcol}" stroke-width="3.6" opacity="0.34"/>`;
    deco += `<path d="M ${f(-half * 0.86)} ${f(yy + 16)} Q 0 ${f(yy + 34)} ${f(half * 0.86)} ${f(yy + 16)}" fill="none" stroke="${lighten(base, 0.35)}" stroke-width="3" opacity="0.32"/>`;
  }
  deco += shadeFill(`M 90 ${rimY - 10} C 210 ${rimY + 40} 190 ${rimY + 160} 70 ${rimY + 190} L 260 ${rimY + 190} L 260 ${rimY - 10} Z`, darken(base, 0.5), 0.22);
  deco += gloss(`M -204 ${rimY + 26} C -196 ${rimY + 84} -166 ${rimY + 130} -128 ${rimY + 150}`, '#FFFFFF', 0.28, 15);
  const lip = ell(0, rimY, rimW, 40, darken(base, 0.1), { stroke: INK, sw: 5.5 }) + ell(0, rimY + 2, rimW - 22, 28, darken(base, 0.46)) + ell(0, rimY + 12, rimW - 44, 18, darken(base, 0.3), { opacity: 0.8 }) + `<path d="M ${-rimW + 30} ${rimY + 2} Q 0 ${rimY + 34} ${rimW - 30} ${rimY + 2}" fill="none" stroke="${lighten(base, 0.35)}" stroke-width="4" opacity="0.5"/>`;
  out += shape(body, 'none', deco, { sw: 5.5 }) + lip;
  if (o.fruits) {
    // fruits nestled in the bowl
    const fruit = (x: number, y: number, rad: number, col: string, kind: 'apple' | 'orange' | 'pear' | 'lemon') => {
      let g = '';
      if (kind === 'pear') {
        g = shape(`M ${x} ${y - rad * 1.45} C ${x + rad * 0.5} ${y - rad * 1.45} ${x + rad * 0.5} ${y - rad * 0.7} ${x + rad * 0.95} ${y - rad * 0.2} C ${x + rad * 1.3} ${y + rad * 0.5} ${x + rad * 0.6} ${y + rad} ${x} ${y + rad} C ${x - rad * 0.6} ${y + rad} ${x - rad * 1.3} ${y + rad * 0.5} ${x - rad * 0.95} ${y - rad * 0.2} C ${x - rad * 0.5} ${y - rad * 0.7} ${x - rad * 0.5} ${y - rad * 1.45} ${x} ${y - rad * 1.45} Z`, col, shadeFill(`M ${x + rad * 0.2} ${y - rad * 1.5} C ${x + rad * 1.4} ${y - rad * 0.4} ${x + rad} ${y + rad * 0.6} ${x + rad * 0.3} ${y + rad} L ${x + rad * 1.5} ${y + rad} Z`, darken(col, 0.5), 0.22) + gloss(`M ${x - rad * 0.5} ${y - rad * 0.2} C ${x - rad * 0.8} ${y + rad * 0.1} ${x - rad * 0.7} ${y + rad * 0.4} ${x - rad * 0.5} ${y + rad * 0.6}`, '#FFFFFF', 0.32, rad * 0.16), { sw: 5 });
        g += stroke(`M ${x} ${y - rad * 1.42} q ${rad * 0.1} ${-rad * 0.3} ${rad * 0.34} ${-rad * 0.4}`, INK, 6) + `<path d="${leafPath(x + rad * 0.14, y - rad * 1.7, rad * 0.8, rad * 0.26, -0.3)}" fill="${C.olive}" stroke="${INK}" stroke-width="3.6"/>`;
      } else {
        g = shape(`M ${x} ${y - rad} C ${x + rad * 1.25} ${y - rad} ${x + rad * 1.25} ${y + rad * 0.9} ${x} ${y + rad} C ${x - rad * 1.25} ${y + rad * 0.9} ${x - rad * 1.25} ${y - rad} ${x} ${y - rad} Z`, col, shadeFill(`M ${x + rad * 0.2} ${y - rad * 1.1} C ${x + rad * 1.5} ${y - rad * 0.5} ${x + rad * 1.2} ${y + rad * 0.7} ${x + rad * 0.3} ${y + rad + 4} L ${x + rad * 1.6} ${y + rad + 4} Z`, darken(col, 0.5), 0.24) + gloss(`M ${x - rad * 0.58} ${y - rad * 0.3} C ${x - rad * 0.8} ${y} ${x - rad * 0.72} ${y + rad * 0.3} ${x - rad * 0.5} ${y + rad * 0.55}`, '#FFFFFF', 0.36, rad * 0.17) + dotsScatter(x - rad, y - rad, rad * 2, rad * 2, 8, darken(col, 0.35), 1.4, 3, r, 0.4), { sw: 5 });
        g += stroke(`M ${x} ${y - rad + 2} q ${rad * 0.08} ${-rad * 0.3} ${rad * 0.3} ${-rad * 0.34}`, INK, 6) + `<path d="${leafPath(x + rad * 0.16, y - rad * 0.34, rad * 0.72, rad * 0.24, -0.36)}" fill="${C.moss}" stroke="${INK}" stroke-width="3.6"/>`;
      }
      return g;
    };
    out += fruit(-126, -246, 62, C.madder, 'apple');
    out += fruit(-26, -266, 50, C.amber, 'orange');
    out += fruit(64, -254, 56, '#C9C46A', 'pear');
    out += fruit(142, -230, 46, '#E3C257', 'lemon');
    out += fruit(16, -212, 52, '#D98C4A', 'orange');
    // bowl lip rim re-drawn at front to nestle fruits
    out += `<path d="M ${-rimW + 8} ${rimY + 8} C ${-rimW + 96} ${rimY + 56} -70 ${rimY + 54} 0 ${rimY + 44} C 80 ${rimY + 54} ${rimW - 96} ${rimY + 56} ${rimW - 8} ${rimY + 8}" fill="none" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/>`;
  }
  void gcol;
  return out;
}

export function spiceBox(c: Ctx): string {
  const r = c.rng;
  const base = c.a;
  const gcol = darken(base, 0.42);
  let out = '';
  // body cylinder
  const bodyD = 'M -224 -118 C -224 -70 -150 -44 0 -44 C 150 -44 224 -70 224 -118 L 214 -8 C 210 26 120 42 0 42 C -120 42 -210 26 -214 -8 Z';
  let deco = `<path d="${bodyD}" fill="${base}"/>`;
  deco += grain(-220, -110, 440, 140, gcol, r, 7, 0.3, 4);
  deco += shadeFill('M 70 -130 C 200 -100 230 -20 150 46 L 280 46 L 280 -130 Z', darken(base, 0.5), 0.22);
  deco += gloss('M -188 -94 C -184 -56 -128 -30 -60 -22', '#FFFFFF', 0.3, 14);
  out += shape(bodyD, 'none', deco, { sw: 5.5 });
  // top opening with compartments
  out += ell(0, -122, 224, 66, darken(base, 0.12), { stroke: INK, sw: 5.5 });
  out += ell(0, -120, 200, 54, '#4A3020', { stroke: INK, sw: 4.5 });
  // inner wooden divider rings + spice mounds
  const spices: Array<[number, number, string, string]> = [
    [0, -120, C.mustard, '#F0CF6E'],
    [0, -152, C.madder, '#D06A4A'],
    [-106, -136, '#8A5A32', '#B47A48'],
    [106, -136, '#5C4630', '#806648'],
    [-112, -104, '#6E7A3C', '#98A45E'],
    [112, -104, '#C77A2C', '#E7A454'],
    [0, -88, '#7A4630', '#A16448'],
  ];
  spices.forEach(([sx, sy, col, hi], i) => {
    // mound
    deco = '';
    void deco;
    out += `<ellipse cx="${sx}" cy="${sy}" rx="46" ry="16" fill="${darken(base, 0.2)}" stroke="${INK}" stroke-width="4"/>`;
    out += `<path d="M ${sx - 40} ${sy + 2} C ${sx - 28} ${sy - 22} ${sx + 28} ${sy - 22} ${sx + 40} ${sy + 2} C ${sx + 20} ${sy + 12} ${sx - 20} ${sy + 12} ${sx - 40} ${sy + 2} Z" fill="${col}" stroke="${INK}" stroke-width="4"/>`;
    out += `<path d="M ${sx - 24} ${sy - 2} C ${sx - 12} ${sy - 16} ${sx + 10} ${sy - 16} ${sx + 24} ${sy - 4}" fill="none" stroke="${hi}" stroke-width="5" opacity="0.75" stroke-linecap="round"/>`;
    out += dotsScatter(sx - 30, sy - 16, 60, 22, 7, hi, 1.2, 2.6, r, 0.8);
    void i;
  });
  // outer rim highlight
  out += ell(0, -122, 224, 66, 'none', { stroke: INK, sw: 5.5 });
  out += `<path d="M -196 -142 C -120 -172 120 -172 196 -142" fill="none" stroke="${lighten(base, 0.4)}" stroke-width="5" opacity="0.5" stroke-linecap="round"/>`;
  // lid leaning against the right side
  const lid = `<g transform="translate(236 2) rotate(12)">` +
    shape('M -30 0 L -30 -250 C 10 -258 50 -252 70 -238 L 70 0 C 30 12 -4 8 -30 0 Z', lighten(base, 0.08), grain(-30, -250, 100, 250, gcol, r, 6, 0.3) + `<path d="M 2 -240 C -2 -150 -2 -80 2 0" fill="none" stroke="${gcol}" stroke-width="5" opacity="0.5"/><path d="M 40 -244 C 36 -150 36 -80 40 -4" fill="none" stroke="${gcol}" stroke-width="5" opacity="0.5"/>` + gloss('M 10 -230 L 10 -30', '#FFFFFF', 0.3, 9), { sw: 5.5 }) +
    shape('M 58 -192 C 92 -188 96 -150 62 -146 Z', C.brass, gloss('M 66 -184 L 84 -172', '#FFFFFF', 0.4, 5), { sw: 5 }) +
    `</g>`;
  out += lid;
  // little brass spoon resting on the rim
  out += `<g transform="translate(-120 -150) rotate(-24)">${stroke('M 0 0 L 108 0', INK, 15) + stroke('M 0 0 L 108 0', C.brass, 8)}${ell(-10, 0, 26, 17, C.brass, { stroke: INK, sw: 4.5 })}${ell(-10, 2, 16, 9, darken(C.brass, 0.25))}</g>`;
  // spoon rest: small spilled spice on table
  out += `<ellipse cx="-168" cy="26" rx="46" ry="10" fill="${C.mustard}" opacity="0.85"/>` + dotsScatter(-206, 18, 78, 16, 12, '#F0CF6E', 1.5, 3, r, 0.9);
  return out;
}

/** Round wall mirror in a hand-carved petal frame, leaning on a small easel. */
export function wallMirror(c: Ctx, o: { base?: string; square?: boolean; bezel?: string; metal?: boolean } = {}): string {
  const r = c.rng;
  const base = o.base ?? c.a;
  const gcol = darken(base, 0.42);
  const cy = -336;
  let out = '';
  // easel legs
  out += stroke('M -118 0 L -74 -110', INK, 18) + stroke('M -118 0 L -74 -110', darken(base, 0.15), 10);
  out += stroke('M 118 0 L 74 -110', INK, 18) + stroke('M 118 0 L 74 -110', darken(base, 0.15), 10);
  if (o.metal) {
    // square bevelled brass frame (for the brass mirror frame product)
    const s = 218;
    const outer = `M ${-s} ${cy - s + 10} Q ${-s} ${cy - s} ${-s + 10} ${cy - s} L ${s - 10} ${cy - s} Q ${s} ${cy - s} ${s} ${cy - s + 10} L ${s} ${cy + s - 10} Q ${s} ${cy + s} ${s - 10} ${cy + s} L ${-s + 10} ${cy + s} Q ${-s} ${cy + s} ${-s} ${cy + s - 10} Z`;
    let fdec = `<path d="${outer}" fill="none"/><rect x="${-s}" y="${cy - s}" width="${s * 2}" height="${s * 2}" rx="14" fill="none" stroke="${base}" stroke-width="46"/>`;
    out += shape(outer, 'none', fdec, { sw: 5.5 });
    // bevel lines & hammered dots
    out += `<rect x="${-s + 24}" y="${cy - s + 24}" width="${s * 2 - 48}" height="${s * 2 - 48}" rx="8" fill="none" stroke="${darken(base, 0.35)}" stroke-width="4" opacity="0.6"/>`;
    out += `<rect x="${-s + 46}" y="${cy - s + 46}" width="${s * 2 - 92}" height="${s * 2 - 92}" rx="4" fill="url(#glassGrad)" stroke="${INK}" stroke-width="5"/>`;
    for (let i = 0; i < 9; i++) {
      out += circ(-s + 24 + (i % 3) * 0, cy - s + 20 + i * 36, 0, 'none');
    }
    out += dotsGrid(-s + 16, cy - s + 30, s * 2 - 32, s * 2 - 60, 46, lighten(base, 0.35), 2.6, 0.6, true);
    out += gloss(`M ${-s + 80} ${cy - s + 90} L ${-s + 150} ${cy - s + 160}`, '#FFFFFF', 0.4, 16) + gloss(`M ${-s + 70} ${cy - s + 130} L ${-s + 100} ${cy - s + 160}`, '#FFFFFF', 0.32, 9);
    out += `<defs><linearGradient id="glassGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#DDE5E0"/><stop offset="0.5" stop-color="#F4F1E8"/><stop offset="1" stop-color="#C9D3CE"/></linearGradient></defs>`;
    return out;
  }
  const R = 238;
  // petal-carved outer frame
  const petals = 16;
  let deco = `<circle cx="0" cy="${cy}" r="${R}" fill="${base}"/>`;
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * Math.PI * 2;
    const px = Math.cos(a) * (R - 22);
    const py = cy + Math.sin(a) * (R - 22);
    deco += `<ellipse cx="${f(px)}" cy="${f(py)}" rx="34" ry="21" fill="${lighten(base, 0.1)}" stroke="${gcol}" stroke-width="4" transform="rotate(${f((a * 180) / Math.PI)} ${f(px)} ${f(py)})"/>`;
    deco += `<ellipse cx="${f(px)}" cy="${f(py)}" rx="20" ry="10" fill="none" stroke="${darken(base, 0.28)}" stroke-width="3.4" transform="rotate(${f((a * 180) / Math.PI)} ${f(px)} ${f(py)})"/>`;
  }
  for (let i = 0; i < 32; i++) {
    const a = ((i + 0.5) / 32) * Math.PI * 2;
    deco += circ(Math.cos(a) * (R - 2), cy + Math.sin(a) * (R - 2), 8, lighten(base, 0.16), { stroke: gcol, sw: 3 });
  }
  out += shape(`M 0 ${cy - R} A ${R} ${R} 0 1 1 -0.1 ${cy - R} Z`, 'none', deco, { sw: 5.5 });
  out += `<circle cx="0" cy="${cy}" r="${R - 2}" fill="none" stroke="${INK}" stroke-width="5.5"/>`;
  // inner bead ring
  out += `<circle cx="0" cy="${cy}" r="182" fill="${darken(base, 0.22)}" stroke="${INK}" stroke-width="5"/>`;
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2;
    out += circ(Math.cos(a) * 168, cy + Math.sin(a) * 168, 8, lighten(base, 0.2), { stroke: gcol, sw: 2.8 });
  }
  // glass
  out += `<defs><radialGradient id="mir" cx="0.35" cy="0.3" r="0.9"><stop offset="0" stop-color="#F7F3E8"/><stop offset="0.55" stop-color="#D7DFD8"/><stop offset="1" stop-color="#A9B9B2"/></radialGradient></defs>`;
  out += `<circle cx="0" cy="${cy}" r="152" fill="url(#mir)" stroke="${INK}" stroke-width="5"/>`;
  // soft reflected room: arch & window light
  out += `<g clip-path="url(#mirrorClip)"><clipPath id="mirrorClip"><circle cx="0" cy="${cy}" r="150"/></clipPath>`;
  out += `<path d="M -70 ${cy + 150} L -70 ${cy - 10} A 70 70 0 0 1 70 ${cy - 10} L 70 ${cy + 150} Z" fill="#E9C9B6" opacity="0.55"/>`;
  out += `<rect x="50" y="${cy - 130}" width="120" height="150" fill="#FFF8E8" opacity="0.5" transform="rotate(24 50 ${cy - 130})"/>`;
  out += `<path d="M -150 ${cy + 60} L -40 ${cy - 130} L -4 ${cy - 130} L -130 ${cy + 100} Z" fill="#FFFFFF" opacity="0.42"/>`;
  out += `<path d="M -110 ${cy + 110} L -10 ${cy - 80} L 14 ${cy - 80} L -90 ${cy + 126} Z" fill="#FFFFFF" opacity="0.3"/>`;
  out += `</g>`;
  // little sprig in front for scale
  void r;
  return out;
}

export function elephantToy(c: Ctx, o: { puzzle?: boolean; stacking?: boolean } = {}): string {
  const r = c.rng;
  const wood = c.a;
  const lw = lighten(wood, 0.25);
  const cream = '#EFE2CB';
  const green = C.forestMid;
  let out = '';
  if (o.stacking) {
    // stacking rings tower
    const baseY = -16;
    out += shape(`M -132 -16 C -136 -30 -100 -42 0 -42 C 100 -42 136 -30 132 -16 C 124 -2 -124 -2 -132 -16 Z`, wood, grain(-130, -40, 260, 36, darken(wood, 0.4), r, 3, 0.3), { sw: 5.5 });
    const cols = [C.terra, C.sage, C.mustard, C.forestMid, C.rose, '#E9DCC4'];
    const n = 6;
    for (let i = 0; i < n; i++) {
      const yy = -84 - i * 56;
      const rad = 118 - i * 15;
      const col = cols[i % cols.length];
      out += shape(`M ${-rad} ${yy} C ${-rad} ${yy + 34} ${rad} ${yy + 34} ${rad} ${yy} L ${rad} ${yy - 30} C ${rad} ${yy - 58} ${-rad} ${yy - 58} ${-rad} ${yy - 30} Z`, col, shadeFill(`M ${rad * 0.2} ${yy - 60} C ${rad + 20} ${yy - 30} ${rad + 20} ${yy + 10} ${rad * 0.4} ${yy + 30} L ${rad + 50} ${yy + 30} L ${rad + 50} ${yy - 60} Z`, darken(col, 0.5), 0.2) + gloss(`M ${-rad + 18} ${yy - 30} C ${-rad + 14} ${yy - 12} ${-rad + 16} ${yy - 4} ${-rad + 22} ${yy + 2}`, '#FFFFFF', 0.3, 11), { sw: 5.5 }) + ell(0, yy - 30, rad, 24, lighten(col, 0.16), { stroke: INK, sw: 5 }) + ell(0, yy - 30, rad * 0.42, 10, darken(col, 0.25), { opacity: 0.7 });
    }
    out += stroke('M 0 -60 L 0 -440', INK, 26) + stroke('M 0 -60 L 0 -440', lw, 15);
    const topY = -84 - n * 56 + 20;
    out += circ(0, topY - 26, 34, C.terra, { stroke: INK, sw: 5.5 }) + circ(-10, topY - 36, 9, '#FFFFFF', { opacity: 0.4 });
    return out;
  }
  // elephant (puzzle or solid), facing left, chunky wooden toy
  const b = (x: number) => x;
  const seam = (d: string) => stroke(d, INK, 5.2, { dash: '0' }) ;
  void b;
  // legs
  const legs: Array<[number, number, number, string]> = [
    [-132, 0, 58, darken(wood, 0.06)],
    [-58, 0, 58, wood],
    [52, 0, 58, darken(wood, 0.1)],
    [122, 0, 58, wood],
  ];
  legs.forEach(([lx, , lw2, col]) => {
    out += shape(`M ${lx} 0 L ${lx + 2} -100 C ${lx + 4} -112 ${lx + lw2 - 4} -112 ${lx + lw2 - 2} -100 L ${lx + lw2} -8 C ${lx + lw2 + 6} 6 ${lx - 6} 6 ${lx} 0 Z`, col, grain(lx, -108, lw2, 104, darken(col, 0.4), r, 3, 0.25), { sw: 5.5 });
  });
  // body
  out += shape('M -118 -244 C -100 -300 10 -318 92 -292 C 132 -276 152 -226 148 -172 C 146 -120 112 -86 62 -82 L -68 -82 C -112 -86 -134 -132 -130 -184 Z', wood, grain(-130, -300, 280, 220, darken(wood, 0.4), r, 7, 0.28, 4) + shadeFill('M 50 -310 C 140 -260 160 -140 90 -70 L 190 -70 L 190 -310 Z', darken(wood, 0.5), 0.18) + gloss('M -104 -180 C -104 -230 -70 -270 -20 -284', '#FFFFFF', 0.26, 13), { sw: 5.5 });
  for (const sx of [-92, 72]) out += seam(`M ${sx} -292 C ${sx - 8} -240 ${sx - 8} -150 ${sx + 2} -84`);
  // howdah / saddle cloth
  out += shape('M -44 -302 C -20 -330 40 -332 62 -304 L 70 -238 C 40 -220 -20 -220 -52 -236 Z', green, dotsGrid(-46, -300, 110, 66, 22, C.mustard, 4, 0.9) + `<path d="M -48 -246 Q 8 -230 66 -248" fill="none" stroke="${C.mustard}" stroke-width="8"/><path d="M -44 -262 Q 8 -246 64 -262" fill="none" stroke="${C.cream}" stroke-width="4"/>` + shadeFill('M 20 -330 C 70 -310 76 -260 60 -226 L 100 -226 L 100 -330 Z', darken(green, 0.5), 0.25), { sw: 5.5 });
  // tail
  out += stroke('M 146 -210 C 184 -200 190 -150 182 -110', INK, 20) + stroke('M 146 -210 C 184 -200 190 -150 182 -110', wood, 11);
  out += `<path d="M 176 -118 C 168 -90 174 -66 186 -58 C 196 -70 200 -94 190 -116 Z" fill="${darken(wood, 0.25)}" stroke="${INK}" stroke-width="5"/>`;
  // head (separate puzzle piece)
  out += shape('M -108 -236 C -136 -262 -166 -286 -188 -276 C -214 -264 -216 -214 -196 -170 C -188 -150 -170 -146 -156 -158 C -150 -176 -156 -198 -166 -212 C -150 -220 -132 -226 -112 -232 Z', lw, '', { sw: 5.5 });
  // ear
  out += shape('M -104 -292 C -70 -318 -22 -310 -12 -272 C -6 -238 -30 -200 -74 -192 C -104 -188 -128 -206 -126 -236 C -124 -260 -118 -280 -104 -292 Z', darken(wood, 0.12), `<path d="M -106 -280 C -80 -296 -46 -292 -34 -268 C -28 -242 -46 -214 -78 -208" fill="none" stroke="${lighten(wood, 0.35)}" stroke-width="5" opacity="0.7"/>` + grain(-120, -310, 110, 116, darken(wood, 0.4), r, 3, 0.25), { sw: 5.5 });
  // head + trunk piece in front
  out += shape('M -120 -300 C -96 -338 -30 -344 2 -316 C 26 -294 30 -252 14 -222 C -4 -200 -40 -196 -66 -206 C -74 -224 -84 -248 -98 -272 Z', wood, grain(-110, -340, 130, 140, darken(wood, 0.4), r, 4, 0.25, 3.6) + gloss('M -92 -296 C -76 -316 -50 -324 -28 -322', '#FFFFFF', 0.25, 9), { sw: 5.5 });
  // eye
  out += circ(-74, -276, 11, INK) + circ(-77, -279, 3.6, '#FFFFFF');
  // forehead decoration
  out += flower(-46, -304, 16, 6, C.terra, C.mustard, { rotate: 10 });
  // tusk
  out += `<path d="M -164 -196 C -190 -186 -214 -164 -224 -134 C -200 -146 -176 -158 -158 -180 Z" fill="${cream}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
  // trunk tip curl
  out += `<path d="M -188 -262 C -206 -246 -204 -222 -186 -214 C -174 -210 -164 -218 -168 -230" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
  // back leg front seam accent: little wheels? no
  return out;
}

export function bookends(c: Ctx): string {
  const r = c.rng;
  const wood = c.a;
  const gcol = darken(wood, 0.42);
  let out = '';
  // books between
  const books = [
    { x: -92, w: 54, h: 400, col: C.forest, lean: 0 },
    { x: -30, w: 48, h: 356, col: '#EADCC4', lean: 0 },
    { x: 26, w: 50, h: 420, col: C.terra, lean: 0 },
  ];
  books.forEach((bk, i) => {
    const y0 = -bk.h;
    const d = `M ${bk.x} 0 L ${bk.x} ${y0 + 8} Q ${bk.x} ${y0} ${bk.x + 8} ${y0} L ${bk.x + bk.w - 8} ${y0} Q ${bk.x + bk.w} ${y0} ${bk.x + bk.w} ${y0 + 8} L ${bk.x + bk.w} 0 Z`;
    let deco = `<path d="${d}" fill="${bk.col}"/>`;
    deco += rect(bk.x + 8, y0 + 26, bk.w - 16, 12, i === 1 ? C.terra : C.brass, { opacity: 0.9 });
    deco += rect(bk.x + 8, -72, bk.w - 16, 10, i === 1 ? C.terra : C.brass, { opacity: 0.9 });
    deco += `<rect x="${bk.x + 12}" y="${y0 + 58}" width="${bk.w - 24}" height="60" rx="4" fill="${i === 1 ? C.forest : '#F4EAD8'}" opacity="0.92"/>`;
    deco += flower(bk.x + bk.w / 2, y0 + 88, 13, 6, i === 1 ? C.ochre : C.terra, i === 1 ? C.terra : C.forest);
    deco += `<rect x="${bk.x + bk.w - 7}" y="${y0 + 12}" width="5" height="${bk.h - 16}" fill="#F6EFDF" opacity="0.8"/>`;
    deco += shadeFill(`M ${bk.x + bk.w * 0.5} ${y0} C ${bk.x + bk.w} ${y0 + 100} ${bk.x + bk.w} -100 ${bk.x + bk.w * 0.6} 0 L ${bk.x + bk.w + 10} 0 L ${bk.x + bk.w + 10} ${y0} Z`, '#000000', 0.1);
    out += shape(d, 'none', deco, { sw: 5 });
  });
  // bookends: stepped geometric blocks with carved chevron
  const block = (dir: number) => {
    const x0 = dir < 0 ? -190 : 118;
    const x1 = x0 + 72;
    const d = `M ${x0} 0 L ${x0} -160 L ${x0 + (dir < 0 ? 36 : 0)} -160 L ${x0 + (dir < 0 ? 36 : 0)} -250 L ${x0 + (dir < 0 ? 72 : 44)} -250 L ${x0 + (dir < 0 ? 72 : 44)} -330 L ${x0 + 72} -330 L ${x0 + 72} 0 Z`;
    const realD = dir < 0 ? d : `M ${x0} 0 L ${x0} -330 L ${x0 + 28} -330 L ${x0 + 28} -250 L ${x0 + 50} -250 L ${x0 + 50} -160 L ${x0 + 72} -160 L ${x0 + 72} 0 Z`;
    let deco = `<path d="${realD}" fill="${wood}"/>`;
    deco += grain(x0, -336, 76, 336, gcol, r, 6, 0.3);
    deco += shadeFill(`M ${x0 + 40} -340 C ${x0 + 86} -220 ${x0 + 86} -100 ${x0 + 50} 10 L ${x0 + 100} 10 L ${x0 + 100} -340 Z`, darken(wood, 0.5), 0.2);
    // carved chevrons on the tall face
    const tx = dir < 0 ? x0 + 36 : x0 + 28;
    for (let k = 0; k < 4; k++) {
      const yy = -310 + k * 28;
      deco += `<path d="M ${tx + 2} ${yy + 10} l 16 -12 l 16 12" fill="none" stroke="${lighten(wood, 0.25)}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity="0.8"/>`;
    }
    deco += gloss(`M ${x0 + 10} -22 L ${x0 + 10} -150`, '#FFFFFF', 0.26, 9);
    // felt base
    return shape(realD, 'none', deco, { sw: 5.5 }) + rect(x0 - 4, -8, 80, 14, C.sageDark, { rx: 5, stroke: INK, sw: 4 });
  };
  out += block(-1) + block(1);
  return out;
}

export function rollingSet(c: Ctx): string {
  const r = c.rng;
  const wood = c.a;
  const gcol = darken(wood, 0.42);
  let out = '';
  // round board standing behind
  const cy = -230;
  out += `<circle cx="-24" cy="${cy}" r="196" fill="${wood}" stroke="${INK}" stroke-width="5.5"/>`;
  let deco = '';
  for (let i = 1; i <= 4; i++) {
    deco += `<circle cx="-24" cy="${cy}" r="${196 - i * 2}" fill="none" stroke="${gcol}" stroke-width="6" opacity="0.3"/>`;
  }
  // grain arcs
  for (let i = 0; i < 5; i++) {
    deco += `<path d="M ${-180 + i * 10} ${cy - 120 + i * 50} Q -24 ${cy - 150 + i * 60} ${130 - i * 8} ${cy - 110 + i * 46}" fill="none" stroke="${gcol}" stroke-width="3.4" opacity="0.28"/>`;
  }
  deco += shadeFill(`M 40 ${cy - 200} C 200 ${cy - 120} 200 ${cy + 100} 80 ${cy + 190} L 230 ${cy + 190} L 230 ${cy - 200} Z`, darken(wood, 0.5), 0.2);
  deco += gloss(`M -160 ${cy - 40} C -170 ${cy - 100} -140 ${cy - 150} -90 ${cy - 178}`, '#FFFFFF', 0.24, 14);
  out += `<g clip-path="url(#chaklaClip)"><clipPath id="chaklaClip"><circle cx="-24" cy="${cy}" r="193"/></clipPath>${deco}</g>`;
  out += `<circle cx="-24" cy="${cy}" r="196" fill="none" stroke="${INK}" stroke-width="5.5"/>`;
  // belan leaning across front
  const pin = `<g transform="translate(30 0) rotate(-18)">` +
    shape('M -58 -560 C -62 -572 -38 -576 -32 -560 L -24 -200 L -26 -12 C -30 4 30 4 26 -12 L 24 -200 L 32 -560 C 38 -576 62 -572 58 -560 L 66 -180 L 50 -8 C 46 6 -46 6 -50 -8 L -66 -180 Z', wood, stripesV(-64, -560, 130, 560, 26, gcol, 5, 0.25) + shadeFill('M 20 -570 C 70 -400 70 -140 30 10 L 100 10 L 100 -570 Z', darken(wood, 0.5), 0.2) + gloss('M -40 -520 C -46 -380 -46 -200 -36 -50', '#FFFFFF', 0.28, 12), { sw: 5.5 }) +
    shape('M -36 -560 L -30 -610 C -28 -622 28 -622 30 -610 L 36 -560 Z', wood, '', { sw: 5.5 }) +
    shape('M -30 0 L -26 22 C -14 32 14 32 26 22 L 30 0 Z', wood, '', { sw: 5.5 }) +
    `</g>`;
  out += pin;
  // flour dust puddle
  out += `<ellipse cx="-150" cy="14" rx="80" ry="12" fill="#FBF6EC" opacity="0.85"/>`;
  out += dotsScatter(-220, 4, 140, 18, 16, '#FFFFFF', 1.5, 3.4, r, 0.9);
  return out;
}

export function coasters(c: Ctx, o: { shape?: 'round' | 'square' } = {}): string {
  const r = c.rng;
  const wood = c.a;
  const gcol = darken(wood, 0.42);
  let out = '';
  const n = 6;
  if (o.shape === 'square') {
    for (let i = n - 1; i >= 0; i--) {
      const s = 128;
      const x = -s + (i - 2.5) * 5;
      const y = -s * 2 - 10 + i * 13;
      const d = `M ${x + 14} ${y} L ${x + s * 2 - 14} ${y} Q ${x + s * 2} ${y} ${x + s * 2} ${y + 14} L ${x + s * 2} ${y + s * 2 - 12} Q ${x + s * 2} ${y + s * 2} ${x + s * 2 - 14} ${y + s * 2} L ${x + 14} ${y + s * 2} Q ${x} ${y + s * 2} ${x} ${y + s * 2 - 12} L ${x} ${y + 14} Q ${x} ${y} ${x + 14} ${y} Z`;
      let deco = `<path d="${d}" fill="${i === 0 ? lighten(wood, 0.1) : wood}"/>`;
      if (i === 0) {
        deco += grain(x + 8, y + 8, s * 2 - 16, s * 2 - 16, gcol, r, 5, 0.32, 3.6);
        deco += `<rect x="${x + 18}" y="${y + 18}" width="${s * 2 - 36}" height="${s * 2 - 36}" fill="none" stroke="${gcol}" stroke-width="4" opacity="0.5"/>`;
        deco += flower(x + s, y + s, 44, 8, lighten(wood, 0.16), gcol, { rotate: 22 });
      }
      out += shape(d, 'none', deco, { sw: 5.5 });
    }
    return out;
  }
  for (let i = n - 1; i >= 0; i--) {
    const cy = -128 - i * 12 - (i === 0 ? 12 : 0);
    const cx = (i - 2.5) * 4;
    const R = 152 - i * 1.5;
    let deco = `<ellipse cx="${cx}" cy="${cy}" rx="${R}" ry="${R * 0.42}" fill="${i === 0 ? lighten(wood, 0.12) : wood}"/>`;
    if (i === 0) {
      deco += `<ellipse cx="${cx}" cy="${cy}" rx="${R - 12}" ry="${R * 0.42 - 7}" fill="none" stroke="${gcol}" stroke-width="5" opacity="0.55"/>`;
      // petal carved rim: notches around
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * Math.PI * 2;
        deco += `<ellipse cx="${f(cx + Math.cos(a) * (R - 24))}" cy="${f(cy + Math.sin(a) * (R * 0.42 - 14))}" rx="14" ry="6" fill="none" stroke="${gcol}" stroke-width="3.6" opacity="0.6" transform="rotate(${f((a * 180) / Math.PI)} ${f(cx + Math.cos(a) * (R - 24))} ${f(cy + Math.sin(a) * (R * 0.42 - 14))})"/>`;
      }
      deco += flower(cx, cy, 56, 10, lighten(wood, 0.18), gcol, { rotate: 12 });
      deco += flower(cx, cy, 30, 6, wood, lighten(wood, 0.35), { rotate: 30 });
    } else {
      deco += `<path d="M ${cx - R + 4} ${cy + 2} A ${R} ${R * 0.4} 0 0 0 ${cx + R - 4} ${cy + 2}" fill="none" stroke="${gcol}" stroke-width="4" opacity="0.35"/>`;
    }
    // side thickness
    const side = `<path d="M ${cx - R} ${cy} L ${cx - R} ${cy + 22} A ${R} ${R * 0.42} 0 0 0 ${cx + R} ${cy + 22} L ${cx + R} ${cy} A ${R} ${R * 0.42} 0 0 1 ${cx - R} ${cy} Z" fill="${darken(wood, 0.16)}"/>`;
    out += side + `<g clip-path="url(#cs${i})"><clipPath id="cs${i}"><ellipse cx="${cx}" cy="${cy}" rx="${R}" ry="${R * 0.42}"/></clipPath>${deco}</g>` + `<ellipse cx="${cx}" cy="${cy}" rx="${R}" ry="${R * 0.42}" fill="none" stroke="${INK}" stroke-width="5.5"/>`;
  }
  // jute tie + bow
  out += stroke('M -156 -140 Q 0 -96 150 -142', INK, 16) + stroke('M -156 -140 Q 0 -96 150 -142', C.jute, 9);
  out += stroke('M 0 -118 C 24 -158 66 -150 52 -122 C 42 -104 14 -108 0 -118 C -20 -150 -62 -140 -46 -114 C -34 -98 -10 -106 0 -118', INK, 14) + stroke('M 0 -118 C 24 -158 66 -150 52 -122 C 42 -104 14 -108 0 -118 C -20 -150 -62 -140 -46 -114 C -34 -98 -10 -106 0 -118', C.jute, 7.5);
  out += stroke('M 0 -118 Q -20 -84 -52 -66 M 0 -118 Q 16 -80 44 -58', INK, 12) + stroke('M 0 -118 Q -20 -84 -52 -66 M 0 -118 Q 16 -80 44 -58', C.jute, 6.5);
  return out;
}

export function blockStamps(c: Ctx): string {
  const r = c.rng;
  const wood = c.a;
  const gcol = darken(wood, 0.42);
  let out = '';
  const motifs = ['flower', 'leaf', 'paisley', 'geo'] as const;
  const stampFace = (motif: (typeof motifs)[number], col: string) => {
    if (motif === 'flower') return flower(0, 0, 46, 8, col, 'none', { rotate: 10 }) + flower(0, 0, 46, 8, 'none' as string, col, { rotate: 10, stroke: col, sw: 4 });
    if (motif === 'leaf') return `<path d="${leafPath(-40, 20, 86, 22, -0.7)}" fill="${col}"/><path d="${leafPath(36, 26, 80, 20, -2.3)}" fill="${col}"/><path d="M -30 42 Q 0 0 40 -30" fill="none" stroke="${col}" stroke-width="5"/>` + dotsGrid(-26, -22, 52, 44, 15, col, 2.4, 0.9);
    if (motif === 'paisley') return `<path d="M -6 44 C -46 20 -44 -30 -8 -46 C 30 -56 56 -22 38 12 C 28 30 8 34 -2 22 C -10 10 2 -12 18 -10" fill="none" stroke="${col}" stroke-width="8" stroke-linecap="round"/>` + dotsScatter(8, -28, 26, 30, 8, col, 2, 4, r, 0.9);
    return `<path d="M 0 -46 L 46 0 L 0 46 L -46 0 Z" fill="none" stroke="${col}" stroke-width="7"/><path d="M 0 -24 L 24 0 L 0 24 L -24 0 Z" fill="${col}"/>` + dotsGrid(-34, -34, 68, 68, 22, col, 2.4, 0.8, true);
  };
  // block: square face with carved motif + rounded handle knob
  const block = (x: number, y: number, s: number, rot: number, motif: (typeof motifs)[number], col: string) => {
    const hw = 96 * s;
    const hh = 120 * s;
    const face = `M ${-hw} ${-hh} L ${hw} ${-hh} Q ${hw + 10} ${-hh} ${hw + 10} ${-hh + 10} L ${hw + 10} ${hh - 10} Q ${hw + 10} ${hh} ${hw} ${hh} L ${-hw} ${hh} Q ${-hw - 10} ${hh} ${-hw - 10} ${hh - 10} L ${-hw - 10} ${-hh + 10} Q ${-hw - 10} ${-hh} ${-hw} ${-hh} Z`;
    let g = `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">`;
    // handle block behind/above
    g += shape('M -40 -190 L 40 -190 L 54 -120 L -54 -120 Z', wood, grain(-50, -190, 100, 70, gcol, r, 3, 0.3), { sw: 6 });
    g += shape('M -46 -232 C -46 -262 46 -262 46 -232 L 42 -190 L -42 -190 Z', lighten(wood, 0.12), gloss('M -26 -222 C -14 -244 14 -244 26 -226', '#FFFFFF', 0.32, 8), { sw: 6 });
    // block face frame
    g += shape(face, wood, grain(-hw, -hh, hw * 2, hh * 2, gcol, r, 5, 0.3, 4) + `<rect x="${-hw + 16}" y="${-hh + 16}" width="${hw * 2 - 32}" height="${hh * 2 - 32}" fill="none" stroke="${gcol}" stroke-width="4" opacity="0.6"/>`, { sw: 6 });
    // carved motif (in "relief")
    g += `<g transform="translate(0 0) scale(${0.86})">${stampFace(motif, darken(wood, 0.5))}</g>`;
    g += `<rect x="${-hw + 10}" y="${-hh + 10}" width="${hw * 2 - 20}" height="${hh * 2 - 20}" fill="none" stroke="${INK}" stroke-width="3.5" opacity="0.6"/>`;
    g += gloss(`M ${-hw + 28} ${-hh + 30} L ${-hw + 28} ${-hh + 80}`, '#FFFFFF', 0.28, 8);
    return g + '</g>';
  };
  // back row: tall blocks standing
  out += block(-144, -116, 0.92, -4, 'flower', C.indigo);
  out += block(24, -124, 0.98, 3, 'paisley', C.madder);
  out += block(174, -112, 0.86, 6, 'geo', C.forest);
  // front: two blocks lying flat, showing faces
  out += `<g transform="translate(-40 40)">` + block(-118, -24, 0.74, -82, 'leaf', C.forest) + `</g>`;
  out += `<g transform="translate(86 48)">` + block(0, -20, 0.68, 84, 'flower', C.mustard) + `</g>`;
  // ink tray
  out += shape('M -96 22 L 76 22 L 92 44 L -112 44 Z', '#6B4A38', `<rect x="-88" y="26" width="156" height="12" rx="4" fill="${C.madderDark}" opacity="0.85"/>`, { sw: 5.5 });
  void stampFace;
  return out;
}

/** Arch-shaped jharokha window frame. */
export function jharokhaFrame(c: Ctx): string {
  const r = c.rng;
  const wood = c.a;
  const gcol = darken(wood, 0.42);
  let out = '';
  // silhouette picture inside (hills, sun, fort)
  out += `<rect x="-150" y="-520" width="300" height="440" fill="#F4E8D4" stroke="${INK}" stroke-width="5"/>`;
  out += `<circle cx="40" cy="-440" r="52" fill="${C.ochre}" opacity="0.9"/>`;
  out += `<path d="M -150 -250 L -70 -360 L -10 -290 L 50 -380 L 150 -250 L 150 -80 L -150 -80 Z" fill="${C.sageDark}" opacity="0.85"/>`;
  out += `<path d="M -150 -160 C -80 -220 20 -190 150 -230 L 150 -80 L -150 -80 Z" fill="${C.forestMid}" opacity="0.9"/>`;
  out += `<path d="M -60 -300 L -60 -190 L -10 -190 L -10 -300 L -35 -336 Z" fill="${C.sandDark}" opacity="0.9"/>`;
  // arch frame: outer silhouette (scalloped bangla dome)
  const outer = 'M -212 0 L -212 -470 C -212 -540 -212 -560 -170 -560 C -170 -610 -120 -630 -84 -632 C -60 -688 60 -688 84 -632 C 120 -630 170 -610 170 -560 C 212 -560 212 -540 212 -470 L 212 0 Z';
  // build frame as ring: outer shape drawn, inner arch cut-out (use evenodd path)
  const inner = 'M -150 0 L -150 -466 C -150 -500 -150 -508 -118 -508 C -118 -550 -78 -566 -46 -570 C -26 -612 26 -612 46 -570 C 78 -566 118 -550 118 -508 C 150 -508 150 -500 150 -466 L 150 0 Z';
  const ring = `${outer} ${inner}`;
  // draw: outer wood mass, then inner opening uses fill-rule evenodd
  out += `<path d="${outer}" fill="${wood}" stroke="none"/>`;
  out += `<path d="${inner}" fill="#F4E8D4" stroke="none"/>`;
  // Re-render picture clipped into inner outline, then the cutout ring using evenodd
  let deco = '';
  // carved surface details on the frame ring
  deco += `<path d="${outer}" fill="none" stroke="${gcol}" stroke-width="6" opacity="0.35"/>`;
  // carved rosettes along top arch
  const archPts: Array<[number, number, number]> = [[-150, -590, 26], [-108, -616, 24], [-62, -650, 24], [0, -664, 28], [62, -650, 24], [108, -616, 24], [150, -590, 26]];
  archPts.forEach(([px, py, rad], i) => {
    deco += flower(px, py + 4, rad, 8, lighten(wood, 0.16), gcol, { rotate: i * 15 });
    deco += circ(px, py + 4, rad * 0.3, darken(wood, 0.3));
  });
  // pillars: carved bands
  for (const dir of [-1, 1]) {
    const x0 = dir * 181;
    for (let k = 0; k < 7; k++) {
      const yy = -420 + k * 54;
      deco += `<rect x="${x0 - 22}" y="${yy}" width="44" height="34" rx="8" fill="${lighten(wood, 0.12)}" stroke="${gcol}" stroke-width="4"/>`;
      deco += `<path d="M ${x0 - 12} ${yy + 17} l 12 -10 l 12 10 l -12 10 Z" fill="${gcol}" opacity="0.7"/>`;
    }
    deco += `<rect x="${x0 - 26}" y="-472" width="52" height="34" rx="6" fill="${darken(wood, 0.08)}" stroke="${gcol}" stroke-width="4"/>`;
    deco += `<rect x="${x0 - 26}" y="-64" width="52" height="34" rx="6" fill="${darken(wood, 0.08)}" stroke="${gcol}" stroke-width="4"/>`;
  }
  // scalloped fringe under the dome
  for (let i = 0; i < 9; i++) {
    const fx = -150 + i * 37.5;
    deco += `<path d="M ${f(fx)} -520 Q ${f(fx + 18)} -490 ${f(fx + 37)} -520 Z" fill="${lighten(wood, 0.14)}" stroke="${gcol}" stroke-width="3.6"/>`;
  }
  // sill
  deco += `<rect x="-232" y="-18" width="464" height="30" rx="8" fill="${lighten(wood, 0.1)}" stroke="${INK}" stroke-width="5"/>`;
  deco += grain(-220, -14, 440, 24, gcol, r, 2, 0.3);
  // side brackets
  deco += `<path d="M -212 -70 L -246 -70 L -212 -110 Z" fill="${darken(wood, 0.1)}" stroke="${INK}" stroke-width="5"/><path d="M 212 -70 L 246 -70 L 212 -110 Z" fill="${darken(wood, 0.1)}" stroke="${INK}" stroke-width="5"/>`;
  // combine: wood shape with hole + decorations clipped manually by drawing wood ring path (evenodd) and decorations on top only where they sit on wood (approx)
  out = '';
  out += `<path d="${outer}" fill="${wood}"/>`;
  // picture clipped to inner arch
  out += `<clipPath id="jharPic"><path d="${inner}"/></clipPath><g clip-path="url(#jharPic)">`;
  out += `<rect x="-160" y="-640" width="320" height="660" fill="#F6ECD9"/>`;
  out += `<circle cx="44" cy="-430" r="54" fill="${C.ochre}" opacity="0.92"/><circle cx="44" cy="-430" r="70" fill="none" stroke="${C.ochre}" stroke-width="5" opacity="0.5" stroke-dasharray="2 12"/>`;
  out += `<path d="M -160 -250 L -80 -360 L -16 -300 L 50 -386 L 160 -240 L 160 -60 L -160 -60 Z" fill="${C.sageDark}" opacity="0.9"/>`;
  out += `<path d="M -160 -150 C -90 -220 20 -190 160 -230 L 160 -60 L -160 -60 Z" fill="${C.forestMid}"/>`;
  out += `<path d="M -70 -290 L -70 -170 L -8 -170 L -8 -300 L -40 -340 Z" fill="${C.sandDark}" stroke="${C.espresso}" stroke-width="4"/><rect x="-34" y="-224" width="18" height="30" rx="8" fill="${C.espresso}"/>`;
  out += `<path d="M -140 -330 q 10 -16 0 -32 M -110 -320 q 10 -16 0 -32" fill="none" stroke="${C.espresso}" stroke-width="4" stroke-linecap="round"/>`;
  out += `</g>`;
  out += `<path d="${outer} ${inner}" fill-rule="evenodd" fill="${wood}" stroke="${INK}" stroke-width="5.5"/>`;
  out += deco;
  out += `<path d="${inner}" fill="none" stroke="${INK}" stroke-width="5.5"/>`;
  return out;
}

/** Rectangular carved photo frame (wood or leather) with a muted landscape print inside. */
export function photoFrame(c: Ctx, o: { base?: string; tooled?: boolean; vine?: boolean; inner?: 'hills' | 'botanical' | 'arch' } = {}): string {
  const r = c.rng;
  const base = o.base ?? c.a;
  const gcol = darken(base, 0.42);
  const W2 = 186;
  const H2 = 230;
  const cy = -H2 - 8;
  const inner = o.inner ?? 'hills';
  let out = '';
  // back support leg hint
  out += stroke(`M 60 -40 L 150 0`, INK, 20) + stroke(`M 60 -40 L 150 0`, darken(base, 0.2), 11);
  // frame with picture window
  const outer = `M ${-W2} ${cy - H2 + 12} Q ${-W2} ${cy - H2} ${-W2 + 12} ${cy - H2} L ${W2 - 12} ${cy - H2} Q ${W2} ${cy - H2} ${W2} ${cy - H2 + 12} L ${W2} ${cy + H2 - 12} Q ${W2} ${cy + H2} ${W2 - 12} ${cy + H2} L ${-W2 + 12} ${cy + H2} Q ${-W2} ${cy + H2} ${-W2} ${cy + H2 - 12} Z`;
  const inset = 46;
  const picW = W2 - inset;
  const picH = H2 - inset;
  out += `<g transform="rotate(-2)">`;
  // picture
  out += `<rect x="${-picW}" y="${cy - picH}" width="${picW * 2}" height="${picH * 2}" fill="#F4EBD9"/>`;
  out += `<clipPath id="pfClip"><rect x="${-picW}" y="${cy - picH}" width="${picW * 2}" height="${picH * 2}"/></clipPath><g clip-path="url(#pfClip)">`;
  if (inner === 'hills') {
    out += `<circle cx="44" cy="${cy - 74}" r="44" fill="${C.ochre}" opacity="0.9"/>`;
    out += `<path d="M ${-picW} ${cy + 40} L -70 ${cy - 80} L -10 ${cy - 20} L 50 ${cy - 96} L ${picW} ${cy + 10} L ${picW} ${cy + picH} L ${-picW} ${cy + picH} Z" fill="${C.sageDark}"/>`;
    out += `<path d="M ${-picW} ${cy + 80} C -60 ${cy + 10} 30 ${cy + 50} ${picW} ${cy + 20} L ${picW} ${cy + picH} L ${-picW} ${cy + picH} Z" fill="${C.forestMid}"/>`;
    out += `<path d="M ${-picW} ${cy + 130} C -60 ${cy + 90} 60 ${cy + 150} ${picW} ${cy + 110} L ${picW} ${cy + picH} L ${-picW} ${cy + picH} Z" fill="${C.forest}"/>`;
    // little birds
    out += `<path d="M -80 ${cy - 100} q 10 -12 20 0 q 10 -12 20 0 M -30 ${cy - 130} q 8 -10 16 0 q 8 -10 16 0" fill="none" stroke="${C.espresso}" stroke-width="4" stroke-linecap="round"/>`;
  } else if (inner === 'botanical') {
    out += `<rect x="${-picW}" y="${cy - picH}" width="${picW * 2}" height="${picH * 2}" fill="#F1E7D4"/>`;
    out += `<g transform="translate(0 ${cy + 60})">${sprig(0, 0, 250, -1.57, C.sageDark, r, 1.3)}${sprig(-40, 10, 200, -1.2, C.olive, r, 1.1)}${flower(0, -120, 40, 8, C.rose, C.madder, { rotate: 10 })}</g>`;
  } else {
    out += `<path d="M -80 ${cy + picH} L -80 ${cy - 20} A 80 80 0 0 1 80 ${cy - 20} L 80 ${cy + picH} Z" fill="${C.terraLight}" opacity="0.75"/>`;
    out += `<circle cx="0" cy="${cy - 70}" r="42" fill="#F6EBD6"/>`;
    out += `<path d="M -picW ${cy + 80} C -60 ${cy + 40} 60 ${cy + 100} ${picW} ${cy + 60} L ${picW} ${cy + picH} L ${-picW} ${cy + picH} Z" fill="${C.sage}" opacity="0.85"/>`;
    out += `<g transform="translate(-30 ${cy + 110})">${sprig(0, 0, 130, -1.4, C.forestMid, r, 1.2)}</g>`;
  }
  // paper mat
  out += `<rect x="${-picW}" y="${cy - picH}" width="${picW * 2}" height="${picH * 2}" fill="none" stroke="#E6D8BF" stroke-width="18" opacity="0.9"/>`;
  out += `<rect x="${-picW + 12}" y="${cy - picH + 12}" width="${picW * 2 - 24}" height="${picH * 2 - 24}" fill="none" stroke="${INK}" stroke-width="4"/>`;
  out += `</g>`;
  // frame ring (evenodd)
  out += `<path d="${outer} M ${-picW - 6} ${cy - picH - 6} L ${picW + 6} ${cy - picH - 6} L ${picW + 6} ${cy + picH + 6} L ${-picW - 6} ${cy + picH + 6} Z" fill-rule="evenodd" fill="${base}" stroke="${INK}" stroke-width="5.5"/>`;
  // decorations on the frame band
  let deco = '';
  if (o.tooled) {
    // leather tooling: stitched border + punched floral vine
    deco += `<rect x="${-W2 + 16}" y="${cy - H2 + 16}" width="${W2 * 2 - 32}" height="${H2 * 2 - 32}" rx="8" fill="none" stroke="${lighten(base, 0.4)}" stroke-width="4" stroke-dasharray="8 8"/>`;
    deco += `<rect x="${-picW - 22}" y="${cy - picH - 22}" width="${picW * 2 + 44}" height="${picH * 2 + 44}" fill="none" stroke="${darken(base, 0.35)}" stroke-width="5"/>`;
    for (let i = 0; i < 6; i++) {
      deco += flower(-130 + i * 52, cy - H2 + 30, 12, 6, lighten(base, 0.3), darken(base, 0.3), { rotate: i * 20 });
      deco += flower(-130 + i * 52, cy + H2 - 30, 12, 6, lighten(base, 0.3), darken(base, 0.3), { rotate: i * 20 });
    }
    for (let i = 0; i < 8; i++) {
      deco += `<path d="${leafPath(-W2 + 30, cy - 170 + i * 46, 30, 9, i % 2 ? 0.5 : -0.5)}" fill="${lighten(base, 0.26)}" opacity="0.9"/><path d="${leafPath(W2 - 30, cy - 170 + i * 46, 30, 9, Math.PI + (i % 2 ? 0.5 : -0.5))}" fill="${lighten(base, 0.26)}" opacity="0.9"/>`;
    }
  } else if (o.vine !== false) {
    // carved vine border
    const border = darken(base, 0.34);
    const light = lighten(base, 0.24);
    for (let i = 0; i < 7; i++) {
      const yy = cy - 170 + i * 56;
      deco += `<path d="M ${-W2 + 24} ${yy} q 12 -18 24 -4 q -10 16 -24 4 Z" fill="${light}" stroke="${border}" stroke-width="3"/>`;
      deco += `<path d="M ${W2 - 24} ${yy} q -12 -18 -24 -4 q 10 16 24 4 Z" fill="${light}" stroke="${border}" stroke-width="3"/>`;
      if (i % 2 === 0) {
        deco += flower(-W2 + 22, yy + 26, 13, 6, light, border, { rotate: i * 20 });
        deco += flower(W2 - 22, yy + 26, 13, 6, light, border, { rotate: i * 20 });
      }
    }
    for (let i = 0; i < 5; i++) {
      const xx = -140 + i * 70;
      deco += `<path d="M ${xx - 20} ${cy - H2 + 24} q 20 16 40 0" fill="none" stroke="${border}" stroke-width="4" stroke-linecap="round"/>`;
      deco += flower(xx, cy - H2 + 23, 11, 8, light, border, { rotate: i * 11 });
      deco += `<path d="M ${xx - 20} ${cy + H2 - 24} q 20 -16 40 0" fill="none" stroke="${border}" stroke-width="4" stroke-linecap="round"/>`;
      deco += flower(xx, cy + H2 - 23, 11, 8, light, border, { rotate: i * 11 });
    }
  }
  out += deco;
  out += `<path d="${outer}" fill="none" stroke="${INK}" stroke-width="5.5"/>`;
  // glass sheen
  out += `<path d="M ${-picW + 20} ${cy - picH + 60} L ${-picW + 90} ${cy - picH + 20} L ${-picW + 130} ${cy - picH + 20} L ${-picW + 30} ${cy - picH + 84} Z" fill="#FFFFFF" opacity="0.26"/>`;
  out += `</g>`;
  void gcol;
  return out;
}

export function bedsideTray(c: Ctx): string {
  const r = c.rng;
  const wood = c.a;
  const gcol = darken(wood, 0.42);
  let out = '';
  // tray in slight perspective: top face trapezoid rounded, front lip visible
  const topY = -64;
  const botY = 8;
  const rim = 30;
  // shadow under
  // front body
  out += shape(`M -286 ${botY - 28} C -120 ${botY - 12} 120 ${botY - 12} 286 ${botY - 28} L 282 ${botY} C 120 ${botY + 16} -120 ${botY + 16} -282 ${botY} Z`, darken(wood, 0.12), grain(-280, botY - 30, 560, 40, gcol, r, 3, 0.32, 4) + gloss('M -250 -12 C -120 -2 120 -2 250 -12', '#FFFFFF', 0.25, 9), { sw: 5.5 });
  // top face with recess
  const top = `M -286 ${topY - 6} C -120 ${topY - 26} 120 ${topY - 26} 286 ${topY - 6} L 286 ${botY - 30} C 120 ${botY - 12} -120 ${botY - 12} -286 ${botY - 30} Z`;
  let deco = `<path d="${top}" fill="${wood}"/>`;
  deco += grain(-280, topY - 20, 560, 60, gcol, r, 4, 0.3, 3.6);
  // inner recess
  const rec = `M -244 ${topY - 2} C -100 ${topY - 18} 100 ${topY - 18} 244 ${topY - 2} L 244 ${botY - 38} C 100 ${botY - 22} -100 ${botY - 22} -244 ${botY - 38} Z`;
  deco += `<path d="${rec}" fill="${darken(wood, 0.16)}" stroke="${gcol}" stroke-width="4.5"/>`;
  // cutout handles at both ends
  for (const dir of [-1, 1]) {
    const cx = dir * 262;
    deco += `<ellipse cx="${cx}" cy="${topY + 6}" rx="15" ry="22" fill="#3A281B" stroke="${INK}" stroke-width="4.5" transform="rotate(${dir * 8} ${cx} ${topY + 6})"/>`;
  }
  // rim sheen
  deco += `<path d="M -270 ${topY - 2} C -120 ${topY - 20} -40 ${topY - 22} 40 ${topY - 22}" fill="none" stroke="#FFFFFF" stroke-width="6" opacity="0.3" stroke-linecap="round"/>`;
  out += shape(top, 'none', deco, { sw: 5.5 });
  // contents: book, cup, spectacles
  // book lying
  out += `<g transform="translate(-138 -62) rotate(-6)">` +
    shape('M -76 -12 L 76 -12 L 82 2 C 40 12 -40 12 -82 2 Z', '#FAF3E6', '', { sw: 5 }) +
    shape('M -80 -34 L 78 -34 L 78 -10 L -80 -10 Z', C.indigo, `<rect x="-72" y="-28" width="140" height="10" fill="${C.ochre}" opacity="0.9"/><path d="M -60 -4 L 60 -4" stroke="${C.ochre}" stroke-width="4" opacity="0.7"/><rect x="-16" y="-24" width="32" height="8" rx="2" fill="${C.cream}" opacity="0.85"/>`, { sw: 5 }) +
    `</g>`;
  // cup on saucer
  out += `<g transform="translate(96 -70) scale(0.5)">${ell(0, 8, 82, 18, '#F3E9D8', { stroke: INK, sw: 7 })}${stroke('M 46 -152 C 100 -152 100 -80 50 -78', INK, 22) + stroke('M 46 -152 C 100 -152 100 -80 50 -78', '#F3E9D8', 11)}${shape('M -64 -190 C -60 -110 -50 -24 -40 0 C -18 8 18 8 40 0 C 50 -24 60 -110 64 -190 Z', '#F3E9D8', `<path d="M -62 -140 Q 0 -120 62 -140" fill="none" stroke="${C.terra}" stroke-width="12"/>` + gloss('M -44 -170 C -44 -120 -40 -70 -30 -36', '#FFFFFF', 0.4, 12), { sw: 9 })}${ell(0, -190, 64, 15, '#E7D7BE', { stroke: INK, sw: 9 })}${ell(0, -187, 48, 9, '#6B4630')}</g>`.replace(/stroke-width="([\d.]+)"/g, (_m, v) => `stroke-width="${Number(v) / 2}"`);
  // spectacles
  out += `<g transform="translate(150 -52) rotate(8)">${circ(-30, 0, 22, alpha('#FFFFFF', 0.25), { stroke: INK, sw: 5 }) + circ(30, 0, 22, alpha('#FFFFFF', 0.25), { stroke: INK, sw: 5 }) + stroke('M -8 0 Q 0 -8 8 0', INK, 5) + stroke('M -52 0 C -70 -4 -82 0 -92 10', INK, 5) + stroke('M 52 0 C 70 -4 82 0 92 10', INK, 5)}</g>`;
  return out;
}

export function honeyDipper(c: Ctx): string {
  const r = c.rng;
  const wood = c.a;
  const gcol = darken(wood, 0.42);
  let out = '';
  // honeycomb piece behind
  const comb = (cx: number, cy: number) => {
    let g = '';
    const cells: Array<[number, number]> = [[0, 0], [1, 0], [2, 0], [0.5, 1], [1.5, 1], [2.5, 1], [1, 2], [2, 2], [0, 2], [1.5, 2.6], [0.5, 2.6]];
    cells.forEach(([u, v], i) => {
      const px = cx + (u - 1.2) * 40;
      const py = cy + v * 34;
      const col = i % 3 === 0 ? lighten(C.mustard, 0.15) : i % 3 === 1 ? C.honey : C.ochre;
      g += `<path d="M ${f(px)} ${f(py - 24)} L ${f(px + 21)} ${f(py - 12)} L ${f(px + 21)} ${f(py + 12)} L ${f(px)} ${f(py + 24)} L ${f(px - 21)} ${f(py + 12)} L ${f(px - 21)} ${f(py - 12)} Z" fill="${col}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>`;
      g += `<path d="M ${f(px - 10)} ${f(py - 10)} L ${f(px)} ${f(py - 16)} L ${f(px + 10)} ${f(py - 10)}" fill="none" stroke="#FFF3CF" stroke-width="4" opacity="0.7" stroke-linecap="round"/>`;
    });
    return g;
  };
  out += `<g transform="translate(-110 -170) rotate(-16)">${comb(0, 0)}</g>`;
  // honey jar behind right
  out += `<g transform="translate(126 0)">` + shape('M -92 0 C -118 -20 -118 -60 -106 -160 C -104 -186 -82 -196 -80 -216 L -80 -240 L 80 -240 L 80 -216 C 82 -196 104 -186 106 -160 C 118 -60 118 -20 92 0 C 40 12 -40 12 -92 0 Z', '#E9D8BC', `<path d="M -100 -150 C -60 -170 60 -170 100 -150 L 104 -40 C 60 -22 -60 -22 -104 -40 Z" fill="${C.amber}" opacity="0.9"/>` + `<rect x="-64" y="-212" width="128" height="84" rx="8" fill="#F7EEDD" stroke="${darken('#F7EEDD', 0.3)}" stroke-width="3"/><path d="M -26 -170 q 12 -22 26 0 q 12 -22 26 0" fill="none" stroke="${C.ochre}" stroke-width="5" stroke-linecap="round"/>` + gloss('M -92 -120 C -94 -90 -92 -50 -84 -24', '#FFFFFF', 0.32, 12), { sw: 5.5 }) + shape('M -70 -240 L -62 -286 C -30 -298 30 -298 62 -286 L 70 -240 Z', C.kraft, `<path d="M -54 -282 L -56 -246 M 0 -292 L 0 -244 M 54 -282 L 56 -246" stroke="${darken(C.kraft, 0.35)}" stroke-width="4" opacity="0.6"/>`, { sw: 5.5 }) + ell(0, -286, 62, 12, lighten(C.kraft, 0.2), { stroke: INK, sw: 4.5 }) + `</g>`;
  // hero dipper lying diagonally in front
  const dip = `<g transform="translate(-30 6) rotate(-24)">` +
    stroke('M -300 0 L -40 0', INK, 36) + stroke('M -300 0 L -40 0', wood, 24) +
    stroke('M -180 0 L 150 0', INK, 4) +
    shape('M -52 -16 C -62 -30 -46 -44 -28 -38 L 168 -32 C 196 -30 206 -16 206 0 C 206 16 196 30 168 32 L -28 38 C -46 44 -62 30 -52 16 Z', lighten(wood, 0.1), stripesV(-36, -40, 236, 80, 24, gcol, 9, 0.55) + `<path d="M -26 -32 C -6 -38 180 -30 186 0 C 180 30 -6 38 -26 32" fill="none" stroke="${INK}" stroke-width="5"/>` + shadeFill('M -10 14 C 60 22 150 20 200 4 L 200 44 L -10 44 Z', darken(wood, 0.5), 0.2) + gloss('M -10 -24 L 160 -22', '#FFFFFF', 0.3, 9), { sw: 5.5 }) +
    shape('M 190 -24 C 222 -26 240 -12 240 0 C 240 12 222 26 190 24 Z', lighten(wood, 0.16), '', { sw: 5.5 }) +
    // honey drip
    `<path d="M 60 -32 C 74 -54 100 -46 96 -22 C 128 -18 150 -10 172 -22 C 152 4 110 16 70 10 C 46 6 42 -18 60 -32 Z" fill="${C.amber}" opacity="0.92" stroke="${darken(C.amber, 0.3)}" stroke-width="3.5"/>` +
    gloss('M 66 -28 C 76 -40 88 -38 88 -28', '#FFF1C7', 0.7, 6) +
    `</g>`;
  out += dip;
  // honey puddle
  out += `<ellipse cx="124" cy="18" rx="86" ry="14" fill="${C.amber}" opacity="0.85"/><ellipse cx="104" cy="15" rx="30" ry="5" fill="#FFE7A8" opacity="0.6"/>`;
  void r;
  return out;
}

export function archShelf(c: Ctx): string {
  const r = c.rng;
  const wood = c.a;
  const gcol = darken(wood, 0.42);
  let out = '';
  // arched back panel
  const back = 'M -190 -18 L -190 -400 C -190 -480 -140 -548 -60 -570 A 62 62 0 0 1 60 -570 C 140 -548 190 -480 190 -400 L 190 -18 Z';
  let bdec = `<path d="${back}" fill="${wood}"/>`;
  // carved radiating petals in arch
  for (let i = 0; i < 9; i++) {
    const a = Math.PI + (i / 8) * Math.PI;
    const px = Math.cos(a) * 96;
    const py = -410 + Math.sin(a) * 126;
    bdec += `<ellipse cx="${f(px)}" cy="${f(py)}" rx="40" ry="16" fill="${lighten(wood, 0.12)}" stroke="${gcol}" stroke-width="4" transform="rotate(${f((a * 180) / Math.PI + 90)} ${f(px)} ${f(py)})"/>`;
  }
  bdec += flower(0, -404, 56, 10, lighten(wood, 0.16), gcol, { rotate: 8 });
  bdec += dotsGrid(-150, -380, 300, 330, 66, gcol, 4, 0.3, true);
  bdec += grain(-186, -560, 372, 540, gcol, r, 6, 0.22, 3.6);
  out += shape(back, 'none', bdec, { sw: 5.5 });
  // top finial
  out += shape('M -20 -594 C -26 -622 -8 -640 0 -650 C 8 -640 26 -622 20 -594 Z', darken(wood, 0.06), '', { sw: 5.5 }) + circ(0, -654, 13, lighten(wood, 0.1), { stroke: INK, sw: 5 });
  // items on shelf: 2 small jars + crystal cluster + tiny plant
  // shelf plank (drawn behind items bottoms)
  // jar 1
  out += `<g transform="translate(-112 -18)">${shape('M -46 0 C -56 -12 -56 -30 -52 -74 C -50 -88 -40 -92 -40 -100 L -40 -112 L 40 -112 L 40 -100 C 40 -92 50 -88 52 -74 C 56 -30 56 -12 46 0 Z', C.terra, `<rect x="-50" y="-64" width="100" height="86" fill="${lighten(C.terra, 0.25)}" opacity="0.4"/>` + dotsScatter(-44, -98, 88, 90, 18, '#F6EAD6', 2, 4.4, r, 0.75) + `<rect x="-36" y="-80" width="72" height="46" rx="5" fill="#F6EEDF" stroke="${darken('#F6EEDF', 0.3)}" stroke-width="3"/><path d="M -12 -60 q 6 -12 12 0 q 6 -12 12 0" fill="none" stroke="${C.terra}" stroke-width="4" stroke-linecap="round"/>` + gloss('M -38 -20 C -42 -40 -42 -60 -38 -76', '#FFFFFF', 0.3, 8), { sw: 5.5 })}${shape('M -34 -112 L -30 -140 C -10 -146 10 -146 30 -140 L 34 -112 Z', C.kraft, '', { sw: 5 })}</g>`;
  // crystal cluster
  out += `<g transform="translate(-8 -22)">${shape('M -36 0 L -48 -62 L -22 -120 L 4 -70 L 20 -146 L 44 -78 L 60 -30 L 40 0 Z', '#E7E3DC', `<path d="M 0 -10 L -22 -120 L 4 -70 L 20 -146 L 26 -60 L 44 -78 L 34 -10 Z" fill="#CFD6D8" opacity="0.8"/>` + `<path d="M -22 -120 L -12 -40 M 20 -146 L 22 -50 M -48 -62 L -30 -30" stroke="#FFFFFF" stroke-width="5" opacity="0.75" stroke-linecap="round"/>`, { sw: 4.5 })}</g>`;
  // small plant in pot
  out += `<g transform="translate(106 -18)">${(() => { let p = ''; for (let i = 0; i < 4; i++) { const lean = (i - 1.5) * 50; p += `<path d="M ${lean * 0.2} -96 Q ${lean * 0.4} -180 ${lean} -230" fill="none" stroke="${darken(C.sageDark, 0.3)}" stroke-width="4.5" stroke-linecap="round"/>`; for (let k = 1; k <= 4; k++) p += `<path d="${leafPath(lean * 0.3 + lean * 0.14 * k, -96 - k * 34, 52 - k * 4, 13, i % 2 ? 0.45 : Math.PI - 0.45)}" fill="${i % 2 ? C.sageDark : C.moss}" stroke="${darken(C.moss, 0.3)}" stroke-width="2.4"/>`; } return p; })()}${shape('M -46 0 L -38 -92 L 38 -92 L 46 0 Z', lighten(C.terra, 0.05), dotsScatter(-44, -92, 88, 92, 16, '#F6EAD6', 2, 4, r, 0.7) + gloss('M -26 -20 C -28 -40 -26 -60 -22 -76', '#FFFFFF', 0.3, 8), { sw: 5.5 })}${shape('M -44 -92 L -40 -108 L 40 -108 L 44 -92 Z', darken(C.terra, 0.1), '', { sw: 5 })}</g>`;
  // shelf plank
  out += shape('M -226 -26 L 226 -26 L 226 2 C 120 16 -120 16 -226 2 Z', lighten(wood, 0.08), `<path d="M -220 -16 C -100 -8 100 -8 220 -16" fill="none" stroke="#FFFFFF" stroke-width="5" opacity="0.28" stroke-linecap="round"/>` + grain(-220, -24, 440, 26, gcol, r, 2, 0.3), { sw: 5.5 });
  // carved brackets below
  for (const dir of [-1, 1]) {
    out += `<g transform="translate(${dir * 170} 6)">${shape(dir < 0 ? 'M 0 0 L 48 0 C 44 50 26 86 0 106 Z' : 'M 0 0 L -48 0 C -44 50 -26 86 0 106 Z', darken(wood, 0.08), `<path d="M 0 10 C ${-dir * 16} 34 ${-dir * 12} 64 0 88" fill="none" stroke="${lighten(wood, 0.25)}" stroke-width="5" opacity="0.6"/>`, { sw: 5.5 })}</g>`;
  }
  return out;
}

export function rotiBox(c: Ctx): string {
  const r = c.rng;
  const wood = c.a;
  const gcol = darken(wood, 0.42);
  let out = '';
  // body cylinder
  const bodyD = 'M -228 -170 L -222 -14 C -214 26 -118 46 0 46 C 118 46 214 26 222 -14 L 228 -170 Z';
  let deco = `<path d="${bodyD}" fill="${wood}"/>`;
  for (let i = 0; i < 5; i++) {
    const yy = -140 + i * 36;
    const half = 226 - i * 1.6;
    deco += `<path d="M ${-half} ${yy} Q 0 ${yy + 52} ${half} ${yy}" fill="none" stroke="${gcol}" stroke-width="5" opacity="0.38"/>`;
    deco += `<path d="M ${-half + 8} ${yy + 12} Q 0 ${yy + 62} ${half - 8} ${yy + 12}" fill="none" stroke="${lighten(wood, 0.4)}" stroke-width="4" opacity="0.32"/>`;
  }
  deco += shadeFill('M 80 -180 C 210 -120 220 -20 130 48 L 270 48 L 270 -180 Z', darken(wood, 0.5), 0.22);
  deco += gloss('M -196 -140 C -192 -80 -176 -30 -130 -8', '#FFFFFF', 0.28, 15);
  out += shape(bodyD, 'none', deco, { sw: 5.5 });
  // opening rim with rotis peeking
  out += ell(0, -170, 228, 62, darken(wood, 0.1), { stroke: INK, sw: 5.5 });
  out += ell(0, -168, 204, 50, '#5A3C28', { stroke: INK, sw: 4.5 });
  // stack of rotis
  const rotiCols = ['#F0DCB6', '#EAD2A4', '#F4E3C2', '#E9D0A0'];
  for (let i = 0; i < 4; i++) {
    out += ell(-12 + i * 6, -176 - i * 5, 150 - i * 3, 34 - i, rotiCols[i], { stroke: INK, sw: 4 });
    out += dotsScatter(-140, -206 - i * 5, 280, 50, 14, '#B98F55', 2, 5, r, 0.55);
  }
  out += `<path d="M -120 -222 Q -20 -246 90 -222" fill="none" stroke="#B98F55" stroke-width="4" opacity="0.5" stroke-linecap="round"/>`;
  // lid leaning on right, tilted
  const lid = `<g transform="translate(250 0) rotate(10)">` +
    shape('M -34 0 L -34 -330 C 10 -342 56 -336 78 -320 L 78 0 C 36 12 -6 10 -34 0 Z', lighten(wood, 0.1), stripesV(-34, -334, 112, 334, 26, gcol, 4.5, 0.25) + `<path d="M 2 -320 C -4 -200 -2 -80 4 0" fill="none" stroke="${gcol}" stroke-width="5" opacity="0.5"/><path d="M 44 -324 C 40 -200 40 -80 46 -4" fill="none" stroke="${gcol}" stroke-width="5" opacity="0.5"/>` + gloss('M 12 -300 L 12 -40', '#FFFFFF', 0.3, 10), { sw: 5.5 }) +
    shape('M 64 -252 C 104 -246 108 -204 68 -198 Z', C.brass, gloss('M 74 -242 L 94 -226', '#FFFFFF', 0.4, 5), { sw: 5 }) +
    `</g>`;
  out += lid;
  // cloth napkin corner peeking under box
  out += `<path d="M -250 14 C -170 2 -90 6 -30 22 C -70 34 -180 38 -260 28 Z" fill="${C.terra}" opacity="0.9"/>`;
  return out;
}
