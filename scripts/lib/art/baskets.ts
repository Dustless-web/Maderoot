/**
 * Baskets, cane and woven fibre drawers. A shared weave helper gives every
 * basket its over-under texture; silhouettes vary from round lidded baskets
 * to totes, trays, lampshades and hanging cones.
 */
import {
  C,
  INK,
  alpha,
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
  type Rng,
} from './core';
import type { Ctx } from './types';
import { pattern, type PatKind } from './textiles';

function weave(x: number, y: number, w: number, h: number, col: string, rng: Rng, gap = 28, op = 0.5): string {
  let out = '';
  const rows = Math.ceil(h / gap) + 1;
  const cols = Math.ceil(w / (gap * 1.3)) + 1;
  for (let r = 0; r < rows; r++) {
    const yy = y + r * gap + (r % 2 ? gap * 0.5 : 0);
    out += `<line x1="${f(x - 10)}" y1="${f(yy)}" x2="${f(x + w + 10)}" y2="${f(yy)}" stroke="${darken(col, 0.35)}" stroke-width="${f(gap * 0.16)}" opacity="${op}" stroke-linecap="round"/>`;
    for (let k = 0; k < cols; k++) {
      const xx = x + k * gap * 1.3 + (r % 2 ? gap * 0.65 : 0);
      const yy2 = yy - gap * 0.16 + rnd(rng, -2, 2);
      out += `<path d="M ${f(xx - gap * 0.42)} ${f(yy2)} Q ${f(xx)} ${f(yy2 - gap * 0.34)} ${f(xx + gap * 0.42)} ${f(yy2)}" fill="none" stroke="${lighten(col, 0.28)}" stroke-width="${f(gap * 0.15)}" opacity="${f(op + 0.08)}" stroke-linecap="round"/>`;
    }
  }
  return out;
}

function rnd(r: Rng, a: number, b: number): number {
  return r.range(a, b);
}

/** Round woven base shadow + optional oval base. */
function roundBase(y: number, rx: number, col: string): string {
  return ell(0, y, rx, rx * 0.22, darken(col, 0.22), { stroke: INK, sw: 5.5 });
}

export function liddedBasket(c: Ctx, o: { open?: boolean } = {}): string {
  const r = c.rng;
  const base = c.a;
  const dark = c.d;
  const rimY = -348;
  const botY = -6;
  let out = '';
  // body silhouette: rounded pot with slight shoulder
  const body = `M -232 ${rimY} C -252 ${rimY + 118} -232 ${rimY + 256} -142 ${botY - 34} C -92 ${botY + 6} 92 ${botY + 6} 142 ${botY - 34} C 232 ${rimY + 256} 252 ${rimY + 118} 232 ${rimY} Z`;
  let deco = `<path d="${body}" fill="${base}"/>`;
  // angular weave bands following curve
  for (let i = 0; i < 8; i++) {
    const t = (i + 0.5) / 8;
    const yy = rimY + t * 336;
    const half = 236 * Math.sqrt(Math.max(0.12, 1 - Math.pow(t, 2.4) * 0.68));
    deco += `<path d="M ${f(-half)} ${f(yy)} Q 0 ${f(yy + 36 + t * 26)} ${f(half)} ${f(yy)}" fill="none" stroke="${darken(base, 0.4)}" stroke-width="8" opacity="0.5"/>`;
    deco += `<path d="M ${f(-half + 14)} ${f(yy + 14)} Q 0 ${f(yy + 52 + t * 26)} ${f(half - 14)} ${f(yy + 14)}" fill="none" stroke="${lighten(base, 0.35)}" stroke-width="7" opacity="0.55"/>`;
    // chevron weave marks
    for (let k = -4; k <= 4; k++) {
      const px = (k * half) / 4.6;
      const py = yy + 22 + Math.cos((k / 4.6) * 1.2) * 10 + t * 12;
      deco += `<path d="M ${f(px - 13)} ${f(py + 8)} L ${f(px)} ${f(py - 8)} L ${f(px + 13)} ${f(py + 8)}" fill="none" stroke="${darken(base, 0.42)}" stroke-width="5.5" opacity="0.55" stroke-linecap="round" stroke-linejoin="round"/>`;
    }
  }
  deco += shadeFill(`M 70 ${rimY - 10} C 256 ${rimY + 70} 230 ${rimY + 230} 110 ${botY + 6} L 290 ${botY + 10} L 290 ${rimY - 10} Z`, darken(base, 0.55), 0.24);
  deco += gloss(`M -204 ${rimY + 36} C -218 ${rimY + 118} -200 ${rimY + 190} -160 ${rimY + 240}`, '#FFFFFF', 0.28, 18);
  out += shape(body, 'none', deco, { sw: 5.5 });
  if (!o.open) {
    // snug overlapping lid: shallow dome
    const lidTop = -494;
    const lid = `M -250 ${rimY + 4} C -256 ${lidTop + 30} -190 ${lidTop} -92 ${lidTop - 12} C -30 ${lidTop - 30} 30 ${lidTop - 30} 92 ${lidTop - 12} C 190 ${lidTop} 256 ${lidTop + 30} 250 ${rimY + 4} C 160 ${rimY + 52} -160 ${rimY + 52} -250 ${rimY + 4} Z`;
    let ldec = `<path d="${lid}" fill="${lighten(base, 0.06)}"/>`;
    for (let i = 1; i <= 4; i++) {
      const yy = lidTop + i * 28;
      const half = 246 * Math.min(0.92, 0.36 + i * 0.16);
      ldec += `<path d="M ${f(-half)} ${f(yy + 8)} Q 0 ${f(yy + 46)} ${f(half)} ${f(yy + 8)}" fill="none" stroke="${darken(base, 0.4)}" stroke-width="7" opacity="0.45"/>`;
      ldec += `<path d="M ${f(-half + 16)} ${f(yy + 20)} Q 0 ${f(yy + 58)} ${f(half - 16)} ${f(yy + 20)}" fill="none" stroke="${lighten(base, 0.32)}" stroke-width="6" opacity="0.5"/>`;
    }
    // radial ribs on lid
    for (let k = -3; k <= 3; k++) {
      ldec += `<path d="M ${k * 22} ${lidTop - 18} C ${k * 48} ${lidTop + 50} ${k * 70} ${rimY - 100} ${k * 78} ${rimY + 2}" fill="none" stroke="${darken(base, 0.38)}" stroke-width="5" opacity="0.34"/>`;
    }
    // rim braid
    ldec += `<path d="M -246 ${rimY + 4} C -160 ${rimY + 50} 160 ${rimY + 50} 246 ${rimY + 4}" fill="none" stroke="${darken(base, 0.42)}" stroke-width="22" stroke-linecap="round"/>`;
    ldec += `<path d="M -244 ${rimY - 6} C -160 ${rimY + 40} 160 ${rimY + 40} 244 ${rimY - 6}" fill="none" stroke="${lighten(base, 0.25)}" stroke-width="9" stroke-dasharray="14 10" stroke-linecap="round"/>`;
    ldec += shadeFill('M 60 -500 C 256 -470 260 -400 110 -350 L 290 -350 L 290 -500 Z', darken(base, 0.55), 0.2);
    ldec += gloss('M -180 -446 C -130 -476 -60 -488 0 -490', '#FFFFFF', 0.3, 14);
    out += shape(lid, 'none', ldec, { sw: 5.5 });
    // loop handle on lid
    out += stroke(`M -44 ${lidTop - 12} C -48 ${lidTop - 94} 48 ${lidTop - 94} 44 ${lidTop - 12}`, INK, 36);
    out += stroke(`M -44 ${lidTop - 12} C -48 ${lidTop - 94} 48 ${lidTop - 94} 44 ${lidTop - 12}`, c.b, 24);
    out += stroke(`M -44 ${lidTop - 12} C -48 ${lidTop - 94} 48 ${lidTop - 94} 44 ${lidTop - 12}`, lighten(c.b, 0.4), 6, { dash: '10 8' });
    out += shape(`M -56 ${lidTop - 2} C -60 ${lidTop - 24} 60 ${lidTop - 24} 56 ${lidTop - 2} C 30 ${lidTop + 16} -30 ${lidTop + 16} -56 ${lidTop - 2} Z`, darken(c.b, 0.1), '', { sw: 5 });
  } else {
    // open rim, dark interior
    out += ell(0, rimY, 232, 54, darken(base, 0.12), { stroke: INK, sw: 5.5 });
    out += ell(0, rimY + 2, 204, 42, darken(base, 0.58), { stroke: INK, sw: 4.5 });
    // rolled blankets peeking out
    out += shape(`M -140 ${rimY + 4} C -150 ${rimY - 46} -60 ${rimY - 62} 0 ${rimY - 46} C 60 ${rimY - 62} 150 ${rimY - 46} 140 ${rimY + 4} C 80 ${rimY + 28} -80 ${rimY + 28} -140 ${rimY + 4} Z`, C.cream, dotsScatter(-130, rimY - 56, 260, 70, 16, C.terra, 2, 5, r, 0.7) + `<path d="M -120 ${rimY - 18} Q 0 ${rimY + 10} 120 ${rimY - 18}" fill="none" stroke="${C.terra}" stroke-width="6" opacity="0.8"/>`, { sw: 5 });
    out += ell(0, rimY + 2, 232, 54, 'none', { stroke: INK, sw: 5.5 });
  }
  return out;
}

export interface ToteOpts {
  pattern?: PatKind;
  motifCol?: string;
  border?: string;
  base?: string;
  handle?: 'braided' | 'cloth';
  label?: boolean;
}

export function wovenTote(c: Ctx, o: ToteOpts = {}): string {
  const r = c.rng;
  const base = o.base ?? c.a;
  let out = '';
  // handles behind
  const hcol = o.handle === 'cloth' ? o.border ?? c.b : darken(base, 0.08);
  const handle = (dx: number, s = 1) => {
    const d = `M ${dx - 64 * s} -330 C ${dx - 84 * s} -520 ${dx + 84 * s} -520 ${dx + 64 * s} -330`;
    if (o.handle === 'cloth') {
      return stroke(d, INK, 46) + stroke(d, hcol, 32) + stroke(d, alpha('#FFFFFF', 0.35), 5, { dash: '3 10' });
    }
    return stroke(d, INK, 40) + stroke(d, hcol, 28) + `<path d="${d}" fill="none" stroke="${lighten(hcol, 0.3)}" stroke-width="9" stroke-dasharray="18 12" stroke-linecap="round"/>` + `<path d="${d}" fill="none" stroke="${darken(hcol, 0.25)}" stroke-width="4" stroke-dasharray="4 14" opacity="0.6"/>`;
  };
  out += handle(-2, 1) + handle(0, 0.86);
  // body: slightly slouched tote
  const d = 'M -214 -340 C -236 -250 -246 -120 -230 -8 C -150 12 150 12 230 -8 C 246 -120 236 -250 214 -340 C 120 -356 -120 -356 -214 -340 Z';
  let deco = `<path d="${d}" fill="${base}"/>`;
  if (o.pattern) {
    deco += pattern(o.pattern, -236, -350, 472, 356, o.motifCol ?? lighten(base, 0.5), o.border ?? c.b, c, 0.96);
  } else {
    deco += weave(-236, -336, 472, 350, base, r, 24, 0.42);
  }
  // side shading & folds
  deco += shadeFill('M 110 -356 C 252 -270 262 -110 180 14 L 280 14 L 280 -356 Z', darken(base, 0.5), 0.2);
  deco += shadeFill('M -214 -348 C -120 -300 -108 -140 -140 6 L -250 10 L -250 -348 Z', '#FFFFFF', 0.12);
  deco += `<path d="M -190 -330 C -204 -250 -206 -140 -194 -22" fill="none" stroke="${darken(base, 0.35)}" stroke-width="8" opacity="0.3" stroke-linecap="round"/>`;
  deco += gloss('M -186 -300 C -198 -232 -200 -160 -192 -96', '#FFFFFF', 0.26, 14);
  if (o.pattern && (o.border || c.b)) {
    // top hem band and bottom band
    deco += rect(-236, -352, 472, 38, o.border ?? c.b);
    deco += rect(-236, -352, 472, 8, lighten(o.border ?? c.b, 0.4));
    deco += rect(-244, -46, 488, 40, o.border ?? c.b);
  }
  if (o.label) {
    deco += `<rect x="-56" y="-206" width="112" height="92" rx="10" fill="${C.cream}" stroke="${darken(C.cream, 0.35)}" stroke-width="4"/>`;
    deco += sprig(0, -160, 44, -1.57, C.sageDark, r, 1.15);
  }
  out += shape(d, 'none', deco, { sw: 5.5 });
  // stitched top hem
  out += `<path d="M -212 -316 C -120 -330 120 -330 212 -316" fill="none" stroke="${INK}" stroke-width="4.5" stroke-dasharray="10 9" opacity="0.55"/>`;
  // handle anchors
  for (const dx of [-66, 66]) out += circ(dx, -334, 13, darken(base, 0.25), { stroke: INK, sw: 4.5 });
  return out;
}

export function winnowingTray(c: Ctx, o: { fruit?: boolean } = {}): string {
  const r = c.rng;
  const base = c.a;
  let out = '';
  // shown standing upright: a broad shallow woven disc with rim
  const cy = -330;
  const R = 250;
  out += ell(0, -2, 168, 22, darken(base, 0.3), '', { stroke: INK, sw: 5 }) ;
  // outer rim ellipse (front) and inner disc
  out += `<circle cx="0" cy="${cy}" r="${R}" fill="${darken(base, 0.16)}" stroke="${INK}" stroke-width="5.5"/>`;
  // interior weave: concentric + radial
  let deco = `<circle cx="0" cy="${cy}" r="${R - 22}" fill="${base}"/>`;
  for (let i = 1; i <= 6; i++) deco += `<circle cx="0" cy="${cy}" r="${(R - 22) * (i / 6.4)}" fill="none" stroke="${darken(base, 0.38)}" stroke-width="${i === 6 ? 9 : 5.5}" opacity="0.55"/>`;
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    deco += `<line x1="${f(Math.cos(a) * 18)}" y1="${f(cy + Math.sin(a) * 18)}" x2="${f(Math.cos(a) * (R - 24))}" y2="${f(cy + Math.sin(a) * (R - 24))}" stroke="${darken(base, 0.35)}" stroke-width="4" opacity="0.35"/>`;
  }
  deco += `<circle cx="0" cy="${cy}" r="24" fill="${darken(base, 0.2)}" stroke="${INK}" stroke-width="4.5"/>`;
  // rim braid
  for (let i = 0; i < 46; i++) {
    const a = (i / 46) * Math.PI * 2;
    const px = Math.cos(a) * (R - 10);
    const py = cy + Math.sin(a) * (R - 10);
    deco += `<path d="M ${f(px)} ${f(py)} l ${f(Math.cos(a + 1.57) * 16)} ${f(Math.sin(a + 1.57) * 16)}" stroke="${lighten(base, 0.35)}" stroke-width="6" stroke-linecap="round" opacity="0.75" transform="rotate(${f((a * 180) / Math.PI + 40)} ${f(px)} ${f(py)})"/>`;
  }
  out += `<g clip-path="url(#winClip)"><clipPath id="winClip"><circle cx="0" cy="${cy}" r="${R - 4}"/></clipPath>${deco}${shadeFill(`M 60 ${cy - R} C ${R} ${cy - 100} ${R} ${cy + 120} 80 ${cy + R} L 300 ${cy + R} L 300 ${cy - R} Z`, darken(base, 0.5), 0.16)}</g>`;
  out += `<circle cx="0" cy="${cy}" r="${R}" fill="none" stroke="${INK}" stroke-width="5.5"/>`;
  out += `<path d="M -196 ${cy - 120} A 230 230 0 0 1 -80 ${cy - 214}" fill="none" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round" opacity="0.25"/>`;
  if (o.fruit) {
    // a little pile of grain / lentils in the tray
    out += `<ellipse cx="-16" cy="${cy + 2}" rx="150" ry="60" fill="${C.ochre}" opacity="0.9"/>`;
    out += dotsScatter(-160, cy - 50, 300, 100, 40, lighten(C.ochre, 0.35), 3, 6, r, 0.8);
    out += `<ellipse cx="40" cy="${cy + 16}" rx="96" ry="38" fill="${C.madder}" opacity="0.8"/>`;
    out += dotsScatter(-50, cy - 16, 180, 68, 26, lighten(C.madder, 0.3), 2.4, 5, r, 0.8);
  }
  void r;
  return out;
}

export function caneLampshade(c: Ctx): string {
  const base = c.a;
  let out = '';
  // hanging cord & ceiling cap
  out += stroke('M 0 -760 L 0 -600', INK, 12) + stroke('M 0 -760 L 0 -600', C.charcoalLight, 6);
  out += shape('M -36 -752 L 36 -752 L 24 -790 L -24 -790 Z', C.charcoal, '', { sw: 5 });
  out += circ(0, -596, 20, C.brass, { stroke: INK, sw: 5 }) + circ(0, -596, 8, darken(C.brass, 0.35));
  // dome shade: bell shape, open weave with dark interior bands
  const d = 'M -36 -580 C -64 -520 -242 -452 -252 -300 C -140 -252 140 -252 252 -300 C 242 -452 64 -520 36 -580 Z';
  let deco = `<path d="${d}" fill="${C.cream}" opacity="0.55"/>`;
  // inner warm glow
  deco += `<ellipse cx="0" cy="-310" rx="204" ry="62" fill="${C.amber}" opacity="0.35"/>`;
  // open weave: vertical ribs radiating + horizontal hoops
  for (let i = -8; i <= 8; i++) {
    const t = i / 8;
    deco += `<path d="M ${f(t * 30)} -580 C ${f(t * 110)} -500 ${f(t * 248)} -420 ${f(t * 250)} -296" fill="none" stroke="${base}" stroke-width="14"/>`;
    deco += `<path d="M ${f(t * 30)} -580 C ${f(t * 110)} -500 ${f(t * 248)} -420 ${f(t * 250)} -296" fill="none" stroke="${darken(base, 0.3)}" stroke-width="4" opacity="0.55"/>`;
    deco += `<path d="M ${f(t * 30 + 5)} -580 C ${f(t * 110 + 5)} -500 ${f(t * 248 + 5)} -420 ${f(t * 250 + 5)} -296" fill="none" stroke="${lighten(base, 0.35)}" stroke-width="4" opacity="0.6"/>`;
  }
  for (let k = 0; k < 7; k++) {
    const t = k / 6;
    const yy = -560 + t * 250;
    const half = 42 + t * 212;
    const curve = 18 + t * 46;
    deco += `<path d="M ${f(-half)} ${f(yy)} Q 0 ${f(yy + curve)} ${f(half)} ${f(yy)}" fill="none" stroke="${darken(base, 0.25)}" stroke-width="13" opacity="0.95"/>`;
    deco += `<path d="M ${f(-half)} ${f(yy)} Q 0 ${f(yy + curve)} ${f(half)} ${f(yy)}" fill="none" stroke="${lighten(base, 0.3)}" stroke-width="4.5" opacity="0.8"/>`;
  }
  // bottom rim braid
  deco += `<path d="M -252 -300 C -140 -252 140 -252 252 -300" fill="none" stroke="${INK}" stroke-width="24" stroke-linecap="round"/>`;
  deco += `<path d="M -252 -300 C -140 -252 140 -252 252 -300" fill="none" stroke="${base}" stroke-width="16" stroke-linecap="round"/>`;
  deco += `<path d="M -250 -302 C -140 -254 140 -254 250 -302" fill="none" stroke="${lighten(base, 0.4)}" stroke-width="5" stroke-dasharray="16 12"/>`;
  deco += gloss('M -184 -436 C -214 -404 -232 -364 -236 -330', '#FFFFFF', 0.28, 14);
  out += shape(d, 'none', deco, { sw: 5.5 });
  // little tassel under the shade
  out += stroke('M 0 -282 L 0 -252', INK, 10) + stroke('M 0 -282 L 0 -252', C.jute, 5);
  out += circ(0, -244, 14, C.woodLight, { stroke: INK, sw: 5 });
  out += `<path d="M -12 -230 C -26 -198 -28 -170 -36 -140 L 36 -140 C 28 -170 26 -198 12 -230 Z" fill="${C.woodLight}" stroke="${INK}" stroke-width="5"/>`;
  for (let i = -2; i <= 2; i++) out += `<line x1="${i * 8}" y1="-200" x2="${i * 11}" y2="-146" stroke="${darken(C.woodLight, 0.35)}" stroke-width="3.5" opacity="0.65"/>`;
  void C;
  return out;
}

export function marketBasket(c: Ctx, o: { veg?: boolean; lidded?: boolean } = {}): string {
  const r = c.rng;
  const base = c.a;
  let out = '';
  // big wrapped arc handle (behind)
  out += stroke('M -206 -300 C -230 -560 230 -560 206 -300', INK, 44);
  out += stroke('M -206 -300 C -230 -560 230 -560 206 -300', darken(base, 0.08), 30);
  for (let i = 0; i < 16; i++) {
    const t = 0.08 + i * 0.056;
    const x = (1 - t) * (1 - t) * -206 + 2 * (1 - t) * t * 0 + t * t * 206;
    const y = (1 - t) * (1 - t) * -300 + 2 * (1 - t) * t * -600 + t * t * -300;
    out += `<line x1="${f(x - 17)}" y1="${f(y + 9)}" x2="${f(x + 17)}" y2="${f(y - 9)}" stroke="${i % 2 ? C.cream : darken(base, 0.35)}" stroke-width="9" stroke-linecap="round" opacity="0.85"/>`;
  }
  // body: flared deep basket
  const d = 'M -196 -302 C -232 -210 -244 -100 -218 -8 C -132 14 132 14 218 -8 C 244 -100 232 -210 196 -302 C 110 -322 -110 -322 -196 -302 Z';
  let deco = `<path d="${d}" fill="${base}"/>`;
  deco += weave(-240, -304, 480, 310, base, r, 26, 0.48);
  // diagonal rope band
  for (let k = 0; k < 3; k++) {
    deco += `<path d="M -216 ${-110 + k * 26} C -100 ${-78 + k * 26} 100 ${-78 + k * 26} 216 ${-110 + k * 26}" fill="none" stroke="${darken(base, 0.42)}" stroke-width="14" opacity="0.6"/>`;
    deco += `<path d="M -214 ${-116 + k * 26} C -100 ${-84 + k * 26} 100 ${-84 + k * 26} 214 ${-116 + k * 26}" fill="none" stroke="${lighten(base, 0.38)}" stroke-width="5" stroke-dasharray="14 10" opacity="0.75"/>`;
  }
  deco += shadeFill('M 80 -320 C 250 -210 250 -40 120 14 L 280 14 L 280 -320 Z', darken(base, 0.52), 0.22);
  deco += gloss('M -178 -270 C -206 -200 -212 -140 -200 -92', '#FFFFFF', 0.28, 17);
  // top rim braid
  deco += `<path d="M -198 -302 C -110 -324 110 -324 198 -302" fill="none" stroke="${INK}" stroke-width="28" stroke-linecap="round"/>`;
  deco += `<path d="M -198 -302 C -110 -324 110 -324 198 -302" fill="none" stroke="${base}" stroke-width="18" stroke-linecap="round"/>`;
  deco += `<path d="M -196 -304 C -110 -326 110 -326 196 -304" fill="none" stroke="${lighten(base, 0.4)}" stroke-width="6" stroke-dasharray="16 12"/>`;
  out += shape(d, 'none', deco, { sw: 5.5 });
  // opening/interior with produce
  if (o.veg || o.lidded) {
    out += ell(0, -306, 196, 38, darken(base, 0.55), { stroke: INK, sw: 5 });
    if (o.lidded) {
      const lid = `M -204 -306 C -206 -356 -128 -390 0 -392 C 128 -390 206 -356 204 -306 C 140 -272 -140 -272 -204 -306 Z`;
      let ldec = `<path d="${lid}" fill="${lighten(base, 0.06)}"/>` + weave(-200, -392, 400, 90, lighten(base, 0.06), r, 24, 0.45);
      ldec += `<path d="M -200 -306 C -140 -276 140 -276 200 -306" fill="none" stroke="${darken(base, 0.42)}" stroke-width="18" stroke-linecap="round"/>`;
      ldec += gloss('M -140 -344 C -90 -370 -30 -380 30 -380', '#FFFFFF', 0.3, 12);
      out += shape(lid, 'none', ldec, { sw: 5.5 });
      out += stroke('M -40 -390 C -40 -444 40 -444 40 -390', INK, 30) + stroke('M -40 -390 C -40 -444 40 -444 40 -390', c.b, 19);
    } else {
      // vegetables: greens, carrots, tomato, brinjal
      out += `<g transform="translate(-104 -330) rotate(-22)">${leafPath(0, 0, 126, 42, -1.9)}${leafPath(0, 0, 130, 40, -2.4)}${leafPath(0, 0, 118, 38, -1.3)}</g>`.replace(/<path /g, `<path fill="${C.moss}" stroke="${INK}" stroke-width="4" `);
      out += `<g transform="translate(96 -336) rotate(16)">${shape('M -16 12 C -34 -10 -14 -48 26 -110 C 40 -62 48 -16 38 10 C 26 24 -4 24 -16 12 Z', C.terraLight, `<path d="M -2 4 C 8 -30 20 -62 28 -92" fill="none" stroke="${C.terra}" stroke-width="4" opacity="0.6"/><path d="M 14 -18 l 14 2 M 6 -2 l 16 4" stroke="${darken(C.terraLight, 0.3)}" stroke-width="3.4" opacity="0.6"/>`, { sw: 5 })}</g>`;
      out += circ(-40, -338, 46, C.madder, gloss('M -64 -360 C -52 -378 -28 -384 -8 -380', '#FFFFFF', 0.35, 10), { stroke: INK, sw: 5.5 }) + `<path d="M -40 -384 q 4 -18 22 -22" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
      out += `<g transform="translate(40 -350) rotate(28)">${shape('M -22 20 C -46 -10 -24 -64 16 -88 C 34 -54 42 -12 26 18 C 12 32 -8 32 -22 20 Z', '#5B4264', gloss('M -14 10 C -22 -14 -8 -44 10 -64', '#FFFFFF', 0.28, 9), { sw: 5.5 })}${shape('M 8 -84 C 24 -98 44 -94 52 -80 C 40 -70 22 -70 8 -84 Z', C.sageDark, '', { sw: 4.5 })}</g>`;
      out += `<path d="M -190 -310 C -100 -284 100 -284 190 -310" fill="none" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/>`;
    }
  } else {
    out += ell(0, -306, 196, 38, darken(base, 0.55), { stroke: INK, sw: 5 });
    // folded cloth peeking
    out += shape('M -130 -314 C -60 -346 60 -346 130 -314 C 80 -294 -80 -294 -130 -314 Z', c.n, dotsScatter(-110, -338, 220, 40, 16, c.b, 2.4, 5, r, 0.7), { sw: 5 });
    out += `<path d="M -196 -304 C -120 -342 120 -342 196 -304" fill="none" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/>`;
  }
  return out;
}

export function nestingBaskets(c: Ctx): string {
  const r = c.rng;
  const base = c.a;
  let out = '';
  // tall back basket (larger), rim at -470, front basket shorter offset left
  const b = (cx: number, topY: number, botY: number, wTop: number, wBot: number, col: string, lid: boolean) => {
    let s = '';
    const d = `M ${cx - wTop} ${topY} C ${cx - wTop - 18} ${topY + 90} ${cx - wBot - 60} ${botY - 70} ${cx - wBot} ${botY} C ${cx - wBot * 0.4} ${botY + 14} ${cx + wBot * 0.4} ${botY + 14} ${cx + wBot} ${botY} C ${cx + wBot + 60} ${botY - 70} ${cx + wTop + 18} ${topY + 90} ${cx + wTop} ${topY} Z`;
    let deco = `<path d="${d}" fill="${col}"/>`;
    deco += weave(cx - wTop - 20, topY, wTop * 2 + 40, botY - topY, col, r, 24, 0.46);
    for (let k = 0; k < 3; k++) {
      const yy = topY + 42 + k * 36;
      const half = wTop - 6 + k * 2;
      deco += `<path d="M ${cx - half} ${yy} Q ${cx} ${yy + 30} ${cx + half} ${yy}" fill="none" stroke="${lighten(col, 0.45)}" stroke-width="7" opacity="0.7"/>`;
      deco += `<path d="M ${cx - half} ${yy + 9} Q ${cx} ${yy + 39} ${cx + half} ${yy + 9}" fill="none" stroke="${darken(col, 0.4)}" stroke-width="5" opacity="0.55"/>`;
    }
    deco += shadeFill(`M ${cx + wTop * 0.3} ${topY - 10} C ${cx + wTop + 40} ${topY + 100} ${cx + wBot + 50} ${botY - 60} ${cx + wBot * 0.4} ${botY + 16} L ${cx + wBot + 90} ${botY + 16} L ${cx + wTop + 90} ${topY - 10} Z`, darken(col, 0.52), 0.22);
    deco += gloss(`M ${cx - wTop + 26} ${topY + 34} C ${cx - wTop + 4} ${topY + 100} ${cx - wBot - 30} ${botY - 70} ${cx - wBot + 10} ${botY - 24}`, '#FFFFFF', 0.26, 15);
    s += shape(d, 'none', deco, { sw: 5.5 });
    if (lid) {
      s += ell(cx, topY, wTop, wTop * 0.22, darken(col, 0.16), { stroke: INK, sw: 5.5 });
      s += ell(cx, topY + 2, wTop - 22, wTop * 0.16, darken(col, 0.54), { stroke: INK, sw: 4.5 });
      // pair of loop handles
      s += stroke(`M ${cx - wTop + 34} ${topY - 6} C ${cx - wTop + 10} ${topY - 78} ${cx - wTop + 92} ${topY - 78} ${cx - wTop + 84} ${topY - 14}`, INK, 28) + stroke(`M ${cx - wTop + 34} ${topY - 6} C ${cx - wTop + 10} ${topY - 78} ${cx - wTop + 92} ${topY - 78} ${cx - wTop + 84} ${topY - 14}`, darken(col, 0.1), 17);
      s += stroke(`M ${cx + wTop - 34} ${topY - 6} C ${cx + wTop - 10} ${topY - 78} ${cx + wTop - 92} ${topY - 78} ${cx + wTop - 84} ${topY - 14}`, INK, 28) + stroke(`M ${cx + wTop - 34} ${topY - 6} C ${cx + wTop - 10} ${topY - 78} ${cx + wTop - 92} ${topY - 78} ${cx + wTop - 84} ${topY - 14}`, darken(col, 0.1), 17);
      s += `<path d="M ${cx - wTop + 8} ${topY} C ${cx - wTop * 0.4} ${topY + 34} ${cx + wTop * 0.4} ${topY + 34} ${cx + wTop - 8} ${topY}" fill="none" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/>`;
    }
    return s;
  };
  out += b(62, -470, -70, 176, 138, lighten(base, 0.08), true);
  out += b(-82, -292, 4, 150, 118, c.b, true);
  return out;
}

export function wallDisc(c: Ctx): string {
  const r = c.rng;
  const base = c.a;
  let out = '';
  const cy = -300;
  const R = 226;
  // hanging cord
  out += stroke('M 0 -700 L -64 -480', INK, 10) + stroke('M 0 -700 L -64 -480', C.jute, 6);
  out += stroke('M 0 -700 L 64 -480', INK, 10) + stroke('M 0 -700 L 64 -480', C.jute, 6);
  out += circ(0, -712, 15, C.wood, { stroke: INK, sw: 5 });
  // long jute fringe below (behind disc)
  out += fringe(-150, cy + 150, 150, cy + 150, 46, 200, C.jute, r, { sw: 7, sway: 16, opacity: 0.95 });
  out += fringe(-110, cy + 140, 110, cy + 140, 30, 150, darken(C.jute, 0.15), r, { sw: 6, sway: 12 });
  // raw cane rim
  out += circ(0, cy, R, C.caneDark, `<circle cx="0" cy="${cy}" r="${R - 10}" fill="none" stroke="${lighten(base, 0.3)}" stroke-width="8" stroke-dasharray="20 14" opacity="0.8"/>`, { stroke: INK, sw: 5.5 });
  out += circ(0, cy, R - 26, C.cream, '', { stroke: INK, sw: 5 });
  // woven interior: concentric + radial pattern in warm tones
  const cols = [base, C.cream, c.b, C.terra, base, C.sage, C.cream, c.b];
  for (let k = 0; k < 8; k++) {
    const r0 = 24 + k * 22;
    out += `<circle cx="0" cy="${cy}" r="${r0}" fill="${k % 2 ? lighten(base, 0.18) : mix(base, C.cream, 0.4)}" stroke="${darken(base, 0.3)}" stroke-width="4"/>`;
  }
  // woven diamond / sunburst
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    out += `<line x1="${f(Math.cos(a) * 30)}" y1="${f(cy + Math.sin(a) * 30)}" x2="${f(Math.cos(a) * (R - 28))}" y2="${f(cy + Math.sin(a) * (R - 28))}" stroke="${darken(base, 0.38)}" stroke-width="5" opacity="0.45"/>`;
    const rr = 104 + (i % 2) * 44;
    out += `<ellipse cx="${f(Math.cos(a) * rr)}" cy="${f(cy + Math.sin(a) * rr)}" rx="16" ry="8" fill="${cols[i % cols.length]}" stroke="${INK}" stroke-width="3.2" transform="rotate(${f((a * 180) / Math.PI + 90)} ${f(Math.cos(a) * rr)} ${f(cy + Math.sin(a) * rr)})"/>`;
  }
  out += circ(0, cy, 46, c.b, flower(0, cy, 38, 10, c.a, C.cream, { rotate: 8, stroke: INK }), { stroke: INK, sw: 5 });
  out += circ(0, cy, 12, C.cream, { stroke: INK, sw: 4 });
  // hanging tassel cluster at base of disc
  out += stroke(`M -40 ${cy + R - 6} L 0 ${cy + R + 50} L 40 ${cy + R - 6}`, INK, 10) + stroke(`M -40 ${cy + R - 6} L 0 ${cy + R + 50} L 40 ${cy + R - 6}`, C.cream, 5);
  out += circ(0, cy + R + 54, 20, C.woodLight, { stroke: INK, sw: 5 });
  out += fringe(-14, cy + R + 70, 14, cy + R + 70, 10, 110, C.jute, r, { sw: 7, sway: 8 });
  // soft sheen
  out += gloss(`M -160 ${cy - 124} A 204 204 0 0 1 -30 ${cy - 198}`, '#FFFFFF', 0.26, 14);
  return out;
}

export function pedestalBowl(c: Ctx, o: { fruit?: boolean; weave?: boolean } = {}): string {
  const r = c.rng;
  const base = c.a;
  const rimY = -204;
  const R = 246;
  let out = '';
  // pedestal foot
  out += shape('M -116 0 C -108 -20 -84 -36 -58 -46 L 58 -46 C 84 -36 108 -20 116 0 C 50 14 -50 14 -116 0 Z', darken(base, 0.12), weave(-110, -40, 220, 40, base, r, 20, 0.5), { sw: 5.5 });
  out += shape('M -62 -42 C -46 -108 -30 -150 -76 -190 L 76 -190 C 30 -150 46 -108 62 -42 Z', darken(base, 0.06), weave(-60, -186, 120, 144, base, r, 20, 0.45) + shadeFill('M 16 -196 C 60 -130 50 -70 40 -38 L 90 -38 L 90 -196 Z', darken(base, 0.5), 0.22), { sw: 5.5 });
  // bowl body
  const d = `M -${R} ${rimY} C -${R - 8} ${rimY + 86} -150 ${rimY + 150} -60 ${rimY + 156} L 60 ${rimY + 156} C 150 ${rimY + 150} ${R - 8} ${rimY + 86} ${R} ${rimY} Z`;
  let deco = `<path d="${d}" fill="${base}"/>`;
  deco += weave(-R, rimY, R * 2, 164, base, r, 24, 0.48);
  for (let k = 0; k < 3; k++) {
    const t = (k + 1) / 4;
    const yy = rimY + t * 140;
    const half = R * Math.sqrt(1 - (t * 0.86) ** 2);
    deco += `<path d="M ${f(-half)} ${f(yy)} Q 0 ${f(yy + 30)} ${f(half)} ${f(yy)}" fill="none" stroke="${darken(base, 0.42)}" stroke-width="10" opacity="0.55"/>`;
    deco += `<path d="M ${f(-half + 6)} ${f(yy - 8)} Q 0 ${f(yy + 22)} ${f(half - 6)} ${f(yy - 8)}" fill="none" stroke="${lighten(base, 0.42)}" stroke-width="5" opacity="0.65"/>`;
  }
  deco += shadeFill(`M 90 ${rimY} C 260 ${rimY + 60} 220 ${rimY + 140} 80 ${rimY + 160} L 280 ${rimY + 160} L 280 ${rimY} Z`, darken(base, 0.52), 0.22);
  deco += gloss(`M -214 ${rimY + 24} C -210 ${rimY + 70} -184 ${rimY + 104} -150 ${rimY + 124}`, '#FFFFFF', 0.27, 15);
  out += shape(d, 'none', deco, { sw: 5.5 });
  // rim
  out += ell(0, rimY, R, 48, darken(base, 0.08), `<ellipse cx="0" cy="${rimY + 2}" rx="${R - 20}" ry="36" fill="none" stroke="${lighten(base, 0.4)}" stroke-width="6" stroke-dasharray="16 12" opacity="0.8"/>`, { stroke: INK, sw: 5.5 });
  if (o.fruit) {
    out += ell(0, rimY + 2, R - 22, 36, darken(base, 0.56), { stroke: INK, sw: 4.5 });
    const fruit = (x: number, y: number, rad: number, col: string) => {
      let s = circ(x, y, rad, col, shadeFill(`M ${x + rad * 0.2} ${y - rad} C ${x + rad * 1.5} ${y - rad * 0.4} ${x + rad * 1.2} ${y + rad * 0.8} ${x + rad * 0.3} ${y + rad} L ${x + rad * 1.6} ${y + rad} Z`, darken(col, 0.5), 0.24) + gloss(`M ${x - rad * 0.58} ${y - rad * 0.3} C ${x - rad * 0.8} ${y} ${x - rad * 0.72} ${y + rad * 0.3} ${x - rad * 0.5} ${y + rad * 0.55}`, '#FFFFFF', 0.34, rad * 0.17), { stroke: INK, sw: 5.5 });
      s += stroke(`M ${x} ${y - rad + 4} q ${rad * 0.06} ${-rad * 0.3} ${rad * 0.28} ${-rad * 0.32}`, INK, 6);
      s += `<path d="${leafPath(x + rad * 0.14, y - rad * 0.32, rad * 0.74, rad * 0.24, -0.36)}" fill="${C.olive}" stroke="${INK}" stroke-width="3.6"/>`;
      return s;
    };
    out += fruit(-146, -256, 66, C.madder);
    out += fruit(-36, -286, 58, C.amber);
    out += fruit(76, -272, 64, '#C9C46A');
    out += fruit(160, -238, 50, '#E3C257');
    out += fruit(20, -222, 56, '#D98C4A');
    out += `<path d="M -${R - 10} ${rimY + 14} C -180 ${rimY + 58} -70 ${rimY + 58} 0 ${rimY + 48} C 80 ${rimY + 58} 180 ${rimY + 58} ${R - 10} ${rimY + 14}" fill="none" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/>`;
    out += `<path d="M -${R - 10} ${rimY + 14} C -180 ${rimY + 58} -70 ${rimY + 58} 0 ${rimY + 48} C 80 ${rimY + 58} 180 ${rimY + 58} ${R - 10} ${rimY + 14}" fill="none" stroke="${lighten(base, 0.3)}" stroke-width="8" stroke-dasharray="18 14" opacity="0.9"/>`;
  }
  return out;
}

export function planterSleeve(c: Ctx): string {
  const r = c.rng;
  const base = c.a;
  let out = '';
  // lush plant behind
  const stems = [-110, -50, 20, 86, 130];
  stems.forEach((sx, i) => {
    const lean = (i - 2) * 44;
    const h = 420 + (i % 2) * 70;
    out += stroke(`M 0 -300 Q ${lean * 0.4} ${-300 - h * 0.6} ${lean} ${-300 - h}`, darken(C.moss, 0.2), 7);
    for (let k = 1; k <= 4; k++) {
      const t = k / 4.4;
      const px = lean * t * t * 0.8;
      const py = -300 - h * t;
      out += `<path d="${leafPath(px, py, 96 - k * 8, 34 - k * 2, i % 2 ? -0.5 : Math.PI + 0.5)}" fill="${i % 2 ? C.sageDark : C.forestMid}" stroke="${darken(C.moss, 0.3)}" stroke-width="4"/>`;
      out += `<path d="M ${f(px)} ${f(py)} l ${f((i % 2 ? -1 : 1) * 70)} ${f(-36)}" stroke="${lighten(C.sageDark, 0.35)}" stroke-width="3.4" opacity="0.7"/>`;
    }
  });
  // terracotta nursery pot peeking above sleeve
  out += shape('M -146 -356 L -136 -424 L 136 -424 L 146 -356 Z', C.terra, gloss('M -110 -414 L -118 -370', '#FFFFFF', 0.3, 10), { sw: 5.5 });
  out += ell(0, -424, 136, 24, darken(C.terra, 0.15), { stroke: INK, sw: 5.5 }) + ell(0, -424, 116, 16, '#4B3525', { stroke: INK, sw: 4 });
  // jute sleeve: slightly slouched cylinder with rolled rim and stitched patch
  const d = 'M -168 -364 L -170 -30 C -172 4 -116 20 0 20 C 116 20 172 4 170 -30 L 168 -364 C 100 -386 -100 -386 -168 -364 Z';
  let deco = `<path d="${d}" fill="${base}"/>`;
  deco += weave(-172, -380, 344, 404, base, r, 26, 0.55);
  deco += shadeFill('M 60 -380 C 190 -290 190 -40 100 22 L 210 22 L 210 -380 Z', darken(base, 0.5), 0.22);
  deco += gloss('M -148 -330 C -152 -220 -150 -120 -138 -40', '#FFFFFF', 0.26, 16);
  // rolled top cuff
  deco += `<path d="M -172 -360 C -100 -392 100 -392 172 -360 C 100 -332 -100 -332 -172 -360 Z" fill="${lighten(base, 0.1)}" stroke="${INK}" stroke-width="5.5"/>`;
  deco += `<path d="M -160 -360 C -90 -382 90 -382 160 -360" fill="none" stroke="${darken(base, 0.35)}" stroke-width="6" opacity="0.6"/>`;
  // stitched eco patch
  deco += `<g transform="translate(0 -170) rotate(-4)"><rect x="-70" y="-44" width="140" height="88" rx="10" fill="${C.cream}" stroke="${INK}" stroke-width="4.5"/><rect x="-60" y="-34" width="120" height="68" rx="6" fill="none" stroke="${C.sageDark}" stroke-width="3" stroke-dasharray="6 6"/>${sprig(0, 26, 52, -1.57, C.sageDark, r, 1.15)}</g>`;
  out += shape(d, 'none', deco, { sw: 5.5 });
  // jute cord tie around middle
  out += stroke('M -172 -86 Q 0 -64 172 -86', INK, 20, {}) + stroke('M -172 -86 Q 0 -64 172 -86', C.cream, 11);
  return out;
}

export function tiffinBasket(c: Ctx): string {
  const r = c.rng;
  const base = c.a;
  let out = '';
  // arch handle
  out += stroke('M -170 -300 C -200 -530 200 -530 170 -300', INK, 40) + stroke('M -170 -300 C -200 -530 200 -530 170 -300', darken(base, 0.1), 26);
  for (let i = 0; i < 13; i++) {
    const t = 0.06 + i * 0.073;
    const x = (1 - t) * (1 - t) * -170 + t * t * 170;
    const y = (1 - t) * (1 - t) * -300 + 2 * (1 - t) * t * -554 + t * t * -300;
    out += `<line x1="${f(x - 15)}" y1="${f(y + 8)}" x2="${f(x + 15)}" y2="${f(y - 8)}" stroke="${i % 2 ? C.terra : C.cream}" stroke-width="7" stroke-linecap="round" opacity="0.85"/>`;
  }
  // rounded box basket body (front face + slight side)
  const d = 'M -224 -292 C -234 -190 -234 -80 -212 -6 C -120 12 120 12 212 -6 C 234 -80 234 -190 224 -292 C 120 -312 -120 -312 -224 -292 Z';
  let deco = `<path d="${d}" fill="${base}"/>`;
  deco += weave(-236, -300, 472, 300, base, r, 24, 0.5);
  // middle belt with buckle
  deco += rect(-232, -170, 464, 44, darken(base, 0.2));
  deco += rect(-232, -170, 464, 7, lighten(base, 0.4));
  deco += weave(-230, -160, 460, 26, darken(base, 0.2), r, 18, 0.5);
  deco += shape('M -30 -156 L 30 -156 L 30 -122 Q 30 -110 18 -110 L -18 -110 Q -30 -110 -30 -122 Z', C.brass, gloss('M -14 -150 L -14 -124', '#FFFFFF', 0.4, 5), { sw: 5 });
  deco += shadeFill('M 80 -310 C 250 -220 250 -40 110 10 L 280 10 L 280 -310 Z', darken(base, 0.5), 0.22);
  deco += gloss('M -204 -268 C -216 -190 -214 -110 -200 -40', '#FFFFFF', 0.26, 16);
  // lid
  deco += `<path d="M -232 -290 C -120 -324 120 -324 232 -290 C 180 -258 -180 -258 -232 -290 Z" fill="${lighten(base, 0.08)}" stroke="${INK}" stroke-width="5.5"/>`;
  out += shape(d, 'none', deco, { sw: 5.5 });
  // lid top handle
  out += stroke('M -46 -310 C -48 -360 48 -360 46 -310', INK, 26) + stroke('M -46 -310 C -48 -360 48 -360 46 -310', C.woodLight, 15);
  // rolled napkin peeking from side pocket
  out += `<g transform="translate(150 -100) rotate(14)">${shape('M -26 0 C -36 -40 -34 -96 -24 -132 C -8 -144 8 -144 24 -132 C 34 -96 36 -40 26 0 Z', C.cream, pattern('stripes', -34, -136, 68, 136, C.terra, C.sageDark, c, 0.6), { sw: 5 })}</g>`;
  return out;
}

export function magazineRack(c: Ctx): string {
  const r = c.rng;
  const base = c.a;
  let out = '';
  // slanted open rattan rack: back tall, front low, with 2 pockets containing rolled magazines/books
  // magazines first
  const mags = [
    { x: -128, w: 86, top: -470, col: C.terra, rot: -4 },
    { x: -26, w: 76, top: -430, col: C.forest, rot: 2 },
    { x: 74, w: 86, top: -460, col: C.indigo, rot: 5 },
    { x: 156, w: 56, top: -390, col: C.mustard, rot: 9 },
  ];
  mags.forEach((m, i) => {
    let s = `<g transform="rotate(${m.rot} ${m.x} 0)">`;
    const d = `M ${m.x - m.w / 2} -120 L ${m.x - m.w / 2 + 2} ${m.top + 8} Q ${m.x - m.w / 2 + 6} ${m.top} ${m.x - m.w / 2 + 16} ${m.top} L ${m.x + m.w / 2 - 12} ${m.top} Q ${m.x + m.w / 2} ${m.top} ${m.x + m.w / 2} ${m.top + 10} L ${m.x + m.w / 2 - 2} -120 Z`;
    let deco = `<path d="${d}" fill="${m.col}"/>`;
    deco += rect(m.x - m.w / 2 + 12, m.top + 24, m.w - 28, 16, lighten(m.col, 0.45), { opacity: 0.85 });
    deco += flower(m.x + 2, m.top + 86, 26, 8, lighten(m.col, 0.5), darken(m.col, 0.2), { rotate: i * 20 });
    deco += rect(m.x - m.w / 2 + 14, m.top + 130, m.w - 34, 8, lighten(m.col, 0.4), { opacity: 0.6 });
    deco += rect(m.x - m.w / 2 + 14, m.top + 150, m.w - 48, 6, lighten(m.col, 0.4), { opacity: 0.5 });
    deco += gloss(`M ${m.x - m.w / 2 + 12} ${m.top + 30} L ${m.x - m.w / 2 + 12} ${m.top + 180}`, '#FFFFFF', 0.25, 8);
    s += shape(d, 'none', deco, { sw: 5 }) + `</g>`;
    out += s;
  });
  // rack: sloping side panels, curved bottom, horizontal braces
  const sideL = 'M -204 -120 C -222 -220 -236 -380 -220 -560 L -176 -560 C -184 -400 -176 -250 -158 -120 Z';
  const sideR = 'M 204 -120 C 222 -220 236 -380 220 -560 L 176 -560 C 184 -400 176 -250 158 -120 Z';
  out += shape(sideL, base, weave(-226, -560, 64, 440, base, r, 24, 0.5), { sw: 5.5 });
  out += shape(sideR, darken(base, 0.06), weave(156, -560, 70, 440, base, r, 24, 0.5), { sw: 5.5 });
  // front pocket rails (two rows) that hold magazines
  const rail = (y: number, h: number, col: string) => {
    let s = shape(`M -196 ${y - h} C -100 ${y - h - 14} 100 ${y - h - 14} 196 ${y - h} L 190 ${y} C 100 ${y + 12} -100 ${y + 12} -190 ${y} Z`, col, weave(-196, y - h, 392, h, col, r, 22, 0.5) + gloss(`M -170 ${y - h + 12} C -80 ${y - h + 2} 80 ${y - h + 2} 170 ${y - h + 12}`, '#FFFFFF', 0.3, 10), { sw: 5.5 });
    // top braid
    s += `<path d="M -196 ${y - h} C -100 ${y - h - 14} 100 ${y - h - 14} 196 ${y - h}" fill="none" stroke="${INK}" stroke-width="20" stroke-linecap="round"/>`;
    s += `<path d="M -196 ${y - h} C -100 ${y - h - 14} 100 ${y - h - 14} 196 ${y - h}" fill="none" stroke="${lighten(col, 0.1)}" stroke-width="12" stroke-linecap="round"/>`;
    s += `<path d="M -192 ${y - h - 2} C -100 ${y - h - 16} 100 ${y - h - 16} 192 ${y - h - 2}" fill="none" stroke="${lighten(col, 0.4)}" stroke-width="4" stroke-dasharray="12 10"/>`;
    return s;
  };
  out += rail(-152, 118, base);
  out += rail(-388, 118, lighten(base, 0.05));
  // top back rail and bottom base
  out += shape('M -212 -560 C -110 -580 110 -580 212 -560 L 208 -534 C 110 -554 -110 -554 -208 -534 Z', base, weave(-212, -580, 424, 46, base, r, 20, 0.5), { sw: 5.5 });
  out += shape('M -176 -6 C -100 10 100 10 176 -6 L 186 14 C 100 30 -100 30 -186 14 Z', darken(base, 0.12), '', { sw: 5.5 });
  return out;
}

export function picnicCaddy(c: Ctx): string {
  const r = c.rng;
  const base = c.a;
  let out = '';
  // bottles/glasses peeking out of compartments
  // bottle 1
  out += shape('M -164 -560 L -142 -560 L -138 -520 C -122 -500 -116 -480 -116 -452 L -116 -330 L -190 -330 L -190 -452 C -190 -480 -184 -500 -168 -520 Z', C.forest, `<rect x="-178" y="-440" width="56" height="70" fill="${C.cream}" stroke="${INK}" stroke-width="4"/><path d="M -160 -410 q 10 -14 20 0" fill="none" stroke="${C.terra}" stroke-width="5" stroke-linecap="round"/>` + gloss('M -178 -450 L -178 -370', '#FFFFFF', 0.3, 9), { sw: 5.5 });
  out += rect(-158, -588, 16, 30, C.kraft, { rx: 4, stroke: INK, sw: 4.5 });
  // rolled napkin/cloth in another compartment
  out += `<g transform="translate(-40 -380)">${shape('M -36 40 C -44 -30 -36 -110 -22 -156 C -8 -164 8 -164 22 -156 C 36 -110 44 -30 36 40 Z', C.cream, pattern('stripes', -40, -160, 80, 200, C.terra, C.sage, c, 0.62), { sw: 5 })}</g>`;
  // glasses / cups
  for (const dx of [62, 140]) {
    out += shape(`M ${dx - 34} -450 L ${dx + 34} -450 L ${dx + 26} -330 L ${dx - 26} -330 Z`, alpha('#DDE6E1', 0.7), gloss(`M ${dx - 20} -440 L ${dx - 16} -345`, '#FFFFFF', 0.7, 8), { sw: 5.5 });
    out += ell(dx, -450, 34, 9, '#F6F1E6', { stroke: INK, sw: 5 });
  }
  // caddy body: rounded rectangular with 4 compartment dividers hinted; diagonal wrapped corners
  const d = 'M -248 -350 C -256 -250 -244 -120 -206 -36 C -120 -20 120 -20 206 -36 C 244 -120 256 -250 248 -350 C 140 -372 -140 -372 -248 -350 Z';
  let deco = `<path d="${d}" fill="${base}"/>`;
  deco += weave(-250, -360, 500, 344, base, r, 26, 0.5);
  // front panel inset with diamond weave + dividers (4 sections)
  deco += `<rect x="-226" y="-336" width="452" height="270" rx="18" fill="${lighten(base, 0.08)}" stroke="${INK}" stroke-width="5"/>`;
  deco += weave(-224, -330, 448, 258, lighten(base, 0.08), r, 24, 0.46);
  for (const dx of [-112, 0, 112]) deco += `<line x1="${dx}" y1="-332" x2="${dx}" y2="-68" stroke="${darken(base, 0.35)}" stroke-width="10" opacity="0.75"/><line x1="${dx - 4}" y1="-332" x2="${dx - 4}" y2="-68" stroke="${lighten(base, 0.4)}" stroke-width="4" opacity="0.6"/>`;
  // diamond motif across center
  for (const dx of [-168, -56, 56, 168]) {
    deco += `<path d="M ${dx} -252 l 34 46 l -34 46 l -34 -46 Z" fill="${lighten(base, 0.12)}" stroke="${darken(base, 0.42)}" stroke-width="6"/>`;
    deco += `<path d="M ${dx} -232 l 16 26 l -16 26 l -16 -26 Z" fill="${base}" stroke="${darken(base, 0.45)}" stroke-width="4"/>`;
  }
  deco += shadeFill('M 80 -370 C 260 -280 262 -110 140 -36 L 280 -36 L 280 -370 Z', darken(base, 0.5), 0.2);
  // corner wraps
  for (const [sx, sy] of [[-226, -336], [226, -336], [-206, -66], [206, -66]] as const) {
    const dx = sx < 0 ? 1 : -1;
    const dy = sy < -150 ? 1 : -1;
    deco += `<path d="M ${sx} ${sy} l ${dx * 64} 0 l 0 ${dy * 54} Z" fill="${darken(base, 0.1)}" stroke="${INK}" stroke-width="5"/>`;
    deco += `<path d="M ${sx + dx * 14} ${sy + dy * 8} l ${dx * 40} 0 l 0 ${dy * 34} Z" fill="none" stroke="${lighten(base, 0.4)}" stroke-width="4" stroke-dasharray="7 7"/>`;
  }
  deco += gloss('M -224 -326 C -232 -220 -228 -130 -206 -64', '#FFFFFF', 0.25, 15);
  out += shape(d, 'none', deco, { sw: 5.5 });
  // top rim braid
  out += `<path d="M -248 -350 C -140 -374 140 -374 248 -350" fill="none" stroke="${INK}" stroke-width="26" stroke-linecap="round"/>`;
  out += `<path d="M -248 -350 C -140 -374 140 -374 248 -350" fill="none" stroke="${base}" stroke-width="16" stroke-linecap="round"/>`;
  out += `<path d="M -244 -354 C -140 -378 140 -378 244 -354" fill="none" stroke="${lighten(base, 0.4)}" stroke-width="5" stroke-dasharray="14 10"/>`;
  // tall arch handle over top
  out += stroke('M -214 -372 C -206 -640 206 -640 214 -372', INK, 38) + stroke('M -214 -372 C -206 -640 206 -640 214 -372', darken(base, 0.08), 25);
  for (let i = 0; i < 11; i++) {
    const t = 0.1 + i * 0.08;
    const x = (1 - t) * (1 - t) * -214 + t * t * 214;
    const y = (1 - t) * (1 - t) * -372 + 2 * (1 - t) * t * -694 + t * t * -372;
    out += `<line x1="${f(x - 13)}" y1="${f(y + 5)}" x2="${f(x + 13)}" y2="${f(y - 5)}" stroke="${C.cream}" stroke-width="6" stroke-linecap="round" opacity="0.8"/>`;
  }
  // small brass plaque
  out += `<rect x="-42" y="-58" width="84" height="30" rx="6" fill="${C.brass}" stroke="${INK}" stroke-width="4"/><path d="M -24 -43 L 24 -43" stroke="${darken(C.brass, 0.4)}" stroke-width="4" opacity="0.7"/>`;
  void C;
  return out;
}

export function hangingCone(c: Ctx): string {
  const r = c.rng;
  const base = c.a;
  let out = '';
  // jute ropes from top (apex/ring)
  for (const d of [-1, 1]) {
    out += stroke(`M 0 -740 C ${d * 36} -660 ${d * 30} -560 ${d * 44} -470`, INK, 12) + stroke(`M 0 -740 C ${d * 36} -660 ${d * 30} -560 ${d * 44} -470`, C.jute, 7);
    out += stroke(`M 0 -740 C ${d * 62} -640 ${d * 130} -560 ${d * 226} -350`, INK, 11) + stroke(`M 0 -740 C ${d * 62} -640 ${d * 130} -560 ${d * 226} -350`, C.jute, 6);
  }
  out += circ(0, -748, 26, 'none', { stroke: INK, sw: 22 }) + circ(0, -748, 26, 'none', { stroke: C.woodLight, sw: 12 });
  // trailing plant & pot inside cone: plant foliage spilling down sides
  out += `<g transform="translate(0 -476)">`;
  const stems: Array<[number, number, number]> = [[-1, 1, 260], [1, 1.06, 230], [-1, 0.6, 180], [1, 0.6, 300], [0, 1.1, 130]];
  stems.forEach(([dir, sc, len], i) => {
    const ex = dir * len * 1.34 * sc;
    const ey = len * 0.55 * sc + 150;
    out += stroke(`M 0 0 Q ${dir * 40} ${-60 * sc} ${ex * 0.6} ${ey * 0.36} Q ${ex * 0.96} ${ey * 0.7} ${ex} ${ey}`, darken(C.moss, 0.25), 6);
    for (let k = 1; k <= 5; k++) {
      const t = k / 5.4;
      const px = ex * (t * t * 0.8 + t * 0.2);
      const py = ey * t * t;
      out += `<path d="${leafPath(px, py, 70 * sc, 26 * sc, dir > 0 ? 0.5 + k * 0.3 : Math.PI - 0.5 - k * 0.3)}" fill="${i % 2 ? C.sageDark : C.sage}" stroke="${darken(C.moss, 0.3)}" stroke-width="4"/>`;
      out += `<path d="M ${f(px)} ${f(py)} l ${f(dir * 42 * sc)} ${f(20 * sc)}" stroke="${lighten(C.sage, 0.35)}" stroke-width="3" opacity="0.8"/>`;
    }
  });
  // main upright leaves
  for (let i = 0; i < 5; i++) {
    const a = -1.57 + (i - 2) * 0.42;
    out += `<path d="${leafPath(0, -10, 216 - Math.abs(i - 2) * 26, 72, a)}" fill="${i % 2 ? C.forestMid : C.sageDark}" stroke="${darken(C.moss, 0.3)}" stroke-width="4.5"/>`;
    out += `<path d="M 0 -10 l ${f(Math.cos(a) * 190)} ${f(Math.sin(a) * 190)}" stroke="${lighten(C.sage, 0.3)}" stroke-width="4" opacity="0.75"/>`;
  }
  out += `</g>`;
  // cone body from y=-470 to y=0
  const d = 'M -236 -330 C -210 -190 -130 -70 -30 0 C -16 12 16 12 30 0 C 130 -70 210 -190 236 -330 C 150 -372 -150 -372 -236 -330 Z';
  let deco = `<path d="${d}" fill="${base}"/>`;
  deco += weave(-240, -360, 480, 370, base, r, 25, 0.5);
  deco += shadeFill('M 70 -366 C 230 -250 160 -90 10 10 L 280 10 L 280 -366 Z', darken(base, 0.5), 0.22);
  // openwork diagonal ribs
  for (let k = -2; k <= 2; k++) {
    deco += `<path d="M ${k * 64 - 30} -344 C ${k * 50} -220 ${k * 26} -110 ${k * 8} -8" fill="none" stroke="${darken(base, 0.38)}" stroke-width="11" opacity="0.5"/>`;
    deco += `<path d="M ${k * 64 - 24} -344 C ${k * 50 - 24} -220 ${k * 26 - 24} -110 ${k * 8 - 24} -8" fill="none" stroke="${lighten(base, 0.38)}" stroke-width="5" opacity="0.65"/>`;
  }
  // rolled top rim
  deco += `<path d="M -240 -330 C -150 -376 150 -376 240 -330" fill="none" stroke="${INK}" stroke-width="30" stroke-linecap="round"/>`;
  deco += `<path d="M -240 -330 C -150 -376 150 -376 240 -330" fill="none" stroke="${base}" stroke-width="19" stroke-linecap="round"/>`;
  deco += `<path d="M -236 -334 C -150 -380 150 -380 236 -334" fill="none" stroke="${lighten(base, 0.4)}" stroke-width="6" stroke-dasharray="16 12"/>`;
  deco += gloss('M -206 -304 C -184 -214 -138 -134 -86 -76', '#FFFFFF', 0.25, 15);
  out += shape(d, 'none', deco, { sw: 5.5 });
  // tassel at bottom
  out += circ(0, 16, 16, C.woodLight, { stroke: INK, sw: 5 });
  out += `<path d="M -14 30 L -26 118 L 26 118 L 14 30 Z" fill="${C.cream}" stroke="${INK}" stroke-width="5"/>`;
  for (let i = -2; i <= 2; i++) out += `<line x1="${i * 6}" y1="46" x2="${i * 9}" y2="114" stroke="${darken(C.cream, 0.3)}" stroke-width="3.5" opacity="0.6"/>`;
  return out;
}

export function caneServingTray(c: Ctx, o: { contents?: 'tea' | 'none' } = {}): string {
  const r = c.rng;
  const base = c.a;
  let out = '';
  // rectangular woven tray in slight perspective. Top face spans y -70..20, back edge -70, front -14.
  // handles arches at left/right
  for (const dir of [-1, 1]) {
    const x = dir * 286;
    out += stroke(`M ${x} -44 C ${x + dir * 62} -60 ${x + dir * 62} -8 ${x} 8`, INK, 30) + stroke(`M ${x} -44 C ${x + dir * 62} -60 ${x + dir * 62} -8 ${x} 8`, darken(base, 0.1), 19);
  }
  // outer body front lip
  out += shape('M -270 -26 C -120 -8 120 -8 270 -26 L 264 22 C 120 42 -120 42 -264 22 Z', darken(base, 0.1), weave(-270, -26, 540, 62, base, r, 22, 0.5) + gloss('M -230 -6 C -110 8 110 8 230 -6', '#FFFFFF', 0.26, 10), { sw: 5.5 });
  // top face
  const top = 'M -286 -54 C -180 -76 -90 -80 0 -80 C 90 -80 180 -76 286 -54 L 270 -26 C 120 -8 -120 -8 -270 -26 Z';
  let deco = `<path d="${top}" fill="${lighten(base, 0.06)}"/>`;
  deco += weave(-286, -84, 572, 70, lighten(base, 0.06), r, 22, 0.48);
  // inner recessed base
  deco += `<path d="M -246 -52 C -120 -68 120 -68 246 -52 L 234 -32 C 110 -20 -110 -20 -234 -32 Z" fill="${darken(base, 0.12)}" stroke="${INK}" stroke-width="5"/>`;
  deco += `<path d="M -238 -50 C -110 -64 110 -64 238 -50 L 228 -35 C 110 -24 -110 -24 -228 -35 Z" fill="${base}" stroke="${darken(base, 0.35)}" stroke-width="3.5"/>`;
  // rim braid around top face
  deco += `<path d="M -286 -54 C -180 -80 180 -80 286 -54" fill="none" stroke="${INK}" stroke-width="26" stroke-linecap="round"/>`;
  deco += `<path d="M -286 -54 C -180 -80 180 -80 286 -54" fill="none" stroke="${base}" stroke-width="16" stroke-linecap="round"/>`;
  deco += `<path d="M -282 -58 C -180 -84 180 -84 282 -58" fill="none" stroke="${lighten(base, 0.4)}" stroke-width="5" stroke-dasharray="16 12"/>`;
  out += shape(top, 'none', deco, { sw: 5.5 });
  // wrapped corners: darker lashings at 4 corners
  for (const [sx, sy] of [[-276, -32], [276, -32], [-264, -16], [264, -16]] as const) {
    out += `<path d="M ${sx} ${sy - 16} l ${sx < 0 ? 26 : -26} 4 l ${sx < 0 ? -8 : 8} 28 l ${sx < 0 ? -24 : 24} -5 Z" fill="${darken(base, 0.25)}" stroke="${INK}" stroke-width="4.5"/>`;
  }
  if (o.contents === 'tea') {
    // teapot + two cups
    out += `<g transform="translate(-72 -84)">${shape('M -70 0 C -88 -30 -84 -96 -56 -118 C -30 -134 30 -134 56 -118 C 84 -96 88 -30 70 0 C 30 10 -30 10 -70 0 Z', C.terra, `<path d="M -66 -64 C -30 -80 30 -80 66 -64 L 64 -20 C 30 -8 -30 -8 -64 -20 Z" fill="${lighten(C.terra, 0.35)}" opacity="0.85"/>` + pattern('buti', -60, -62, 120, 44, C.cream, C.terraDark, c, 0.46) + shadeFill('M 20 -136 C 90 -100 90 -30 40 8 L 100 8 L 100 -136 Z', darken(C.terra, 0.5), 0.22) + gloss('M -50 -100 C -62 -80 -64 -50 -56 -30', '#FFFFFF', 0.32, 10), { sw: 5.5 })}${stroke('M 64 -92 C 120 -96 122 -34 66 -34', INK, 20) + stroke('M 64 -92 C 120 -96 122 -34 66 -34', C.terra, 11)}${shape('M -58 -124 C -58 -154 58 -154 58 -124 C 30 -112 -30 -112 -58 -124 Z', darken(C.terra, 0.1), '', { sw: 5 })}${circ(0, -148, 13, C.terraDark, { stroke: INK, sw: 5 })}${shape('M -66 -88 C -108 -96 -140 -112 -166 -128 C -148 -100 -130 -76 -62 -60 Z', C.terra, '', { sw: 5 })}</g>`;
    for (const dx of [112, 196]) {
      out += `<g transform="translate(${dx} -102)">${shape('M -34 0 C -42 -20 -40 -56 -30 -74 L 30 -74 C 40 -56 42 -20 34 0 C 12 8 -12 8 -34 0 Z', C.cream, pattern('stripes', -40, -78, 80, 86, C.terra, C.sageDark, c, 0.6) + gloss('M -22 -66 C -28 -48 -28 -28 -22 -12', '#FFFFFF', 0.4, 8), { sw: 5 })}${ell(0, -74, 32, 9, C.terraDark, { stroke: INK, sw: 4.5 })}</g>`;
    }
  }
  return out;
}

export function spiralCoasters(c: Ctx): string {
  const r = c.rng;
  const base = c.a;
  let out = '';
  const n = 6;
  // stack of coiled coasters slightly fanned
  for (let i = n - 1; i >= 0; i--) {
    const off = (i - (n - 1) / 2) * 10;
    const cx = off * 1.6;
    const cy = -104 - i * 14 + (i === 0 ? -8 : 0);
    const R = 156;
    const col = i === 0 ? lighten(base, 0.1) : mix(base, darken(base, 0.1), (i % 2) * 0.5);
    // side thickness
    out += shape(`M ${cx - R} ${cy} L ${cx - R} ${cy + 22} A ${R} ${R * 0.4} 0 0 0 ${cx + R} ${cy + 22} L ${cx + R} ${cy} A ${R} ${R * 0.4} 0 0 1 ${cx - R} ${cy} Z`, darken(col, 0.18), '', { sw: 5.5 });
    // top ellipse
    let deco = '';
    for (let k = 1; k <= 9; k++) {
      const rr = (R - 8) * (k / 9.4);
      deco += `<ellipse cx="${cx}" cy="${cy}" rx="${f(rr)}" ry="${f(rr * 0.4)}" fill="none" stroke="${k % 2 ? lighten(col, 0.32) : darken(col, 0.38)}" stroke-width="${k === 1 ? 7 : 5}" opacity="0.75"/>`;
    }
    // spiral seam
    const pts: string[] = [];
    for (let t = 0; t <= 1; t += 0.02) {
      const a = t * Math.PI * 2 * 3.1 + i;
      const rr = (R - 22) * t + 10;
      pts.push(`${f(cx + Math.cos(a) * rr)} ${f(cy + Math.sin(a) * rr * 0.4)}`);
    }
    deco += `<path d="M ${pts.join(' L ')}" fill="none" stroke="${darken(col, 0.42)}" stroke-width="6" opacity="0.6" stroke-linecap="round"/>`;
    if (i === 0) {
      // stitched star / flower at center
      deco += flower(cx, cy, 44, 10, lighten(col, 0.24), darken(col, 0.2), { rotate: 8 });
      deco += dotsScatter(cx - R + 12, cy - 22, R * 2 - 24, 44, 16, darken(col, 0.35), 2, 4, r, 0.55);
    }
    out += `<g clip-path="url(#co${i})"><clipPath id="co${i}"><ellipse cx="${cx}" cy="${cy}" rx="${R}" ry="${R * 0.4}"/></clipPath><ellipse cx="${cx}" cy="${cy}" rx="${R}" ry="${R * 0.4}" fill="${col}"/>${deco}</g>`;
    out += `<ellipse cx="${cx}" cy="${cy}" rx="${R}" ry="${R * 0.4}" fill="none" stroke="${INK}" stroke-width="5.5"/>`;
  }
  // jute tie wrapped around
  out += stroke('M -158 -142 C -60 -160 60 -160 158 -142', INK, 16) + stroke('M -158 -142 C -60 -160 60 -160 158 -142', C.jute, 9);
  out += stroke('M 0 -150 C 26 -190 66 -178 52 -150 C 42 -136 14 -140 0 -150 C -22 -182 -64 -170 -48 -144 C -36 -128 -10 -138 0 -150', INK, 14) + stroke('M 0 -150 C 26 -190 66 -178 52 -150 C 42 -136 14 -140 0 -150 C -22 -182 -64 -170 -48 -144 C -36 -128 -10 -138 0 -150', C.jute, 7.5);
  return out;
}
