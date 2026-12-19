/**
 * Brass & metalwork drawers: spun, cast, hammered and engraved pieces with
 * warm specular highlights and antique patina.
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
  stripesH,
  stripesV,
  stroke,
  type Rng,
} from './core';
import type { Ctx } from './types';
import { diyaSet } from './vessels';

const B = C.brass;
const BL = C.brassLight;
const BD = C.brassDark;
const HI = '#FFF3D0';

function hammered(x: number, y: number, w: number, h: number, r: Rng, n = 26, col = BD, hi = BL, op = 0.45): string {
  let s = '';
  for (let i = 0; i < n; i++) {
    const px = r.range(x, x + w);
    const py = r.range(y, y + h);
    const rad = r.range(7, 15);
    s += `<ellipse cx="${f(px)}" cy="${f(py)}" rx="${f(rad)}" ry="${f(rad * 0.72)}" fill="${col}" opacity="${f(op * 0.55)}"/>`;
    s += `<path d="M ${f(px - rad * 0.7)} ${f(py - rad * 0.2)} Q ${f(px)} ${f(py - rad * 0.66)} ${f(px + rad * 0.7)} ${f(py - rad * 0.1)}" fill="none" stroke="${hi}" stroke-width="3" opacity="${op}" stroke-linecap="round"/>`;
  }
  return s;
}

export function tableLamp(c: Ctx): string {
  const r = c.rng;
  let out = '';
  // pleated cotton shade (wide empire shade)
  const sy0 = -600;
  const sy1 = -376;
  const shade = `M -128 ${sy0} L 128 ${sy0} C 190 ${sy0 + 60} 220 ${sy1 - 60} 234 ${sy1} C 140 ${sy1 + 34} -140 ${sy1 + 34} -234 ${sy1} C -220 ${sy1 - 60} -190 ${sy0 + 60} -128 ${sy0} Z`;
  let sdec = `<path d="${shade}" fill="${C.cream}"/>`;
  for (let i = 0; i <= 16; i++) {
    const t = i / 16;
    const topX = -126 + t * 252;
    const botX = -228 + t * 456;
    const col = i % 2 ? darken(C.cream, 0.14) : lighten(C.cream, 0.2);
    sdec += `<path d="M ${f(topX)} ${sy0} C ${f(topX + (botX - topX) * 0.5)} ${sy0 + 90} ${f(topX + (botX - topX) * 0.86)} ${sy1 - 60} ${f(botX)} ${sy1 + 6}" fill="none" stroke="${col}" stroke-width="${i % 2 ? 15 : 9}" opacity="0.8" stroke-linecap="round"/>`;
  }
  sdec += `<path d="M -130 ${sy0 + 4} C -60 ${sy0 + 16} 60 ${sy0 + 16} 130 ${sy0 + 4}" fill="none" stroke="${C.terra}" stroke-width="8" stroke-linecap="round"/>`;
  sdec += `<path d="M -234 ${sy1} C -140 ${sy1 + 34} 140 ${sy1 + 34} 234 ${sy1}" fill="none" stroke="${INK}" stroke-width="20" stroke-linecap="round"/>`;
  sdec += `<path d="M -234 ${sy1} C -140 ${sy1 + 34} 140 ${sy1 + 34} 234 ${sy1}" fill="none" stroke="${B}" stroke-width="12" stroke-linecap="round"/>`;
  sdec += `<path d="M -232 ${sy1 - 6} C -140 ${sy1 + 26} 140 ${sy1 + 26} 232 ${sy1 - 6}" fill="none" stroke="${HI}" stroke-width="4" stroke-dasharray="3 10" stroke-linecap="round" opacity="0.8"/>`;
  // warm pool of light under shade
  sdec += `<ellipse cx="0" cy="${sy1 + 2}" rx="190" ry="18" fill="${C.honey}" opacity="0.5"/>`;
  sdec += gloss(`M -150 ${sy0 + 22} C -176 ${sy0 + 70} -198 ${sy1 - 70} -212 ${sy1 - 26}`, '#FFFFFF', 0.28, 14);
  out += shape(shade, 'none', sdec, { sw: 5.5 });
  // finial
  out += stroke('M 0 -604 L 0 -644', INK, 16) + stroke('M 0 -604 L 0 -644', B, 9) + circ(0, -660, 20, B, gloss('M -12 -670 a 14 14 0 0 1 16 -4', HI, 0.8, 5), { stroke: INK, sw: 5.5 });
  // brass stem: slender turned column with bulb + knop
  const stem = 'M -26 -376 L -22 -330 C -54 -306 -62 -270 -42 -240 C -58 -214 -52 -186 -26 -170 L -20 -84 C -22 -52 -70 -36 -118 -12 L -118 0 C -50 14 50 14 118 0 L 118 -12 C 70 -36 22 -52 20 -84 L 26 -170 C 52 -186 58 -214 42 -240 C 62 -270 54 -306 22 -330 L 26 -376 Z';
  let stdec = `<path d="${stem}" fill="${B}"/>`;
  stdec += stripesH(-80, -320, 160, 300, 26, BD, 5, 0.35);
  stdec += shadeFill('M 10 -380 C 70 -300 68 -200 30 0 L 140 0 L 140 -380 Z', '#2A1A0A', 0.32);
  stdec += gloss('M -24 -360 L -36 -250 C -42 -220 -34 -190 -18 -172 L -14 -100', HI, 0.8, 10);
  stdec += gloss('M -84 -22 C -50 -34 -24 -44 -14 -64', HI, 0.75, 8);
  stdec += `<ellipse cx="0" cy="-240" rx="52" ry="10" fill="none" stroke="${BD}" stroke-width="4" opacity="0.6"/>`;
  stdec += `<ellipse cx="0" cy="-8" rx="118" ry="16" fill="none" stroke="${BD}" stroke-width="4" opacity="0.4"/>`;
  out += shape(stem, 'none', stdec, { sw: 5.5 });
  out += dotsGrid(-100, -22, 200, 22, 22, lighten(B, 0.25), 3, 0.6, true);
  // pull chain
  out += stroke('M 34 -236 C 48 -214 34 -196 40 -166', BD, 5, { dash: '2 7' }) + circ(40, -156, 9, B, { stroke: INK, sw: 4 });
  void r;
  return out;
}

export function hammeredBowl(c: Ctx): string {
  const r = c.rng;
  const rimY = -208;
  const R = 250;
  let out = '';
  // foot ring
  out += shape('M -96 0 C -90 -16 -60 -28 0 -28 C 60 -28 90 -16 96 0 C 50 12 -50 12 -96 0 Z', darken(B, 0.2), hammered(-86, -26, 172, 26, r, 8, BD, BL, 0.4), { sw: 5.5 });
  // bowl body
  const d = `M -${R} ${rimY} C -${R + 6} ${rimY + 90} -154 ${rimY + 164} -84 ${rimY + 180} L 84 ${rimY + 180} C 154 ${rimY + 164} ${R + 6} ${rimY + 90} ${R} ${rimY} Z`;
  let deco = `<path d="${d}" fill="${B}"/>`;
  deco += hammered(-R + 14, rimY + 20, R * 2 - 28, 154, r, 46, BD, BL, 0.55);
  deco += shadeFill(`M 80 ${rimY - 10} C 252 ${rimY + 44} 236 ${rimY + 150} 104 ${rimY + 182} L 300 ${rimY + 182} L 300 ${rimY - 10} Z`, '#2A1A0A', 0.34);
  deco += gloss(`M -218 ${rimY + 32} C -210 ${rimY + 84} -178 ${rimY + 128} -130 ${rimY + 152}`, HI, 0.85, 16);
  deco += gloss(`M -236 ${rimY + 10} C -236 ${rimY + 30} -230 ${rimY + 48} -222 ${rimY + 62}`, HI, 0.6, 9);
  out += shape(d, 'none', deco, { sw: 5.5 });
  // rolled rim
  out += ell(0, rimY, R, 50, lighten(B, 0.04), `<ellipse cx="0" cy="${rimY}" rx="${R - 16}" ry="38" fill="none" stroke="${HI}" stroke-width="5" opacity="0.75"/>` + dotsGrid(-R + 26, rimY - 30, R * 2 - 52, 60, 24, BD, 3.4, 0.6, true), { stroke: INK, sw: 5.5 });
  out += ell(0, rimY + 6, R - 26, 34, BD, '', { stroke: INK, sw: 4.5 });
  out += ell(0, rimY + 14, R - 46, 24, darken(B, 0.34), `<ellipse cx="0" cy="${rimY + 14}" rx="${R - 84}" ry="12" fill="none" stroke="${HI}" stroke-width="4" opacity="0.35"/>`, { opacity: 0.9 });
  return out;
}

export function templeBell(c: Ctx): string {
  const r = c.rng;
  const base = c.a;
  let out = '';
  // wooden bracket stand
  out += shape('M -228 0 L -228 -18 L 228 -18 L 228 0 C 120 10 -120 10 -228 0 Z', base, `<path d="M -210 -8 C -100 0 100 0 210 -8" fill="none" stroke="${lighten(base, 0.35)}" stroke-width="4" opacity="0.5"/>`, { sw: 5.5 });
  out += shape('M -204 -18 L -196 -522 C -196 -544 -176 -552 -158 -552 L -142 -552 C -128 -552 -118 -542 -118 -524 L -126 -18 Z', base, `<path d="M -180 -60 L -172 -500 M -150 -60 L -144 -500" stroke="${darken(base, 0.4)}" stroke-width="4" opacity="0.35"/>` + shadeFill('M -146 -552 C -100 -400 -100 -100 -138 -18 L -80 -18 L -80 -552 Z', darken(base, 0.5), 0.22), { sw: 5.5 });
  // decorative bracket arm & brass finial
  out += shape('M -130 -510 C -90 -548 -20 -566 30 -562 L 30 -512 C -20 -514 -76 -504 -118 -472 Z', base, '', { sw: 5.5 });
  out += shape('M -196 -540 C -200 -574 -170 -592 -158 -598 C -160 -574 -170 -552 -178 -536 Z', base, '', { sw: 5 });
  // hanging chain
  out += stroke('M 6 -560 L 6 -404', INK, 14) + stroke('M 6 -560 L 6 -404', B, 8, { dash: '10 4' });
  for (let y = -548; y < -420; y += 22) out += `<ellipse cx="6" cy="${y}" rx="8" ry="13" fill="none" stroke="${B}" stroke-width="5"/>`;
  // bell silhouette (garuda/temple bell with flared lip)
  const cy = -404;
  const bell = `M -24 ${cy} C -44 ${cy - 8} -60 ${cy + 4} -62 ${cy + 18} C -66 ${cy + 40} -80 ${cy + 50} -92 ${cy + 64} C -126 ${cy + 96} -140 ${cy + 156} -148 ${cy + 222} C -156 ${cy + 268} -186 ${cy + 284} -204 ${cy + 300} C -140 ${cy + 326} 152 ${cy + 326} 216 ${cy + 300} C 198 ${cy + 284} 168 ${cy + 268} 160 ${cy + 222} C 152 ${cy + 156} 138 ${cy + 96} 104 ${cy + 64} C 92 ${cy + 50} 78 ${cy + 40} 74 ${cy + 18} C 72 ${cy + 4} 56 ${cy - 8} 36 ${cy} C 20 ${cy + 12} -8 ${cy + 12} -24 ${cy} Z`;
  let bdec = `<path d="${bell}" fill="${B}"/>`;
  // bands & motifs
  bdec += `<path d="M -112 ${cy + 118} C -50 ${cy + 140} 60 ${cy + 140} 122 ${cy + 118}" fill="none" stroke="${BD}" stroke-width="9" opacity="0.7"/>`;
  bdec += `<path d="M -114 ${cy + 128} C -50 ${cy + 150} 60 ${cy + 150} 124 ${cy + 128}" fill="none" stroke="${HI}" stroke-width="4" opacity="0.75"/>`;
  bdec += `<path d="M -152 ${cy + 236} C -80 ${cy + 262} 92 ${cy + 262} 164 ${cy + 236}" fill="none" stroke="${BD}" stroke-width="12" opacity="0.75"/>`;
  bdec += `<path d="M -153 ${cy + 246} C -80 ${cy + 272} 92 ${cy + 272} 165 ${cy + 246}" fill="none" stroke="${HI}" stroke-width="5" opacity="0.8"/>`;
  // engraved floral band
  for (let i = -2; i <= 2; i++) {
    const px = i * 48;
    const py = cy + 184 - Math.abs(i) * 5;
    bdec += flower(px, py, 24, 8, BD, BL, { rotate: i * 14, opacity: 0.85 });
  }
  bdec += dotsGrid(-118, cy + 86, 240, 20, 22, BD, 3.4, 0.6, true);
  // lotus petal lip
  for (let i = 0; i < 7; i++) {
    const px = -168 + i * 56;
    bdec += `<path d="M ${px - 22} ${cy + 280} Q ${px} ${cy + 252} ${px + 22} ${cy + 280} Q ${px} ${cy + 300} ${px - 22} ${cy + 280} Z" fill="${BD}" opacity="0.6"/>`;
  }
  bdec += shadeFill(`M 40 ${cy} C 160 ${cy + 90} 186 ${cy + 250} 110 ${cy + 330} L 280 ${cy + 330} L 280 ${cy} Z`, '#2A1A0A', 0.32);
  bdec += gloss(`M -100 ${cy + 92} C -124 ${cy + 146} -136 ${cy + 206} -152 ${cy + 260}`, HI, 0.85, 15);
  bdec += gloss(`M -74 ${cy + 64} C -86 ${cy + 42} -82 ${cy + 24} -70 ${cy + 18}`, HI, 0.7, 9);
  out += shape(bell, 'none', bdec, { sw: 5.5 });
  // clapper + cord + tassel
  out += circ(6, cy + 326, 25, BD, gloss('M -2 316 a 14 14 0 0 1 14 -4', HI, 0.7, 5), { stroke: INK, sw: 5.5 });
  out += stroke(`M 6 ${cy + 350} C 14 ${cy + 400} -6 ${cy + 430} 4 ${cy + 474}`, INK, 18) + stroke(`M 6 ${cy + 350} C 14 ${cy + 400} -6 ${cy + 430} 4 ${cy + 474}`, C.terra, 11);
  out += shape(`M -8 ${cy + 474} L 16 ${cy + 474} L 34 ${cy + 560} C 14 ${cy + 572} -16 ${cy + 572} -30 ${cy + 560} Z`, C.terra, stripesV(-24, cy + 486, 52, 76, 8, darken(C.terra, 0.3), 2.4, 0.6), { sw: 5 });
  out += circ(4, cy + 470, 14, B, { stroke: INK, sw: 5 });
  void r;
  return out;
}

export function brassUrli(c: Ctx): string {
  const r = c.rng;
  const base = c.a;
  let out = '';
  // wooden base ring
  out += shape('M -214 0 C -220 -20 -140 -34 0 -34 C 140 -34 220 -20 214 0 C 140 14 -140 14 -214 0 Z', base, `<path d="M -184 -12 C -100 -2 100 -2 184 -12" fill="none" stroke="${lighten(base, 0.35)}" stroke-width="4" opacity="0.5"/>`, { sw: 5.5 });
  const rimY = -138;
  // shallow wide urli bowl
  const d = `M -308 ${rimY} C -292 ${rimY + 74} -176 ${rimY + 118} 0 ${rimY + 122} C 176 ${rimY + 118} 292 ${rimY + 74} 308 ${rimY} C 200 ${rimY + 44} -200 ${rimY + 44} -308 ${rimY} Z`;
  let deco = `<path d="${d}" fill="${B}"/>`;
  deco += hammered(-280, rimY + 34, 560, 78, r, 34, BD, BL, 0.5);
  deco += shadeFill(`M 100 ${rimY} C 280 ${rimY + 30} 260 ${rimY + 100} 100 ${rimY + 122} L 330 ${rimY + 126} L 330 ${rimY} Z`, '#2A1A0A', 0.34);
  deco += gloss(`M -262 ${rimY + 24} C -236 ${rimY + 56} -190 ${rimY + 76} -140 ${rimY + 88}`, HI, 0.85, 14);
  // engraved border petals along body
  for (let i = 0; i < 11; i++) {
    const t = (i + 0.5) / 11;
    const x = -270 + t * 540;
    const y = rimY + 26 + Math.sin(t * Math.PI) * 76;
    deco += `<path d="M ${f(x - 20)} ${f(y)} Q ${f(x)} ${f(y - 22)} ${f(x + 20)} ${f(y)}" fill="none" stroke="${BD}" stroke-width="5" opacity="0.65"/>`;
  }
  out += shape(d, 'none', deco, { sw: 5.5 });
  // inner water surface
  out += ell(0, rimY + 2, 290, 58, BD, '', { stroke: INK, sw: 5 });
  out += ell(0, rimY + 6, 270, 48, '#5E7E86', `<ellipse cx="-60" cy="${rimY - 2}" rx="150" ry="18" fill="#FFFFFF" opacity="0.18"/>`, { stroke: INK, sw: 4 });
  // floating flowers & tea lights
  const flowers = [[-170, rimY + 10, C.rose, C.madder], [-72, rimY - 12, C.cream, C.ochre], [34, rimY + 14, C.madder, C.ochre], [132, rimY - 8, C.rose, C.madder], [208, rimY + 14, C.cream, C.ochre]];
  flowers.forEach(([fx, fy, col, cen], i) => {
    out += ell(fx, fy + 16, 64, 14, C.moss, { stroke: INK, sw: 4 });
    out += `<g transform="translate(0 0)">${flower(fx, fy, 42, 8, col, cen, { rotate: i * 19, stroke: INK, sw: 3.6 })}</g>`;
    out += dotsGrid(fx - 26, fy - 16, 52, 34, 12, cen, 2.2, 0.8, true);
  });
  // two tea lights (small brass cups with flames)
  for (const dx of [-124, 86]) {
    out += ell(dx, rimY + 2, 26, 10, BD, { stroke: INK, sw: 4 }) + ell(dx, rimY + 2, 18, 6, C.amber);
    out += `<path d="M ${dx} ${rimY - 40} C ${dx - 15} ${rimY - 18} ${dx - 9} ${rimY - 2} ${dx} ${rimY + 2} C ${dx + 9} ${rimY - 2} ${dx + 15} ${rimY - 18} ${dx} ${rimY - 40} Z" fill="${C.ochre}" stroke="${INK}" stroke-width="4"/><path d="M ${dx} ${rimY - 26} C ${dx - 6} ${rimY - 14} ${dx - 4} ${rimY - 4} ${dx} ${rimY} C ${dx + 4} ${rimY - 4} ${dx + 6} ${rimY - 14} ${dx} ${rimY - 26} Z" fill="#FFF0B8"/>`;
  }
  // rim front edge
  out += `<path d="M -308 ${rimY} C -200 ${rimY + 46} 200 ${rimY + 46} 308 ${rimY}" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>`;
  out += `<path d="M -302 ${rimY - 4} C -200 ${rimY + 38} 200 ${rimY + 38} 302 ${rimY - 4}" fill="none" stroke="${HI}" stroke-width="5" stroke-linecap="round" opacity="0.85"/>`;
  return out;
}

export function engravedTray(c: Ctx): string {
  const cy = -330;
  const R = 252;
  let out = '';
  // easel stand behind
  out += stroke('M 0 -18 L 0 12', INK, 18) + stroke('M 0 -18 L 0 12', BD, 10);
  out += stroke('M -130 -54 L -150 14 M 130 -54 L 150 14', INK, 20) + stroke('M -130 -54 L -150 14 M 130 -54 L 150 14', BD, 11);
  out += shape('M -146 -74 L 146 -74 L 146 -52 L -146 -52 Z', BD, '', { sw: 5.5 });
  // tray rim
  out += `<circle cx="0" cy="${cy}" r="${R}" fill="${BD}" stroke="${INK}" stroke-width="5.5"/>`;
  // scalloped rim edge (subtle lobes)
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    out += circ(Math.cos(a) * R, cy + Math.sin(a) * R, 13, B, { stroke: INK, sw: 4 });
  }
  out += `<circle cx="0" cy="${cy}" r="${R - 14}" fill="${B}" stroke="${INK}" stroke-width="5"/>`;
  out += `<circle cx="0" cy="${cy}" r="${R - 28}" fill="none" stroke="${BD}" stroke-width="6" opacity="0.75"/>`;
  out += `<circle cx="0" cy="${cy}" r="${R - 68}" fill="none" stroke="${BD}" stroke-width="7" opacity="0.8"/>`;
  out += `<circle cx="0" cy="${cy}" r="${R - 78}" fill="none" stroke="${HI}" stroke-width="3.5" opacity="0.65"/>`;
  // engraved lotus border between R-68 and R-28
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const px = Math.cos(a) * (R - 48);
    const py = cy + Math.sin(a) * (R - 48);
    out += `<g transform="translate(${f(px)} ${f(py)}) rotate(${f((a * 180) / Math.PI + 90)})"><path d="M 0 -24 C 12 -14 14 4 0 20 C -14 4 -12 -14 0 -24 Z" fill="${BD}" opacity="0.82"/><path d="M 0 -16 L 0 10" stroke="${HI}" stroke-width="3" opacity="0.65"/></g>`;
    out += circ(Math.cos(a + 0.17) * (R - 48), cy + Math.sin(a + 0.17) * (R - 48), 4.4, BD, { opacity: 0.7 });
  }
  // engraved central lotus medallion + rings
  out += flower(0, cy, 122, 16, BD, B, { rotate: 8, opacity: 0.85 });
  out += flower(0, cy, 90, 12, lighten(B, 0.12), BD, { rotate: 20 });
  out += flower(0, cy, 54, 8, BD, B, { rotate: 6 });
  out += circ(0, cy, 22, B, { stroke: BD, sw: 6 }) + dotsGrid(-16, cy - 16, 32, 32, 11, BD, 2.4, 0.8, true);
  // hammered texture on ground
  out += dotsScatter(-170, cy - 170, 340, 340, 30, BD, 1.6, 4.4, c.rng, 0.35);
  // shadows/sheen
  out += `<path d="M -204 ${cy - 84} A 222 222 0 0 1 -40 ${cy - 216}" fill="none" stroke="${HI}" stroke-width="12" stroke-linecap="round" opacity="0.55"/>`;
  out += `<path d="M 150 ${cy + 96} A 210 210 0 0 0 206 ${cy + 30}" fill="none" stroke="#2A1A0A" stroke-width="16" stroke-linecap="round" opacity="0.22"/>`;
  // engraved inscription line near bottom
  out += `<path d="M -70 ${cy + R - 48} Q -30 ${cy + R - 58} 0 ${cy + R - 48} Q 30 ${cy + R - 58} 70 ${cy + R - 48}" fill="none" stroke="${BD}" stroke-width="4" opacity="0.7"/>`;
  return out;
}

export function planterOnStand(c: Ctx): string {
  const r = c.rng;
  let out = '';
  // iron stand: four legs + two rings
  const iron = '#3B3833';
  out += stroke('M -158 0 L -112 -150 M 158 0 L 112 -150 M -56 6 L -44 -150 M 56 6 L 44 -150', INK, 26) + stroke('M -158 0 L -112 -150 M 158 0 L 112 -150 M -56 6 L -44 -150 M 56 6 L 44 -150', iron, 15);
  out += circ(-158, 6, 10, iron, { stroke: INK, sw: 5 }) + circ(158, 6, 10, iron, { stroke: INK, sw: 5 }) + circ(-56, 10, 9, iron, { stroke: INK, sw: 5 }) + circ(56, 10, 9, iron, { stroke: INK, sw: 5 });
  out += ell(0, -160, 150, 30, 'none', { stroke: INK, sw: 22 }) + ell(0, -160, 150, 30, 'none', { stroke: iron, sw: 12 });
  out += stroke('M -132 -54 C -60 -30 60 -30 132 -54', INK, 18) + stroke('M -132 -54 C -60 -30 60 -30 132 -54', iron, 10);
  // plant foliage behind
  const leaves = [-2, -1, 0, 1, 2];
  leaves.forEach((i, k) => {
    const a = -1.57 + i * 0.42;
    const len = 310 - Math.abs(i) * 40;
    const tx = Math.cos(a) * len;
    const ty = -470 + Math.sin(a) * len;
    out += stroke(`M 0 -462 Q ${tx * 0.24} ${ty * 0.8} ${tx} ${ty}`, darken(C.moss, 0.25), 6);
    out += `<path d="${leafPath(tx * 0.76, ty * 0.82, 150 - Math.abs(i) * 14, 58, a + (k % 2 ? 0.35 : -0.3))}" fill="${k % 2 ? C.forestMid : C.sageDark}" stroke="${darken(C.moss, 0.3)}" stroke-width="4.5"/>`;
    out += `<path d="M ${f(tx * 0.76)} ${f(ty * 0.82)} l ${f(Math.cos(a) * 110)} ${f(Math.sin(a) * 110)}" stroke="${lighten(C.sage, 0.35)}" stroke-width="3.6" opacity="0.75"/>`;
    out += `<path d="${leafPath(tx * 0.5, ty * 0.66, 120, 46, a - 0.9 * Math.sign(i || 1))}" fill="${k % 2 ? C.sage : C.moss}" stroke="${darken(C.moss, 0.3)}" stroke-width="4"/>`;
  });
  // brass cylinder planter
  const d = 'M -154 -448 C -160 -380 -160 -280 -146 -186 C -90 -164 90 -164 146 -186 C 160 -280 160 -380 154 -448 C 90 -470 -90 -470 -154 -448 Z';
  let deco = `<path d="${d}" fill="${B}"/>`;
  deco += stripesH(-160, -440, 320, 250, 36, BD, 7, 0.25);
  deco += hammered(-146, -430, 292, 230, r, 34, BD, BL, 0.42);
  deco += shadeFill('M 60 -470 C 170 -380 168 -230 80 -168 L 200 -168 L 200 -470 Z', '#2A1A0A', 0.34);
  deco += gloss('M -122 -430 C -130 -360 -128 -280 -116 -212', HI, 0.85, 16);
  // top & bottom rolled bands
  deco += `<path d="M -156 -440 C -90 -462 90 -462 156 -440" fill="none" stroke="${INK}" stroke-width="24" stroke-linecap="round"/><path d="M -156 -440 C -90 -462 90 -462 156 -440" fill="none" stroke="${B}" stroke-width="15" stroke-linecap="round"/><path d="M -152 -444 C -90 -466 90 -466 152 -444" fill="none" stroke="${HI}" stroke-width="4" stroke-dasharray="4 10"/>`;
  deco += `<path d="M -148 -192 C -90 -172 90 -172 148 -192" fill="none" stroke="${INK}" stroke-width="22" stroke-linecap="round"/><path d="M -148 -192 C -90 -172 90 -172 148 -192" fill="none" stroke="${B}" stroke-width="13" stroke-linecap="round"/>`;
  // engraved leaf garland around belly
  for (let i = -2; i <= 2; i++) {
    const px = i * 54;
    const py = -300 + Math.abs(i) * 6;
    deco += `<g transform="translate(${px} ${py}) rotate(${i * -16})"><path d="${leafPath(0, 0, 86, 22, -1.57)}" fill="${BD}" opacity="0.72"/><path d="M 0 8 L 0 -70" stroke="${HI}" stroke-width="3.4" opacity="0.65"/></g>`;
  }
  out += shape(d, 'none', deco, { sw: 5.5 });
  // rim opening
  out += ell(0, -448, 154, 38, lighten(B, 0.05), '', { stroke: INK, sw: 5.5 });
  out += ell(0, -446, 132, 28, '#4A3525', '', { stroke: INK, sw: 4.5 });
  return out;
}

export function elephantFigurine(c: Ctx): string {
  const r = c.rng;
  let out = '';
  // dark wooden plinth
  out += shape('M -214 0 L -200 -58 C -100 -70 100 -70 200 -58 L 214 0 C 120 12 -120 12 -214 0 Z', C.woodDark, `<path d="M -204 -46 C -100 -58 100 -58 204 -46" fill="none" stroke="${lighten(C.woodDark, 0.3)}" stroke-width="4" opacity="0.55"/>` + stripesH(-200, -40, 400, 26, 12, '#2A1A0A', 3, 0.25), { sw: 5.5 });
  // brass elephant, facing right, trunk raised, on plinth top y=-58
  const by = -58;
  const body = `M -142 ${by - 88} C -162 ${by - 150} -142 ${by - 240} -60 ${by - 262} C 14 ${by - 280} 96 ${by - 258} 118 ${by - 212} C 138 ${by - 170} 128 ${by - 120} 90 ${by - 100} C 30 ${by - 86} -70 ${by - 78} -142 ${by - 88} Z`;
  // legs
  const leg = (x: number, w: number, col: string) => shape(`M ${x} ${by} L ${x + 2} ${by - 92} C ${x + 4} ${by - 104} ${x + w - 4} ${by - 104} ${x + w - 2} ${by - 92} L ${x + w} ${by} C ${x + w - 6} ${by + 8} ${x + 6} ${by + 8} ${x} ${by} Z`, col, stripesH(x, by - 52, w, 46, 10, BD, 3, 0.45), { sw: 5.5 });
  out += leg(-126, 58, B) + leg(-48, 56, lighten(B, 0.04)) + leg(46, 56, B) + leg(104, 54, darken(B, 0.08));
  // tail
  out += stroke(`M -144 ${by - 190} C -188 ${by - 180} -194 ${by - 130} -176 ${by - 98}`, INK, 22) + stroke(`M -144 ${by - 190} C -188 ${by - 180} -194 ${by - 130} -176 ${by - 98}`, B, 13);
  out += `<path d="M -190 ${by - 102} C -174 ${by - 126} -148 ${by - 118} -154 ${by - 84} C -164 ${by - 68} -184 ${by - 76} -190 ${by - 102} Z" fill="${BD}" stroke="${INK}" stroke-width="5"/>`;
  // body
  let bdec = `<path d="${body}" fill="${B}"/>`;
  bdec += hammered(-140, by - 250, 250, 150, r, 26, BD, BL, 0.45);
  bdec += shadeFill(`M -10 ${by - 280} C 110 ${by - 240} 140 ${by - 130} 60 ${by - 84} L 180 ${by - 84} L 180 ${by - 280} Z`, '#2A1A0A', 0.3);
  bdec += gloss(`M -116 ${by - 236} C -70 ${by - 256} -10 ${by - 260} 34 ${by - 250}`, HI, 0.85, 13);
  // ornamental saddle cloth (jaali pattern) + howdah seat
  bdec += shape(`M -70 ${by - 264} C -30 ${by - 280} 40 ${by - 278} 78 ${by - 256} L 88 ${by - 168} C 42 ${by - 144} -34 ${by - 144} -82 ${by - 168} Z`, BD, dotsGrid(-76, by - 258, 158, 96, 22, BL, 4, 0.75, true) + `<path d="M -82 ${by - 168} C -34 ${by - 144} 42 ${by - 144} 88 ${by - 168}" fill="none" stroke="${HI}" stroke-width="6"/><path d="M -72 ${by - 268} C -30 ${by - 284} 40 ${by - 282} 80 ${by - 260}" fill="none" stroke="${HI}" stroke-width="6"/>` + gloss(`M -62 ${by - 230} L -64 ${by - 186}`, '#FFFFFF', 0.4, 6), { sw: 5.5 });
  // saddle ornaments
  for (let i = -2; i <= 2; i++) bdec += circ(i * 28, by - 152, 8, B, { stroke: INK, sw: 3.6 });
  // ear
  bdec = bdec;
  out += shape(body, 'none', bdec, { sw: 5.5 });
  // head & raised trunk (to the right)
  const head = `M 92 ${by - 230} C 118 ${by - 286} 188 ${by - 294} 224 ${by - 252} C 240 ${by - 232} 236 ${by - 196} 216 ${by - 178} C 230 ${by - 212} 244 ${by - 246} 262 ${by - 268} C 280 ${by - 288} 302 ${by - 280} 300 ${by - 252} C 298 ${by - 214} 268 ${by - 166} 232 ${by - 136} C 214 ${by - 118} 196 ${by - 96} 172 ${by - 96} C 142 ${by - 98} 120 ${by - 126} 106 ${by - 160} C 92 ${by - 190} 86 ${by - 210} 92 ${by - 230} Z`;
  let hdec = `<path d="${head}" fill="${lighten(B, 0.04)}"/>`;
  hdec += hammered(100, by - 270, 160, 150, r, 14, BD, BL, 0.4);
  hdec += shadeFill(`M 160 ${by - 290} C 250 ${by - 250} 240 ${by - 170} 174 ${by - 100} L 310 ${by - 100} L 310 ${by - 290} Z`, '#2A1A0A', 0.24);
  hdec += gloss(`M 114 ${by - 250} C 132 ${by - 276} 168 ${by - 284} 194 ${by - 272}`, HI, 0.85, 10);
  hdec += gloss(`M 262 ${by - 250} C 272 ${by - 240} 276 ${by - 220} 270 ${by - 196}`, HI, 0.7, 7);
  out += shape(head, 'none', hdec, { sw: 5.5 });
  // ear (large, inscribed)
  out += shape(`M 102 ${by - 236} C 76 ${by - 274} 28 ${by - 280} 14 ${by - 238} C 4 ${by - 204} 26 ${by - 164} 64 ${by - 152} C 88 ${by - 148} 104 ${by - 172} 106 ${by - 196} Z`, BD, `<path d="M 98 ${by - 232} C 76 ${by - 258} 42 ${by - 262} 30 ${by - 232} C 24 ${by - 208} 40 ${by - 180} 66 ${by - 170}" fill="none" stroke="${HI}" stroke-width="5" opacity="0.7"/>` + dotsGrid(30, by - 250, 60, 78, 16, BL, 2.6, 0.7, true), { sw: 5.5 });
  // eye, tusk, forehead marks
  out += circ(168, by - 230, 10, INK) + circ(165, by - 233, 3.4, HI);
  out += `<path d="M 142 ${by - 200} C 156 ${by - 222} 184 ${by - 230} 204 ${by - 214}" fill="none" stroke="${BD}" stroke-width="6" opacity="0.8" stroke-linecap="round"/>`;
  out += `<path d="M 190 ${by - 150} C 190 ${by - 128} 206 ${by - 108} 232 ${by - 104} C 216 ${by - 122} 212 ${by - 142} 214 ${by - 160} Z" fill="${C.cream}" stroke="${INK}" stroke-width="4.5"/>`;
  // forehead ornament
  out += flower(224, by - 252, 20, 8, BD, BL, { rotate: 12, stroke: INK });
  out += dotsGrid(116, by - 186, 70, 20, 14, BD, 3, 0.6, true);
  // raised trunk tip detail rings
  for (let k = 0; k < 4; k++) out += `<path d="M ${262 + k * 2} ${by - 246 + k * 14} q 14 -4 22 2" fill="none" stroke="${BD}" stroke-width="4" opacity="0.7"/>`;
  void C;
  return out;
}

export function doorKnocker(c: Ctx): string {
  const base = c.a;
  let out = '';
  // wooden door panel with arched frame behind the knocker (partial, as hero prop)
  out += shape('M -246 0 L -246 -560 C -246 -650 -164 -690 -86 -692 L 86 -692 C 164 -690 246 -650 246 -560 L 246 0 Z', darken(base, 0.08), '', { sw: 5.5 });
  let panel = shape('M -212 -20 L -212 -552 C -212 -622 -146 -658 -80 -660 L 80 -660 C 146 -658 212 -622 212 -552 L 212 -20 Z', base, `<path d="M -212 -560 C -212 -622 -146 -658 -80 -660 L 80 -660 C 146 -658 212 -622 212 -560" fill="none" stroke="${darken(base, 0.35)}" stroke-width="6" opacity="0.6"/>` + stripesV(-212, -660, 424, 650, 34, darken(base, 0.35), 5, 0.28) + gloss('M -176 -100 L -176 -540', '#FFFFFF', 0.25, 14), { sw: 5.5 });
  out += panel;
  // brass studs at edges
  for (let i = 0; i < 9; i++) out += circ(-226, -60 - i * 68, 9, BD, { stroke: INK, sw: 4 }) + circ(226, -60 - i * 68, 9, BD, { stroke: INK, sw: 4 });
  // backplate: large lotus medallion
  out += flower(0, -560, 152, 12, B, BD, { rotate: 8, stroke: INK, sw: 5.5 });
  out += flower(0, -560, 104, 10, BL, B, { rotate: 24, stroke: INK, sw: 4.5 });
  out += circ(0, -560, 68, B, hammered(-50, -610, 100, 100, c.rng, 10, BD, BL, 0.45), { stroke: INK, sw: 5.5 });
  out += dotsGrid(-40, -600, 80, 80, 22, BD, 3.6, 0.7, true);
  // central boss (hinge pivot)
  out += circ(0, -560, 30, BD, gloss('M -14 -574 a 20 20 0 0 1 22 -2', HI, 0.8, 6), { stroke: INK, sw: 5.5 });
  out += circ(0, -560, 12, B, { stroke: INK, sw: 4 });
  // hinged ring hanging from boss: thick brass ring with lotus detail, hangs down to y -320
  const ry = -398;
  out += ell(0, ry, 142, 148, 'none', { stroke: INK, sw: 46 });
  out += ell(0, ry, 142, 148, 'none', { stroke: B, sw: 34 });
  out += ell(0, ry, 142, 148, 'none', { stroke: BL, sw: 10, opacity: 0.85 });
  out += `<circle cx="0" cy="${ry}" r="142" fill="none" stroke="${BD}" stroke-width="7" stroke-dasharray="18 16" opacity="0.72" transform="scale(1 1.042)"/>`;
  out += `<path d="M -100 ${ry - 104} A 142 148 0 0 1 20 ${ry - 146}" fill="none" stroke="${HI}" stroke-width="12" stroke-linecap="round" opacity="0.8"/>`;
  out += `<path d="M 92 ${ry + 112} A 142 148 0 0 1 -30 ${ry + 144}" fill="none" stroke="#2A1A0A" stroke-width="12" stroke-linecap="round" opacity="0.28"/>`;
  // small lotus on ring bottom
  out += flower(0, ry + 150, 34, 8, BL, B, { rotate: 8, stroke: INK, sw: 4.5 });
  // hinge collar over ring top
  out += shape('M -42 -506 C -42 -544 42 -544 42 -506 L 34 -472 L -34 -472 Z', BD, gloss('M -22 -518 C -12 -534 10 -534 20 -518', HI, 0.8, 7), { sw: 5.5 });
  return out;
}

export function brassDiyaPair(c: Ctx): string {
  return diyaSet({ ...c, a: C.brass, b: C.brassDark, c: C.brassLight, d: C.brassDark, metal: C.brass });
}

export function moonBookmark(c: Ctx): string {
  const r = c.rng;
  let out = '';
  // closed book lying at a slight angle (clothbound, indigo)
  out += shape('M -232 0 L -212 -120 C -100 -136 100 -136 212 -120 L 236 0 C 120 14 -120 14 -232 0 Z', C.cream, stripesV(-228, -8, 460, 12, 6, darken(C.cream, 0.25), 2, 0.5), { sw: 5.5 });
  out += shape('M -226 -20 L -206 -128 C -100 -144 100 -144 206 -128 L 222 -20 C 110 -6 -110 -6 -226 -20 Z', C.indigo, stripesH(-226, -120, 452, 104, 30, C.indigoDark, 8, 0.3) + `<rect x="-190" y="-112" width="380" height="12" fill="${C.ochre}" opacity="0.85"/><rect x="-190" y="-36" width="380" height="8" fill="${C.ochre}" opacity="0.75"/>` + goldTitle() + gloss('M -196 -104 C -90 -118 90 -118 196 -104', '#FFFFFF', 0.2, 10), { sw: 5.5 });
  // brass bookmark standing upright in the book
  const bx = 34;
  const by = -128;
  // tassel cord & tassel hanging from top ring
  out += stroke(`M ${bx} ${by - 388} C ${bx + 26} ${by - 430} ${bx + 70} ${by - 420} ${bx + 76} ${by - 384}`, INK, 12) + stroke(`M ${bx} ${by - 388} C ${bx + 26} ${by - 430} ${bx + 70} ${by - 420} ${bx + 76} ${by - 384}`, C.terra, 7);
  out += circ(bx + 76, by - 372, 15, C.terra, { stroke: INK, sw: 5 });
  out += shape(`M ${bx + 62} ${by - 358} L ${bx + 90} ${by - 358} L ${bx + 102} ${by - 270} C ${bx + 88} ${by - 260} ${bx + 64} ${by - 260} ${bx + 50} ${by - 270} Z`, C.terra, stripesV(bx + 54, by - 346, 46, 76, 8, darken(C.terra, 0.32), 2.4, 0.6), { sw: 5 });
  // bookmark body plate
  const bm = `M ${bx - 28} ${by} L ${bx - 28} ${by - 388} L ${bx} ${by - 414} L ${bx + 28} ${by - 388} L ${bx + 28} ${by} L ${bx} ${by + 22} Z`;
  let deco = `<path d="${bm}" fill="${B}"/>`;
  deco += shadeFill(`M ${bx + 4} ${by - 414} L ${bx + 40} ${by - 380} L ${bx + 40} ${by + 30} L ${bx + 4} ${by + 26} Z`, '#2A1A0A', 0.28);
  deco += gloss(`M ${bx - 18} ${by - 374} L ${bx - 18} ${by - 20}`, HI, 0.85, 8);
  // crescent cut-out (dark) with tiny star cutout
  const cy = by - 228;
  deco += `<path d="M ${bx + 6} ${cy - 58} C ${bx - 22} ${cy - 36} ${bx - 34} ${cy - 4} ${bx - 24} ${cy + 24} C ${bx - 14} ${cy + 48} ${bx + 18} ${cy + 54} ${bx + 38} ${cy + 36} C ${bx + 14} ${cy + 34} ${bx - 2} ${cy + 14} ${bx - 2} ${cy - 8} C ${bx - 2} ${cy - 28} ${bx + 4} ${cy - 46} ${bx + 6} ${cy - 58} Z" fill="#2A1A0A" stroke="${BD}" stroke-width="4"/>`;
  deco += `<path d="M ${bx + 14} ${cy + 2} l 5 10 11 2 -8 8 2 11 -10 -6 -10 6 2 -11 -8 -8 11 -2 Z" fill="#2A1A0A" stroke="${BD}" stroke-width="3"/>`;
  // etched dots & top hole
  deco += dotsGrid(bx - 16, by - 150, 32, 130, 18, BD, 2.6, 0.65, true);
  deco += circ(bx, by - 386, 7, '#2A1A0A', { stroke: BD, sw: 3 });
  // little leaf etchings at ends
  deco += `<g transform="translate(${bx} ${by - 110})">${flower(0, 0, 16, 8, BD, BL, { rotate: 8, opacity: 0.8 })}</g>`;
  out += shape(bm, 'none', deco, { sw: 5.5 });
  // small brass charm hanging off tassel
  void r;
  return out;
}

function goldTitle(): string {
  return `<g transform="translate(0 -78)" opacity="0.9"><rect x="-90" y="-12" width="180" height="8" rx="4" fill="${C.ochre}"/><rect x="-64" y="4" width="128" height="6" rx="3" fill="${C.ochre}" opacity="0.8"/><path d="M 0 -34 l 10 14 16 3 -11 12 3 16 -18 -9 -18 9 3 -16 -11 -12 16 -3 Z" fill="none" stroke="${C.brassLight}" stroke-width="4"/></g>`;
}

export function hangingPlanterBrass(c: Ctx): string {
  const r = c.rng;
  let out = '';
  // ceiling hook + chains
  out += stroke('M 0 -768 L 0 -724', INK, 16) + stroke('M 0 -768 L 0 -724', BD, 9);
  out += circ(0, -716, 24, 'none', { stroke: INK, sw: 22 }) + circ(0, -716, 24, 'none', { stroke: B, sw: 12 });
  for (const dx of [-214, -110, 0, 110, 214]) {
    out += stroke(`M 0 -700 C ${dx * 0.2} -620 ${dx * 0.7} -520 ${dx} -336`, INK, 12) + stroke(`M 0 -700 C ${dx * 0.2} -620 ${dx * 0.7} -520 ${dx} -336`, B, 6.5, { dash: '10 4' });
  }
  // trailing pothos vines behind & in front of the pot
  const vine = (x0: number, len: number, dir: number, col: string, front: boolean) => {
    let s = '';
    const d = `M ${x0} -392 C ${x0 + dir * 90} ${-392 + len * 0.24} ${x0 + dir * 60} ${-392 + len * 0.6} ${x0 + dir * 136} ${-392 + len}`;
    s += stroke(d, darken(col, 0.3), 6);
    for (let k = 1; k <= 6; k++) {
      const t = k / 6.4;
      const px = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * (x0 + dir * 84) + t * t * (x0 + dir * 136);
      const py = -392 + len * t;
      s += `<path d="${leafPath(px, py, 66, 38, dir > 0 ? -0.2 + k * 0.3 : Math.PI + 0.2 - k * 0.3)}" fill="${col}" stroke="${darken(col, 0.35)}" stroke-width="4"/>`;
      s += `<path d="M ${f(px)} ${f(py)} l ${f(dir * 26)} ${f(14)}" stroke="${lighten(col, 0.35)}" stroke-width="3" opacity="0.75"/>`;
    }
    void front;
    return s;
  };
  out += vine(-150, 360, 1, C.sageDark, false) + vine(140, 400, -1, C.forestMid, false);
  // lush top foliage
  for (let i = 0; i < 7; i++) {
    const a = -1.57 + (i - 3) * 0.32;
    out += `<path d="${leafPath(0, -404, 206 - Math.abs(i - 3) * 20, 74, a)}" fill="${i % 2 ? C.forestMid : C.sageDark}" stroke="${darken(C.moss, 0.3)}" stroke-width="4.5"/>`;
    out += `<path d="M 0 -404 l ${f(Math.cos(a) * 180)} ${f(Math.sin(a) * 196)}" stroke="${lighten(C.sage, 0.35)}" stroke-width="4" opacity="0.75"/>`;
  }
  // brass spherical pot (sphere with flat top opening)
  const cy = -224;
  const R = 208;
  out += `<circle cx="0" cy="${cy}" r="${R}" fill="${B}" stroke="${INK}" stroke-width="5.5"/>`;
  let deco = '';
  deco += hammered(-R + 20, cy - R + 34, R * 2 - 40, R * 2 - 80, r, 44, BD, BL, 0.48);
  // latitude engraved bands
  for (const dy of [-112, 0, 112]) {
    const half = Math.sqrt(R * R - dy * dy);
    deco += `<path d="M ${-half + 4} ${cy + dy} Q 0 ${cy + dy + 50} ${half - 4} ${cy + dy}" fill="none" stroke="${BD}" stroke-width="8" opacity="0.6"/>`;
    deco += `<path d="M ${-half + 8} ${cy + dy - 8} Q 0 ${cy + dy + 42} ${half - 8} ${cy + dy - 8}" fill="none" stroke="${HI}" stroke-width="4" opacity="0.65"/>`;
  }
  // diamond engraved motif in center band
  for (const dx of [-120, -40, 40, 120]) {
    const h = Math.sqrt(R * R - dx * dx - 2 * dx * 0);
    deco += `<path d="M ${dx} ${cy - 44} l 34 44 l -34 44 l -34 -44 Z" fill="none" stroke="${BD}" stroke-width="6" opacity="0.75"/>`;
    void h;
  }
  deco += shadeFill(`M 80 ${cy - R} C ${R + 10} ${cy - 100} ${R + 10} ${cy + 100} 80 ${cy + R} L 260 ${cy + R} L 260 ${cy - R} Z`, '#2A1A0A', 0.32);
  deco += gloss(`M -152 ${cy - 92} C -180 ${cy - 40} -182 ${cy + 30} -158 ${cy + 84}`, HI, 0.85, 16);
  out += `<g clip-path="url(#brassPot)"><clipPath id="brassPot"><circle cx="0" cy="${cy}" r="${R - 3}"/></clipPath>${deco}</g>`;
  out += `<circle cx="0" cy="${cy}" r="${R}" fill="none" stroke="${INK}" stroke-width="5.5"/>`;
  // rim opening at top
  out += ell(0, cy - R + 30, 112, 26, darken(B, 0.12), '', { stroke: INK, sw: 5.5 });
  out += ell(0, cy - R + 32, 92, 18, '#3F2E20', '', { stroke: INK, sw: 4 });
  // top hook ring
  out += circ(0, cy - R - 4, 26, 'none', { stroke: INK, sw: 22 }) + circ(0, cy - R - 4, 26, 'none', { stroke: B, sw: 12 });
  // front dangling vine over pot
  out += vine(-30, 280, 1, C.sage, true);
  void C;
  return out;
}

export function brassSpoons(c: Ctx): string {
  const r = c.rng;
  let out = '';
  // folded linen cloth underneath
  const cloth = 'M -270 0 C -282 -44 -230 -84 -120 -96 C -20 -106 90 -100 210 -80 C 268 -68 292 -34 274 0 C 160 20 -160 20 -270 0 Z';
  let cdec = `<path d="${cloth}" fill="${c.n}"/>`;
  cdec += dotsScatter(-260, -92, 520, 90, 30, darken(c.n, 0.22), 1.4, 3, r, 0.4);
  for (let i = 0; i < 4; i++) cdec += `<path d="M ${-220 + i * 130} -10 C ${-200 + i * 130} -46 ${-120 + i * 130} -72 ${-20 + i * 130} -82" fill="none" stroke="${darken(c.n, 0.32)}" stroke-width="5" opacity="0.35" stroke-linecap="round"/>`;
  cdec += `<path d="M -270 0 C -282 -44 -230 -84 -120 -96 C -20 -106 90 -100 210 -80 C 268 -68 292 -34 274 0" fill="none" stroke="${C.terra}" stroke-width="7" stroke-dasharray="12 9" opacity="0.7"/>`;
  cdec += gloss('M -232 -40 C -190 -68 -120 -82 -50 -86', '#FFFFFF', 0.3, 12);
  out += shape(cloth, 'none', cdec, { sw: 5.5 });
  // two spoons lying diagonally, handles up-left, bowls lower-right
  const spoon = (cx: number, cy: number, rot: number, s: number) => {
    let g = `<g transform="translate(${cx} ${cy}) rotate(${rot}) scale(${s})">`;
    // handle
    g += shape('M -330 -14 C -300 -34 -160 -30 30 -18 L 40 18 C -160 32 -300 34 -330 16 C -346 8 -346 -8 -330 -14 Z', B, gloss('M -310 -4 L 24 -8', HI, 0.8, 8) + shadeFill('M -320 4 L 34 8 L 34 30 L -320 30 Z', '#2A1A0A', 0.25) + `<path d="M -300 8 C -160 14 -20 10 26 4" fill="none" stroke="${BD}" stroke-width="4" opacity="0.5"/>`, { sw: 5.5 });
    // little decorative knop at handle end
    g += `<ellipse cx="-322" cy="0" rx="20" ry="24" fill="${B}" stroke="${INK}" stroke-width="5.5"/><ellipse cx="-326" cy="-6" rx="8" ry="10" fill="${HI}" opacity="0.7"/>`;
    // bowl (oval, concave)
    g += `<ellipse cx="132" cy="0" rx="118" ry="86" fill="${B}" stroke="${INK}" stroke-width="5.5"/>`;
    g += `<ellipse cx="132" cy="0" rx="98" ry="68" fill="${BD}" stroke="${INK}" stroke-width="4.5"/>`;
    g += `<ellipse cx="132" cy="8" rx="88" ry="54" fill="${lighten(B, 0.05)}"/>`;
    g += `<ellipse cx="132" cy="8" rx="88" ry="54" fill="none" stroke="${HI}" stroke-width="4" opacity="0.55"/>`;
    // hammered marks inside bowl
    for (let k = 0; k < 12; k++) {
      const px = 132 + r.range(-64, 64);
      const py = 8 + r.range(-34, 34);
      g += `<path d="M ${f(px - 10)} ${f(py)} q 10 -8 20 0" fill="none" stroke="${BD}" stroke-width="3.4" opacity="0.55" stroke-linecap="round"/>`;
    }
    g += `<path d="M 60 -44 A 104 72 0 0 1 160 -62" fill="none" stroke="${HI}" stroke-width="10" stroke-linecap="round" opacity="0.7"/>`;
    g += `</g>`;
    return g;
  };
  out += spoon(20, -250, -14, 0.86) + spoon(-6, -92, 8, 0.9);
  // tiny salt mound in front
  out += `<ellipse cx="196" cy="-32" rx="52" ry="10" fill="#F7F2E8" opacity="0.9"/>` + dotsScatter(152, -42, 88, 18, 14, '#FFFFFF', 1.4, 3, r, 0.9);
  return out;
}

export function brassWallClock(c: Ctx): string {
  const r = c.rng;
  let out = '';
  const cy = -366;
  const R = 246;
  // wooden back mount? clock hanging on wall (no table needed) - small floating shelf line behind
  out += `<circle cx="0" cy="${cy}" r="${R}" fill="${BD}" stroke="${INK}" stroke-width="5.5"/>`;
  // beaded outer rim
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    out += circ(Math.cos(a) * R, cy + Math.sin(a) * R, 11, B, { stroke: INK, sw: 3.6 });
  }
  // main rim ring
  out += `<circle cx="0" cy="${cy}" r="${R - 16}" fill="${B}" stroke="${INK}" stroke-width="5"/>`;
  out += `<circle cx="0" cy="${cy}" r="${R - 16}" fill="none" stroke="${HI}" stroke-width="5" stroke-dasharray="3 12" opacity="0.8"/>`;
  // dial: antique cream face with brass center
  out += `<circle cx="0" cy="${cy}" r="${R - 44}" fill="#F4EAD6" stroke="${INK}" stroke-width="5.5"/>`;
  out += `<circle cx="0" cy="${cy}" r="${R - 58}" fill="none" stroke="${BD}" stroke-width="4" opacity="0.8"/>`;
  out += `<circle cx="0" cy="${cy}" r="${R - 88}" fill="none" stroke="${BD}" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round" opacity="0.7"/>`;
  // hammered outer band
  out += dotsGrid(-R + 32, cy - R + 34, R * 2 - 64, R * 2 - 68, 36, BD, 2.8, 0.4, true);
  // roman-ish hour markers (ticks + florals at quarters)
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const major = i % 5 === 0;
    const r1 = R - 72;
    const r2 = major ? R - 104 : R - 86;
    out += `<line x1="${f(Math.cos(a) * r1)}" y1="${f(cy + Math.sin(a) * r1)}" x2="${f(Math.cos(a) * r2)}" y2="${f(cy + Math.sin(a) * r2)}" stroke="${major ? INK : BD}" stroke-width="${major ? 8 : 3.6}" stroke-linecap="round"/>`;
  }
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    out += `<g transform="translate(${f(Math.cos(a) * (R - 118))} ${f(cy + Math.sin(a) * (R - 118))})">${flower(0, 0, 22, 8, BD, B, { rotate: i * 20 })}</g>`;
  }
  // brand line & small seconds subdial
  out += `<rect x="-46" y="${cy + 46}" width="92" height="7" rx="3.5" fill="${BD}" opacity="0.6"/><rect x="-32" y="${cy + 60}" width="64" height="5" rx="2.5" fill="${BD}" opacity="0.45"/>`;
  out += circ(0, cy + (R - 104) * -1 + 22, 30, 'none', { stroke: BD, sw: 4 }) + dotsGrid(-22, cy - R + 122, 44, 44, 14, BD, 2.2, 0.7, true);
  out += `<line x1="0" y1="${cy - R + 122 + 28}" x2="10" y2="${cy - R + 122 + 12}" stroke="${C.terra}" stroke-width="4" stroke-linecap="round"/>`;
  // hands at 10:10: brass spade hands
  const hand = (deg: number, len: number, w: number, col: string) => {
    const a = (deg * Math.PI) / 180 - Math.PI / 2;
    const x = Math.cos(a) * len;
    const y = cy + Math.sin(a) * len;
    return stroke(`M 0 ${cy} L ${f(x)} ${f(y)}`, INK, w + 12) + stroke(`M 0 ${cy} L ${f(x)} ${f(y)}`, col, w) + circ(x, y, w * 0.9, col, { stroke: INK, sw: 4.5 }) + stroke(`M 0 ${cy} L ${f(x)} ${f(y)}`, HI, w * 0.3, { opacity: 0.7 });
  };
  out += hand(304, 122, 18, BD) + hand(60, 172, 13, BD);
  out += `<line x1="0" y1="${cy + 22}" x2="0" y2="${cy - 150}" stroke="${C.terra}" stroke-width="4" stroke-linecap="round"/>` + circ(0, cy - 150, 8, C.terra, { stroke: INK, sw: 4 });
  // center boss
  out += circ(0, cy, 26, B, gloss('M -12 -12 a 16 16 0 0 1 16 -4', HI, 0.8, 5), { stroke: INK, sw: 5.5 }) + circ(0, cy, 9, BD, { stroke: INK, sw: 4 });
  // glass sheen
  out += `<path d="M -158 ${cy - 132} A 206 206 0 0 1 -26 ${cy - 202}" fill="none" stroke="#FFFFFF" stroke-width="18" stroke-linecap="round" opacity="0.28"/>`;
  out += `<path d="M -178 ${cy - 92} A 206 206 0 0 1 -120 ${cy - 166}" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round" opacity="0.24"/>`;
  void r;
  return out;
}

export function boatIncense(c: Ctx): string {
  const r = c.rng;
  let out = '';
  // folded cloth base
  out += shape('M -264 0 C -260 -22 -160 -34 0 -34 C 160 -34 260 -22 264 0 C 180 16 -180 16 -264 0 Z', c.n, dotsScatter(-240, -30, 480, 40, 24, darken(c.n, 0.25), 1.4, 3, r, 0.35), { sw: 5.5 });
  // boat-shaped brass holder: elegant shallow hull with pedestal foot
  out += shape('M -210 0 C -222 -20 -140 -38 0 -38 C 140 -38 222 -20 210 0 C 120 12 -120 12 -210 0 Z', BD, '', { sw: 5.5 });
  const hull = 'M -292 -104 C -248 -74 -170 -56 -96 -46 C -60 -18 -22 4 0 4 C 22 4 60 -18 96 -46 C 170 -56 248 -74 292 -104 C 272 -116 250 -120 232 -110 C 130 -74 -130 -74 -232 -110 C -250 -120 -272 -116 -292 -104 Z';
  let deco = `<path d="${hull}" fill="${B}"/>`;
  deco += hammered(-240, -96, 480, 60, r, 26, BD, BL, 0.42);
  deco += shadeFill('M 60 -110 C 200 -90 280 -110 300 -136 L 300 -10 L 60 10 Z', '#2A1A0A', 0.28);
  // engraved bands along hull
  deco += `<path d="M -266 -102 C -150 -68 -40 -40 0 -14 C 40 -40 150 -68 266 -102" fill="none" stroke="${BD}" stroke-width="7" opacity="0.7"/>`;
  deco += `<path d="M -260 -94 C -150 -60 -40 -32 0 -8 C 40 -32 150 -60 260 -94" fill="none" stroke="${HI}" stroke-width="4" opacity="0.75"/>`;
  for (let i = -4; i <= 4; i++) {
    const px = i * 46;
    const py = -98 + Math.abs(i) * 9;
    deco += circ(px, py + 10, 7, BD, { stroke: INK, sw: 3.4 }) + `<path d="M ${px} ${py + 3} l 0 -10" stroke="${BD}" stroke-width="6" stroke-linecap="round"/>`;
  }
  deco += gloss('M -248 -104 C -180 -82 -90 -62 -40 -46', HI, 0.85, 9);
  // raised tips (prow & stern)
  out += shape('M -292 -104 C -282 -138 -252 -150 -226 -148 C -244 -128 -246 -112 -242 -96 Z', BL, '', { sw: 5.5 });
  out += shape('M 292 -104 C 282 -138 252 -150 226 -148 C 244 -128 246 -112 242 -96 Z', BL, '', { sw: 5.5 });
  out += shape(hull, 'none', deco, { sw: 5.5 });
  // ash bed groove
  out += `<path d="M -200 -94 C -130 -76 -60 -62 -24 -48 C -10 -42 10 -42 24 -48 C 60 -62 130 -76 200 -94" fill="none" stroke="#5A4028" stroke-width="12" stroke-linecap="round"/>`;
  // two incense sticks standing tilted out with ember & smoke
  const stick = (bx: number, topX: number, topY: number) => {
    let s = stroke(`M ${bx} -46 Q ${(bx + topX) / 2 - 6} ${(topY - 46) / 2} ${topX} ${topY}`, INK, 12) + stroke(`M ${bx} -46 Q ${(bx + topX) / 2 - 6} ${(topY - 46) / 2} ${topX} ${topY}`, '#6B4A34', 7);
    s += `<circle cx="${topX}" cy="${topY}" r="7" fill="#F2A65A" stroke="${INK}" stroke-width="3.4"/><circle cx="${topX}" cy="${topY}" r="3" fill="#FFE2A6"/>`;
    // smoke curl
    s += `<path d="M ${topX} ${topY - 12} C ${topX - 26} ${topY - 58} ${topX + 28} ${topY - 92} ${topX + 4} ${topY - 136} C ${topX - 14} ${topY - 170} ${topX + 20} ${topY - 196} ${topX + 30} ${topY - 226}" fill="none" stroke="#FFFFFF" stroke-width="9" stroke-linecap="round" opacity="0.6"/>`;
    s += `<path d="M ${topX} ${topY - 16} C ${topX + 20} ${topY - 52} ${topX - 18} ${topY - 86} ${topX + 10} ${topY - 122}" fill="none" stroke="${C.sageDark}" stroke-width="4" stroke-linecap="round" opacity="0.3"/>`;
    return s;
  };
  out += stick(-46, -128, -476) + stick(42, 122, -446);
  // loose incense sticks lying on the cloth at front
  out += `<g transform="translate(-6 12) rotate(-4)">${stroke('M -128 0 L 138 0', INK, 11) + stroke('M -128 0 L 138 0', '#6B4A34', 6)}<circle cx="138" cy="0" r="5" fill="${C.terra}"/></g>`;
  out += `<g transform="translate(40 18) rotate(5)">${stroke('M -118 0 L 128 0', INK, 11) + stroke('M -118 0 L 128 0', '#6B4A34', 6)}<circle cx="128" cy="0" r="5" fill="${C.terra}"/></g>`;
  return out;
}
