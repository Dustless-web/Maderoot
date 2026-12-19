/**
 * Vessels, containers, lamps and other three-dimensional objects.
 * All drawers use local coordinates: origin at the base centre, negative y is up.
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
  line,
  mix,
  qAngle,
  qPoint,
  rect,
  shadeFill,
  shape,
  sprig,
  stroke,
  uid,
  wave,
  type Rng,
} from './core';
import type { Ctx } from './types';

// ---------------------------------------------------------------------------
// Shared mini helpers
// ---------------------------------------------------------------------------

/** Leafy plant growing out of a pot whose rim is at (0, rimY) */
export function plantSprig(rng: Rng, rimY: number, height: number, colors: string[], o: { stems?: number; spread?: number } = {}): string {
  let out = '';
  const stems = o.stems ?? rng.int(5, 7);
  for (let i = 0; i < stems; i++) {
    const spread = (i / Math.max(1, stems - 1) - 0.5) * 2;
    const lean = spread * (o.spread ?? 110) + rng.range(-14, 14);
    const h = height * rng.range(0.62, 1.0);
    const x0 = spread * 34;
    const p0: [number, number] = [x0, rimY];
    const p1: [number, number] = [x0 + lean * 0.35, rimY - h * 0.55];
    const p2: [number, number] = [x0 + lean, rimY - h];
    const col = colors[i % colors.length];
    out += `<path d="M ${f(p0[0])} ${f(p0[1])} Q ${f(p1[0])} ${f(p1[1])} ${f(p2[0])} ${f(p2[1])}" fill="none" stroke="${darken(col, 0.32)}" stroke-width="4.5" stroke-linecap="round"/>`;
    const leaves = 4;
    for (let k = 1; k <= leaves; k++) {
      const t = 0.25 + (k / (leaves + 0.4)) * 0.72;
      const [px, py] = qPoint(p0, p1, p2, t);
      const ang = qAngle(p0, p1, p2, t);
      const len = height * 0.3 * (1 - t * 0.32) + 18;
      const side = k % 2 ? 1 : -1;
      out += `<path d="${leafPath(px, py, len, len * 0.2, ang + side * 1.0)}" fill="${mix(col, side > 0 ? C.ivory : C.ink, side > 0 ? 0.12 : 0.1)}" stroke="${darken(col, 0.3)}" stroke-width="2.6" stroke-linejoin="round"/>`;
    }
    const [tx, ty] = qPoint(p0, p1, p2, 1);
    out += `<path d="${leafPath(tx, ty, height * 0.26, height * 0.06, Math.atan2(p2[1] - p1[1], p2[0] - p1[0]))}" fill="${mix(col, C.ivory, 0.16)}" stroke="${darken(col, 0.3)}" stroke-width="2.6" stroke-linejoin="round"/>`;
  }
  return out;
}

/** Vertical glossy highlight stroke */
function hl(d: string, opacity = 0.3, sw = 12, color = '#FFFFFF'): string {
  return gloss(d, color, opacity, sw);
}

// ---------------------------------------------------------------------------
// Ceramic vessels
// ---------------------------------------------------------------------------

export function vaseBottle(c: Ctx, o: { twoTone?: boolean; drips?: boolean } = {}): string {
  const r = c.rng;
  const body =
    'M -74 -6 C -150 -44 -160 -172 -106 -234 C -76 -270 -46 -286 -40 -318 L -38 -386 C -56 -392 -66 -398 -66 -410 L 66 -410 C 66 -398 56 -392 38 -386 L 40 -318 C 46 -286 76 -270 106 -234 C 160 -172 150 -44 74 -6 C 40 10 -40 10 -74 -6 Z';
  let deco = '';
  if (o.twoTone) {
    const g = c.n;
    deco += `<path d="M -220 -178 C -130 -238 -60 -246 0 -226 C 66 -204 130 -214 220 -190 L 220 -460 L -220 -460 Z" fill="${g}"/>`;
    deco += `<path d="M -220 -178 C -130 -238 -60 -246 0 -226 C 66 -204 130 -214 220 -190" fill="none" stroke="${darken(g, 0.3)}" stroke-width="6" opacity="0.5"/>`;
    deco += dotsScatter(-150, -400, 300, 180, 30, darken(g, 0.28), 1.5, 4.2, r, 0.5);
    // glaze drips on lower part
    const dripX = [-118, -62, 24, 92, 128];
    for (const dx of dripX) {
      const len = r.range(26, 66);
      const y0 = dx < 0 ? -232 + Math.abs(dx + 60) * 0.35 : -214 + Math.abs(dx - 40) * 0.3;
      deco += `<path d="M ${dx - 10} ${f(y0)} q -2 ${f(len * 0.6)} 4 ${f(len)} q 8 ${f(-len * 0.4)} 8 ${f(-len)} Z" fill="${g}" opacity="0.92"/>`;
    }
  } else {
    deco += shadeFill('M 30 -440 C 150 -380 170 -120 60 10 C 170 -60 190 -330 70 -420 Z', darken(c.a, 0.55), 0.22);
    deco += dotsScatter(-130, -380, 260, 360, 26, darken(c.a, 0.4), 1.5, 4, r, 0.45);
  }
  if (o.drips) {
    for (const dx of [-96, -34, 30, 88]) {
      const len = r.range(50, 110);
      deco += `<path d="M ${dx - 13} -420 q -3 ${f(len * 0.55)} 5 ${f(len)} q 10 ${f(-len * 0.4)} 9 ${f(-len)} Z" fill="${c.b}" opacity="0.95"/>`;
      deco += `<circle cx="${dx - 1}" cy="${f(-420 + len + 4)}" r="8" fill="${c.b}"/>`;
    }
  }
  // throwing rings
  deco += `<path d="M -140 -110 Q 0 -84 140 -110" fill="none" stroke="${darken(c.a, 0.35)}" stroke-width="3" opacity="0.35"/>`;
  deco += `<path d="M -128 -170 Q 0 -146 128 -170" fill="none" stroke="${darken(c.a, 0.35)}" stroke-width="3" opacity="0.3"/>`;
  deco += hl('M -100 -60 C -126 -110 -120 -170 -92 -214', 0.34, 14);
  deco += hl('M -48 -300 L -46 -372', 0.3, 9);
  const inner = shape(body, c.a, deco);
  const mouth = ell(0, -410, 66, 14, o.twoTone || o.drips ? darken(c.n, 0.25) : darken(c.a, 0.35), { stroke: INK, sw: 5.5 });
  const rim = ell(0, -408, 48, 8, darken(c.n, 0.4), { opacity: 0.8 });
  return inner + mouth + rim;
}

export function vaseMoon(c: Ctx): string {
  const r = c.rng;
  const body =
    'M -118 -18 C -186 -64 -206 -196 -152 -286 C -114 -350 -56 -372 0 -372 C 56 -372 114 -350 152 -286 C 206 -196 186 -64 118 -18 C 78 4 -78 4 -118 -18 Z';
  let deco = '';
  // pooled ash glaze drips from rim
  const drips = [-96, -54, -8, 44, 92];
  for (const dx of drips) {
    const len = r.range(64, 150);
    const w = r.range(20, 30);
    deco += `<path d="M ${dx - w} -372 q -6 ${f(len * 0.55)} ${f(w * 0.42)} ${f(len)} q ${f(w * 0.86)} ${f(-len * 0.35)} ${f(w * 0.6)} ${f(-len)} Z" fill="${c.b}" opacity="0.96"/>`;
    deco += `<circle cx="${dx + 1}" cy="${f(-372 + len + 2)}" r="${f(w * 0.42)}" fill="${c.b}"/>`;
    deco += `<circle cx="${dx + 1}" cy="${f(-372 + len + 2)}" r="${f(w * 0.2)}" fill="${lighten(c.b, 0.35)}" opacity="0.7"/>`;
  }
  deco += `<path d="M -150 -150 C -130 -196 -70 -224 0 -226 C 70 -224 130 -196 150 -150" fill="none" stroke="${darken(c.a, 0.3)}" stroke-width="3.5" opacity="0.35"/>`;
  deco += dotsScatter(-160, -300, 320, 280, 34, darken(c.a, 0.4), 1.6, 3.8, r, 0.4);
  deco += shadeFill('M 60 -360 C 170 -300 180 -110 96 -20 C 170 -90 190 -280 110 -350 Z', darken(c.a, 0.5), 0.2);
  deco += hl('M -138 -120 C -146 -180 -120 -236 -78 -272', 0.32, 15);
  // foot
  const foot = shape('M -70 -8 L -64 12 L 64 12 L 70 -8 Z', darken(c.a, 0.18), '', { sw: 5 });
  const mouth = ell(0, -366, 54, 11, darken(c.a, 0.4), { stroke: INK, sw: 5 }) + ell(0, -366, 38, 6.5, darken(c.a, 0.6));
  return foot + shape(body, c.a, deco) + mouth;
}

export function vaseBudTrio(c: Ctx): string {
  const cols = [c.a, c.b, c.n];
  const specs = [
    { x: -128, h: 250, w: 1 },
    { x: 6, h: 330, w: 1.15 },
    { x: 128, h: 210, w: 0.9 },
  ];
  let out = '';
  specs.forEach((s, i) => {
    const col = cols[i % cols.length];
    const w = 54 * s.w;
    const H = s.h;
    const body = `M ${-w * 0.72} 0 C ${-w * 1.18} ${-H * 0.16} ${-w * 1.24} ${-H * 0.5} ${-w * 0.62} ${-H * 0.62} C ${-w * 0.34} ${-H * 0.68} ${-w * 0.3} ${-H * 0.76} ${-w * 0.3} ${-H * 0.84} L ${-w * 0.36} ${-H * 0.9} L ${-w * 0.42} ${-H * 0.96} L ${w * 0.42} ${-H * 0.96} L ${w * 0.36} ${-H * 0.9} L ${w * 0.3} ${-H * 0.84} C ${w * 0.3} ${-H * 0.76} ${w * 0.34} ${-H * 0.68} ${w * 0.62} ${-H * 0.62} C ${w * 1.24} ${-H * 0.5} ${w * 1.18} ${-H * 0.16} ${w * 0.72} 0 Z`;
    const deco = shadeFill(`M ${w * 0.2} ${-H} C ${w * 1.4} ${-H * 0.8} ${w * 1.3} ${-H * 0.2} ${w * 0.4} 10 Z`, darken(col, 0.5), 0.2) + hl(`M ${-w * 0.64} ${-H * 0.14} C ${-w * 0.82} ${-H * 0.3} ${-w * 0.74} ${-H * 0.5} ${-w * 0.46} ${-H * 0.6}`, 0.32, 10) + dotsScatter(-w, -H, w * 2, H, 10, darken(col, 0.35), 1.2, 3, c.rng, 0.35);
    const mouth = ell(0, -H * 0.96, w * 0.44, 7.5, darken(col, 0.4), { stroke: INK, sw: 4.5 });
    out += `<g transform="translate(${s.x} 0)">${shape(body, col, deco)}${mouth}</g>`;
  });
  return out;
}

export function bowlDeep(c: Ctx, o: { rimColor?: string; swirl?: boolean } = {}): string {
  const r = c.rng;
  const rimW = 196;
  const body = `M ${-rimW} -196 C ${-rimW + 8} -96 ${-118} -10 ${-64} 0 L 64 0 C 118 -10 ${rimW - 8} -96 ${rimW} -196 Z`;
  let deco = shadeFill(`M 40 -200 C 150 -180 170 -70 80 10 L 200 10 L 200 -200 Z`, darken(c.a, 0.55), 0.2);
  deco += dotsScatter(-rimW, -190, rimW * 2, 190, 28, darken(c.a, 0.38), 1.5, 3.8, r, 0.4);
  deco += `<path d="M ${-rimW + 10} -140 Q 0 -112 ${rimW - 10} -140" fill="none" stroke="${darken(c.a, 0.35)}" stroke-width="3" opacity="0.3"/>`;
  if (o.swirl) {
    const sw = '#FBF6EE';
    deco += `<path d="M -176 -150 C -120 -110 -60 -170 0 -140 C 60 -110 120 -160 176 -136" fill="none" stroke="${sw}" stroke-width="7" stroke-linecap="round" opacity="0.85"/>`;
    deco += `<path d="M -166 -108 C -110 -72 -50 -118 10 -94 C 70 -70 120 -102 168 -86" fill="none" stroke="${sw}" stroke-width="6" stroke-linecap="round" opacity="0.75" stroke-dasharray="2 18"/>`;
    deco += `<path d="M -140 -64 C -90 -40 -30 -72 30 -54 C 80 -40 110 -52 140 -46" fill="none" stroke="${sw}" stroke-width="5.5" stroke-linecap="round" opacity="0.65"/>`;
  }
  deco += hl(`M -150 -166 C -146 -106 -118 -56 -84 -30`, 0.3, 13);
  const rimCol = o.rimColor ?? darken(c.a, 0.2);
  const rim = ell(0, -196, rimW, 32, rimCol, { stroke: INK, sw: 5.5 }) + ell(0, -195, rimW - 26, 24, darken(c.a, 0.48)) + `<path d="M ${-rimW + 34} -188 Q 0 -160 ${rimW - 34} -188" fill="none" stroke="${lighten(c.a, 0.3)}" stroke-width="3.5" opacity="0.5"/>`;
  return shape(body, c.a, deco) + rim;
}

export function bowlWide(c: Ctx, o: { urli?: boolean; slip?: boolean; footed?: boolean } = {}): string {
  const r = c.rng;
  const rimW = 244;
  const depth = o.urli ? -128 : -116;
  let out = '';
  if (o.footed) {
    out += shape('M -86 -16 C -80 8 80 8 86 -16 L 108 6 L -108 6 Z', darken(c.a, 0.12), '', { sw: 5 });
  }
  const body = `M ${-rimW} ${depth} C ${-rimW + 22} ${depth * 0.42} ${-104} -18 ${-58} -8 L 58 -8 C 104 -18 ${rimW - 22} ${depth * 0.42} ${rimW} ${depth} Z`;
  let deco = shadeFill(`M 60 ${depth} C 160 ${depth * 0.6} 190 -10 80 -8 L 260 -8 L 260 ${depth} Z`, darken(c.a, 0.55), 0.2);
  deco += dotsScatter(-rimW, depth, rimW * 2, Math.abs(depth), 24, darken(c.a, 0.38), 1.4, 3.6, r, 0.4);
  if (o.slip) {
    deco += `<path d="${wave(-rimW, rimW, depth * 0.55, 13, 6)}" fill="none" stroke="${c.n}" stroke-width="6" opacity="0.85" stroke-linecap="round"/>`;
    deco += `<path d="${wave(-rimW, rimW, depth * 0.8, 9, 7)}" fill="none" stroke="${c.n}" stroke-width="5" opacity="0.7" stroke-linecap="round"/>`;
  }
  if (o.urli) {
    deco += `<path d="M ${-rimW + 26} ${depth + 30} Q 0 ${depth + 46} ${rimW - 26} ${depth + 30}" fill="none" stroke="${darken(c.a, 0.35)}" stroke-width="3" opacity="0.45"/>`;
    // engraved lotus border
    for (let i = 0; i < 9; i++) {
      const x = -rimW + 44 + i * 56;
      deco += `<path d="M ${x - 13} ${depth + 12} Q ${x} ${depth + 30} ${x + 13} ${depth + 12}" fill="none" stroke="${lighten(c.a, 0.3)}" stroke-width="3.4" opacity="0.6"/>`;
    }
  }
  deco += hl(`M ${-rimW + 40} ${depth + 42} C ${-rimW + 46} ${depth * 0.5} -160 -14 -104 -16`, 0.3, 14);
  const rim = ell(0, depth, rimW, 36, darken(c.a, 0.22), { stroke: INK, sw: 5.5 }) + ell(0, depth + 1, rimW - 28, 27, darken(c.a, 0.5)) + `<path d="M ${-rimW + 36} ${depth + 6} Q 0 ${depth + 34} ${rimW - 36} ${depth + 6}" fill="none" stroke="${lighten(c.a, 0.32)}" stroke-width="3.5" opacity="0.5"/>`;
  return out + shape(body, c.a, deco) + rim;
}

export function cupKulhad(c: Ctx): string {
  const r = c.rng;
  const body = 'M -106 -206 C -102 -118 -84 -34 -64 0 C -30 10 30 10 64 0 C 84 -34 102 -118 106 -206 Z';
  let deco = shadeFill('M 30 -220 C 100 -160 90 -40 50 12 L 130 12 L 130 -220 Z', darken(c.a, 0.55), 0.2);
  deco += dotsScatter(-110, -210, 220, 210, 34, c.b, 1.6, 4.4, r, 0.75);
  deco += `<path d="M -94 -150 Q 0 -130 94 -150" fill="none" stroke="${darken(c.a, 0.35)}" stroke-width="3" opacity="0.3"/>`;
  deco += hl('M -76 -182 C -72 -120 -60 -66 -48 -34', 0.38, 13);
  const rim = ell(0, -206, 106, 23, darken(c.a, 0.12), { stroke: INK, sw: 5.5 }) + ell(0, -205, 88, 16, darken(c.a, 0.46));
  return shape(body, c.a, deco) + rim;
}

export function mug(c: Ctx, o: { thumbRest?: boolean } = {}): string {
  const r = c.rng;
  const handle = stroke('M 92 -168 C 172 -170 176 -66 92 -56', INK, 38) + stroke('M 92 -168 C 172 -170 176 -66 92 -56', c.a, 25);
  const body = 'M -100 -222 C -100 -120 -96 -40 -82 -10 C -50 8 50 8 82 -10 C 96 -40 100 -120 100 -222 Z';
  let deco = shadeFill('M 30 -236 C 96 -170 92 -40 52 12 L 130 12 L 130 -236 Z', darken(c.a, 0.55), 0.2);
  deco += `<path d="M -94 -150 Q 0 -128 94 -150" fill="none" stroke="${darken(c.a, 0.35)}" stroke-width="3.5" opacity="0.4"/>`;
  deco += `<path d="M -92 -176 Q 0 -154 92 -176" fill="none" stroke="${darken(c.a, 0.35)}" stroke-width="3" opacity="0.32"/>`;
  deco += dotsScatter(-96, -220, 190, 210, 22, darken(c.a, 0.35), 1.4, 3.4, r, 0.42);
  deco += hl('M -72 -190 C -72 -130 -68 -70 -56 -30', 0.34, 14);
  if (o.thumbRest) {
    deco += dotsScatter(-100, -210, 200, 90, 12, lighten(c.a, 0.4), 1.5, 3.5, r, 0.6);
  }
  const rim = ell(0, -222, 100, 22, darken(c.a, 0.1), { stroke: INK, sw: 5.5 }) + ell(0, -221, 82, 15, darken(c.a, 0.5));
  return handle + shape(body, c.a, deco) + rim;
}

export function jar(c: Ctx, o: { drips?: boolean; cork?: boolean; label?: boolean; lid?: string } = {}): string {
  const r = c.rng;
  const body =
    'M -92 -30 C -150 -70 -158 -224 -116 -268 C -98 -288 -84 -292 -82 -312 L -82 -336 L 82 -336 L 82 -312 C 84 -292 98 -288 116 -268 C 158 -224 150 -70 92 -30 C 60 -8 -60 -8 -92 -30 Z';
  let deco = shadeFill('M 40 -350 C 140 -280 140 -80 70 -8 L 170 -8 L 170 -350 Z', darken(c.a, 0.55), 0.22);
  deco += hl('M -100 -80 C -130 -130 -128 -220 -98 -258', 0.34, 14);
  if (o.drips) {
    const xs = [-74, -38, -2, 34, 68];
    for (const dx of xs) {
      const len = r.range(70, 150);
      const w = r.range(15, 22);
      deco += `<path d="M ${dx - w} -336 L ${dx - w} ${-336 + len * 0.5} q ${w * 0.5} ${len * 0.5} ${w} 0 q ${w * 0.5} ${-len * 0.4} ${w} 0 L ${dx + w} -336 Z" fill="${c.b}"/>`;
      deco += `<circle cx="${dx}" cy="${-336 + len * 0.56}" r="${w}" fill="${c.b}"/>`;
    }
  } else {
    deco += dotsScatter(-120, -300, 240, 260, 22, darken(c.a, 0.35), 1.3, 3.4, r, 0.4);
  }
  if (o.label) {
    deco += `<rect x="-74" y="-204" width="148" height="92" rx="8" fill="${c.n}" opacity="0.95"/>`;
    deco += `<rect x="-64" y="-192" width="128" height="68" rx="4" fill="none" stroke="${darken(c.n, 0.3)}" stroke-width="2.5" opacity="0.7"/>`;
    deco += flower(0, -158, 20, 8, darken(c.b, 0.1), c.a);
  }
  let out = shape(body, c.a, deco);
  if (o.cork) {
    out += shape('M -56 -336 L -50 -392 C -20 -400 20 -400 50 -392 L 56 -336 Z', mix(C.kraft, C.woodLight, 0.4), dotsScatter(-56, -396, 112, 60, 14, darken(C.kraft, 0.35), 1.5, 3.2, r, 0.6), { sw: 5.5 });
    out += ell(0, -392, 50, 9, lighten(C.kraft, 0.25), { stroke: INK, sw: 4.5 });
  } else if (o.lid) {
    out += shape('M -90 -336 C -86 -368 -50 -382 0 -382 C 50 -382 86 -368 90 -336 Z', o.lid, shadeFill('M 20 -390 C 70 -370 80 -350 80 -330 L 110 -330 L 110 -390 Z', darken(o.lid, 0.5), 0.2), { sw: 5.5 });
    out += circ(0, -392, 16, lighten(o.lid, 0.15), { stroke: INK, sw: 5 });
  } else {
    out += ell(0, -336, 82, 16, darken(c.a, 0.35), { stroke: INK, sw: 5.5 }) + ell(0, -336, 62, 10, darken(c.a, 0.55));
  }
  return out;
}

export function pitcher(c: Ctx): string {
  const r = c.rng;
  const handle = stroke('M 76 -302 C 176 -306 190 -160 116 -104', INK, 42) + stroke('M 76 -302 C 176 -306 190 -160 116 -104', c.a, 29);
  const body =
    'M -66 -6 C -160 -42 -172 -168 -118 -246 C -92 -282 -58 -292 -52 -320 C -48 -340 -62 -350 -88 -362 C -102 -368 -118 -380 -116 -392 C -78 -392 -52 -376 -24 -366 L 34 -364 C 42 -340 56 -320 70 -304 C 110 -270 160 -210 152 -128 C 146 -64 104 -22 68 -6 C 30 8 -34 8 -66 -6 Z';
  let deco = shadeFill('M 40 -370 C 150 -290 150 -90 64 -6 L 180 -6 L 180 -370 Z', darken(c.a, 0.55), 0.2);
  deco += dotsScatter(-130, -380, 260, 380, 30, lighten(c.a, 0.35), 1.4, 3.6, r, 0.4);
  deco += `<path d="M -146 -120 Q 0 -90 146 -120" fill="none" stroke="${darken(c.a, 0.35)}" stroke-width="3.5" opacity="0.32"/>`;
  deco += `<path d="M -130 -190 Q 0 -160 130 -190" fill="none" stroke="${darken(c.a, 0.35)}" stroke-width="3" opacity="0.28"/>`;
  deco += hl('M -116 -70 C -140 -120 -136 -190 -108 -232', 0.32, 14);
  deco += `<ellipse cx="-104" cy="-386" rx="20" ry="8" fill="${darken(c.a, 0.5)}" transform="rotate(-28 -104 -386)"/>`;
  return handle + shape(body, c.a, deco);
}

export function planter(c: Ctx, o: { plant?: boolean; colors?: string[]; tall?: boolean } = {}): string {
  const r = c.rng;
  const wTop = o.tall ? 116 : 138;
  const wBot = o.tall ? 86 : 100;
  const H = o.tall ? 250 : 200;
  let out = '';
  const rimY = -H;
  if (o.plant) out += plantSprig(r, rimY - 6, o.tall ? 330 : 300, o.colors ?? [C.sage, C.moss, C.forestMid]);
  const body = `M ${-wBot} 0 C ${-wBot - 6} ${-H * 0.3} ${-wTop + 6} ${-H * 0.8} ${-wTop} ${rimY + 16} L ${-wTop} ${rimY} L ${wTop} ${rimY} L ${wTop} ${rimY + 16} C ${wTop - 6} ${-H * 0.8} ${wBot + 6} ${-H * 0.3} ${wBot} 0 C ${wBot * 0.5} 8 ${-wBot * 0.5} 8 ${-wBot} 0 Z`;
  let deco = shadeFill(`M 40 ${-H - 4} C ${wTop + 30} ${-H * 0.7} ${wBot + 20} -20 ${wBot * 0.5} 12 L ${wTop + 60} 12 L ${wTop + 60} ${-H - 4} Z`, darken(c.a, 0.55), 0.22);
  deco += dotsScatter(-wTop, -H + 20, wTop * 2, H - 20, 32, darken(c.a, 0.38), 1.5, 4, r, 0.45);
  // breaking rust at the rim
  const rust = c.b;
  deco += `<path d="M ${-wTop - 4} ${rimY - 4} L ${wTop + 4} ${rimY - 4} L ${wTop + 4} ${rimY + 34} C ${wTop * 0.4} ${rimY + 58} ${wTop * 0.2} ${rimY + 22} 0 ${rimY + 34} C ${-wTop * 0.3} ${rimY + 48} ${-wTop * 0.6} ${rimY + 26} ${-wTop - 4} ${rimY + 38} Z" fill="${rust}" opacity="0.9"/>`;
  deco += `<path d="M ${-wTop + 8} ${rimY + 54} Q ${-wTop * 0.4} ${rimY + 70} 0 ${rimY + 56} T ${wTop - 8} ${rimY + 58}" fill="none" stroke="${darken(rust, 0.35)}" stroke-width="4" opacity="0.5"/>`;
  deco += hl(`M ${-wBot + 22} -24 C ${-wBot + 12} ${-H * 0.36} ${-wTop + 26} ${-H * 0.68} ${-wTop + 24} ${rimY + 44}`, 0.3, 14);
  const rimBand = shape(`M ${-wTop - 8} ${rimY - 2} L ${wTop + 8} ${rimY - 2} L ${wTop + 8} ${rimY + 20} L ${-wTop - 8} ${rimY + 20} Z`, darken(c.a, 0.08), hl(`M ${-wTop + 10} ${rimY + 6} L ${-wTop + 10} ${rimY + 14}`, 0.4, 8), { sw: 5.5 });
  const soil = ell(0, rimY - 2, wTop - 8, 16, '#4B3524', { stroke: INK, sw: 5 });
  out += shape(body, c.a, deco) + soil + rimBand;
  return out;
}

export function roaster(c: Ctx): string {
  const r = c.rng;
  const handle = (dir: number) =>
    stroke(`M ${dir * 224} -150 C ${dir * 306} -168 ${dir * 300} -92 ${dir * 216} -88`, INK, 40) +
    stroke(`M ${dir * 224} -150 C ${dir * 306} -168 ${dir * 300} -92 ${dir * 216} -88`, darken(c.a, 0.06), 27);
  const body = 'M -228 -162 C -224 -84 -160 -10 -96 0 L 96 0 C 160 -10 224 -84 228 -162 Z';
  let deco = shadeFill('M 60 -170 C 150 -140 160 -40 90 8 L 240 8 L 240 -170 Z', darken(c.a, 0.55), 0.2);
  deco += dotsScatter(-220, -160, 440, 150, 30, darken(c.a, 0.4), 1.5, 3.6, r, 0.45);
  deco += `<path d="M -206 -112 Q 0 -86 206 -112" fill="none" stroke="${darken(c.a, 0.35)}" stroke-width="3.5" opacity="0.35"/>`;
  deco += hl('M -176 -130 C -168 -90 -136 -52 -100 -34', 0.3, 14);
  const rim = ell(0, -162, 228, 40, darken(c.a, 0.1), { stroke: INK, sw: 5.5 }) + ell(0, -160, 202, 29, darken(c.a, 0.42)) + `<path d="M -170 -156 Q 0 -124 170 -156" fill="none" stroke="${darken(c.a, 0.55)}" stroke-width="3" opacity="0.4"/>`;
  return handle(-1) + handle(1) + shape(body, c.a, deco) + rim;
}

export function handi(c: Ctx): string {
  const r = c.rng;
  const body = 'M -168 -252 C -214 -180 -196 -62 -118 -14 C -70 8 70 8 118 -14 C 196 -62 214 -180 168 -252 Z';
  let deco = shadeFill('M 40 -260 C 160 -210 160 -50 76 8 L 230 8 L 230 -260 Z', darken(c.a, 0.55), 0.22);
  deco += hl('M -158 -196 C -172 -142 -154 -80 -112 -44', 0.3, 15);
  deco += dotsScatter(-190, -250, 380, 240, 34, darken(c.a, 0.4), 1.5, 3.8, r, 0.4);
  deco += `<path d="M -186 -130 Q 0 -100 186 -130" fill="none" stroke="${darken(c.a, 0.35)}" stroke-width="3.5" opacity="0.32"/>`;
  const rim = ell(0, -252, 172, 36, darken(c.a, 0.12), { stroke: INK, sw: 5.5 });
  // lid
  let lid = '';
  const lidCol = c.b;
  lid += shape('M -174 -258 C -170 -324 -96 -362 0 -362 C 96 -362 170 -324 174 -258 C 120 -236 -120 -236 -174 -258 Z', lidCol, shadeFill('M 30 -370 C 120 -340 150 -300 160 -250 L 200 -250 L 200 -370 Z', darken(lidCol, 0.5), 0.2) + hl('M -128 -276 C -104 -318 -52 -340 0 -342', 0.32, 13) + dotsScatter(-150, -350, 300, 90, 12, darken(lidCol, 0.35), 1.4, 3.2, r, 0.5), { sw: 5.5 });
  lid += ell(0, -258, 174, 28, darken(lidCol, 0.2), { stroke: INK, sw: 5.5 });
  lid += shape('M -26 -350 C -30 -376 -14 -386 0 -386 C 14 -386 30 -376 26 -350 Z', darken(lidCol, 0.1), '', { sw: 5.5 });
  lid += ell(0, -386, 28, 9, lighten(lidCol, 0.2), { stroke: INK, sw: 5 });
  return shape(body, c.a, deco) + rim + lid;
}

export function plateRound(c: Ctx, o: { motif?: 'flowers' | 'olive' | 'ring'; stand?: boolean } = {}): string {
  const r = c.rng;
  const cy = -212;
  let out = '';
  if (o.stand) {
    out += stroke('M -112 0 L -64 -96', INK, 16) + stroke('M 112 0 L 64 -96', INK, 16);
    out += stroke('M -112 0 L -64 -96', darken(c.d, 0), 8) + stroke('M 112 0 L 64 -96', darken(c.d, 0), 8);
  }
  const outer = `M 0 ${cy - 196} A 196 196 0 1 1 -0.1 ${cy - 196} Z`;
  let deco = '';
  // rim rim
  deco += `<circle cx="0" cy="${cy}" r="196" fill="none" stroke="${darken(c.a, 0.35)}" stroke-width="20" opacity="0.4"/>`;
  deco += `<circle cx="0" cy="${cy}" r="162" fill="${lighten(c.a, 0.16)}"/>`;
  deco += `<circle cx="0" cy="${cy}" r="162" fill="none" stroke="${darken(c.a, 0.35)}" stroke-width="3" opacity="0.6"/>`;
  const motif = o.motif ?? 'flowers';
  if (motif === 'flowers') {
    const pc = [c.b, c.c, c.n];
    const pts = [
      [-74, -62, 36],
      [56, -94, 30],
      [86, 24, 34],
      [-24, 54, 40],
      [-96, 34, 24],
      [14, -24, 26],
      [118, -52, 20],
      [-8, 108, 22],
    ];
    pts.forEach(([dx, dy, rad], i) => {
      deco += flower(dx, dy + cy + 20, rad, i % 2 ? 6 : 8, pc[i % 3], darken(c.b, 0.25), { rotate: i * 17 });
    });
    deco += dotsScatter(-150, cy - 150, 300, 300, 26, darken(pc[0], 0.15), 2.5, 5.5, r, 0.8);
  } else if (motif === 'olive') {
    deco += `<path d="M -110 ${cy + 70} Q -30 ${cy + 10} 40 ${cy - 4} T 118 ${cy - 76}" fill="none" stroke="${C.olive}" stroke-width="6" stroke-linecap="round"/>`;
    const leaves: Array<[number, number, number, number]> = [
      [-86, 52, 44, -0.7],
      [-64, 46, 40, -2.5],
      [-36, 22, 46, -0.5],
      [-12, 14, 42, -2.6],
      [18, 0, 44, -0.75],
      [44, -8, 40, -2.4],
      [72, -30, 40, -0.6],
      [94, -44, 36, -2.3],
    ];
    for (const [lx, ly, len, ang] of leaves) {
      deco += `<path d="${leafPath(lx, cy + ly, len, 9, ang)}" fill="${C.olive}" opacity="0.9"/>`;
      deco += `<circle cx="${f(lx + Math.cos(ang) * len * 1.25)}" cy="${f(cy + ly + Math.sin(ang) * len * 1.25)}" r="8" fill="${c.d}"/>`;
    }
    deco += `<circle cx="0" cy="${cy}" r="132" fill="none" stroke="${C.olive}" stroke-width="3" stroke-dasharray="3 14" stroke-linecap="round" opacity="0.75"/>`;
  } else {
    deco += `<circle cx="0" cy="${cy}" r="118" fill="none" stroke="${darken(c.a, 0.3)}" stroke-width="4" opacity="0.6"/>`;
    deco += `<circle cx="0" cy="${cy}" r="80" fill="none" stroke="${darken(c.a, 0.3)}" stroke-width="4" opacity="0.5"/>`;
    deco += flower(0, cy, 52, 10, c.b, c.a);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      deco += `<circle cx="${f(Math.cos(a) * 140)}" cy="${f(cy + Math.sin(a) * 140)}" r="6" fill="${c.b}" opacity="0.8"/>`;
    }
  }
  deco += `<path d="M -150 ${cy - 100} A 180 180 0 0 1 -40 ${cy - 176}" fill="none" stroke="#FFFFFF" stroke-width="14" opacity="0.3" stroke-linecap="round"/>`;
  out += shape(outer, c.a, deco, { sw: 5.5 });
  return out;
}

export function platterOval(c: Ctx, o: { motif?: 'olive' | 'plain' } = {}): string {
  const r = c.rng;
  const cy = -96;
  const rx = 260;
  const ry = 118;
  let out = '';
  // pedestal shadow/side
  out += shape(`M -${rx} ${cy} C -${rx + 6} ${cy + 56} -120 ${cy + 92} 0 ${cy + 92} C 120 ${cy + 92} ${rx + 6} ${cy + 56} ${rx} ${cy} Z`, darken(c.a, 0.22), '', { sw: 5.5 });
  let deco = '';
  deco += `<ellipse cx="0" cy="${cy}" rx="${rx - 26}" ry="${ry - 22}" fill="${lighten(c.a, 0.2)}" stroke="${darken(c.a, 0.3)}" stroke-width="3.5" opacity="0.9"/>`;
  if ((o.motif ?? 'olive') === 'olive') {
    const pts: Array<[number, number, number]> = [
      [-170, 12, -0.35],
      [-124, -14, -0.6],
      [-74, -22, -0.1],
      [-20, -16, -0.55],
      [34, -22, -0.2],
      [90, -14, -0.5],
      [146, 6, -0.15],
    ];
    deco += `<path d="M -190 ${cy + 22} Q -90 ${cy - 36} 10 ${cy - 28} T 190 ${cy - 6}" fill="none" stroke="${C.olive}" stroke-width="6" stroke-linecap="round"/>`;
    for (const [lx, dy, ang] of pts) {
      deco += `<path d="${leafPath(lx, cy + dy, 50, 10, ang - 0.9)}" fill="${C.olive}" opacity="0.92"/>`;
      deco += `<path d="${leafPath(lx + 12, cy + dy + 4, 46, 9, ang + 1.0)}" fill="${C.moss}" opacity="0.85"/>`;
    }
    deco += dotsScatter(-70, cy - 12, 140, 22, 6, c.d, 6, 9, r, 0.85);
  } else {
    deco += dotsScatter(-rx + 50, cy - 80, rx * 2 - 100, 160, 30, darken(c.a, 0.35), 2, 5, r, 0.4);
  }
  deco += `<path d="M -220 ${cy - 34} A 236 100 0 0 1 -70 ${cy - 92}" fill="none" stroke="#FFFFFF" stroke-width="14" opacity="0.32" stroke-linecap="round"/>`;
  out += shape(`M -${rx} ${cy} A ${rx} ${ry} 0 1 0 ${rx} ${cy} A ${rx} ${ry} 0 1 0 -${rx} ${cy} Z`, c.a, deco, { sw: 5.5 });
  return out;
}

export function dinnerSet(c: Ctx): string {
  const r = c.rng;
  let out = '';
  // standing plate behind
  const back = plateRound({ ...c, a: c.a, b: c.b }, { motif: 'ring', stand: false });
  out += `<g transform="translate(96 -2) scale(0.84)">${back}</g>`;
  // stack of plates
  for (let i = 0; i < 4; i++) {
    const y = -16 - i * 30;
    const w = 190 - i * 2;
    out += shape(`M ${-w} ${y} C ${-w} ${y + 26} ${w} ${y + 26} ${w} ${y} L ${w - 8} ${y - 14} C ${w - 20} ${y - 4} ${-w + 20} ${y - 4} ${-w + 8} ${y - 14} Z`, i % 2 ? lighten(c.a, 0.12) : c.a, `<ellipse cx="0" cy="${y + 4}" rx="${w - 26}" ry="8" fill="${darken(c.a, 0.3)}" opacity="0.5"/>` + dotsScatter(-w + 20, y - 8, w * 2 - 40, 26, 8, darken(c.a, 0.38), 1.5, 3.4, r, 0.5), { sw: 5.5 });
    out += ell(0, y - 10 + 2, w - 22, 15, i === 3 ? lighten(c.a, 0.28) : lighten(c.a, 0.2), { stroke: INK, sw: 4.5 });
    out += ell(0, y - 9, w - 66, 8, darken(c.a, 0.16), { opacity: 0.7 });
  }
  return out;
}

// ---------------------------------------------------------------------------
// Diyas, candles, incense, burners
// ---------------------------------------------------------------------------

export function flame(x: number, y: number, s = 1, rng?: Rng): string {
  const sway = rng ? rng.range(-5, 5) : 2;
  const outer = `M ${x} ${y} C ${x - 15 * s} ${y - 16 * s} ${x - 11 * s + sway} ${y - 40 * s} ${x + sway} ${y - 62 * s} C ${x + 12 * s + sway} ${y - 38 * s} ${x + 15 * s} ${y - 16 * s} ${x} ${y} Z`;
  const inner = `M ${x} ${y - 6 * s} C ${x - 7 * s} ${y - 16 * s} ${x - 5 * s + sway} ${y - 28 * s} ${x + sway * 0.6} ${y - 40 * s} C ${x + 6 * s + sway * 0.6} ${y - 28 * s} ${x + 7 * s} ${y - 16 * s} ${x} ${y - 6 * s} Z`;
  const glow = `<circle cx="${x}" cy="${f(y - 26 * s)}" r="${f(46 * s)}" fill="#FFD68A" opacity="0.35" filter="url(#blur14)"/>`;
  return glow + `<path d="${outer}" fill="#E8993B"/>` + `<path d="${inner}" fill="#FFE7A8"/>`;
}

export function diya(c: Ctx, o: { flameOn?: boolean; s?: number } = {}): string {
  const r = c.rng;
  const s = o.s ?? 1;
  return `<g transform="scale(${f(s)})">${shape('M -128 -22 C -120 14 -56 34 0 34 C 56 34 120 14 128 -22 C 100 4 50 14 0 14 C -50 14 -100 4 -128 -22 Z', c.a, shadeFill('M 20 0 C 80 0 120 -10 140 -26 L 140 40 L 0 40 Z', darken(c.a, 0.5), 0.25) + gloss('M -90 2 C -60 12 -30 16 -4 16', '#FFFFFF', 0.3, 8), { sw: 5.5 })}${shape('M -128 -22 C -100 6 -50 16 0 16 C 50 16 100 6 128 -22 C 80 -8 -80 -8 -128 -22 Z', darken(c.a, 0.3), '', { sw: 4.5 })}<path d="M -34 -6 L 34 -6" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>${o.flameOn === false ? '' : flame(-4, -8, 1.25, r)}</g>`;
}

export function diyaSet(c: Ctx): string {
  const r = c.rng;
  const specs: Array<[number, number, number]> = [
    [-196, 30, 0.82],
    [-74, 78, 0.92],
    [62, 36, 0.86],
    [184, 68, 0.8],
    [-130, -86, 0.74],
    [140, -70, 0.78],
  ];
  let out = '';
  specs.forEach(([x, y, s], i) => {
    out += `<g transform="translate(${x} ${y}) rotate(${f(r.range(-8, 8))})"><ellipse cx="10" cy="${f(26 * s)}" rx="${f(100 * s)}" ry="${f(13 * s)}" fill="#2A1A10" opacity="0.22" filter="url(#blur6)"/></g>`;
  });
  specs.forEach(([x, y, s], i) => {
    const shades = [c.a, darken(c.a, 0.1), lighten(c.a, 0.08), c.a, lighten(c.a, 0.12), darken(c.a, 0.06)];
    out += `<g transform="translate(${x} ${y}) rotate(${f(r.range(-8, 8))})">${diya({ ...c, a: shades[i] }, { s, flameOn: i !== 2 })}</g>`;
  });
  return out;
}

export function incenseTower(c: Ctx): string {
  const r = c.rng;
  const body = 'M -72 0 C -64 -70 -36 -150 -22 -290 C -18 -322 -10 -336 0 -336 C 10 -336 18 -322 22 -290 C 36 -150 64 -70 72 0 C 30 10 -30 10 -72 0 Z';
  let deco = shadeFill('M 14 -350 C 60 -220 80 -80 60 10 L 110 10 L 110 -350 Z', darken(c.a, 0.55), 0.22);
  // pierced smoke trails
  const holes: Array<[number, number, number]> = [
    [2, -268, 8],
    [-6, -240, 9],
    [4, -212, 10],
    [-8, -180, 11],
    [6, -146, 12],
    [-8, -108, 12],
    [4, -70, 13],
    [-4, -36, 13],
  ];
  for (const [hx, hy, hr] of holes) {
    deco += `<circle cx="${hx}" cy="${hy}" r="${hr}" fill="${darken(c.a, 0.62)}"/>`;
    deco += `<path d="M ${hx - hr} ${hy} A ${hr} ${hr} 0 0 0 ${hx + hr} ${hy}" fill="none" stroke="${lighten(c.a, 0.35)}" stroke-width="3" opacity="0.6"/>`;
  }
  deco += hl('M -48 -36 C -44 -90 -30 -150 -20 -210', 0.3, 13);
  deco += dotsScatter(-60, -300, 120, 290, 16, darken(c.a, 0.35), 1.4, 3.2, r, 0.4);
  const top = ell(0, -336, 24, 9, darken(c.a, 0.4), { stroke: INK, sw: 5 });
  const stick = stroke('M 0 -338 L 6 -452', INK, 9) + stroke('M 0 -338 L 6 -452', '#8C5A3C', 5);
  const ember = circ(6, -452, 7, '#E8993B') + circ(6, -452, 3.5, '#FFE7A8');
  const smoke = `<path d="M 8 -462 C -22 -500 34 -520 6 -560 C -16 -590 28 -608 14 -646" fill="none" stroke="#8D8378" stroke-width="7" stroke-linecap="round" opacity="0.35" filter="url(#roughSoft)"/><path d="M 14 -468 C 38 -496 6 -528 26 -560 C 42 -584 18 -602 28 -624" fill="none" stroke="#8D8378" stroke-width="4" stroke-linecap="round" opacity="0.25" filter="url(#roughSoft)"/>`;
  return shape(body, c.a, deco) + top + stick + ember + smoke;
}

export function incenseSticks(c: Ctx): string {
  const r = c.rng;
  // small leaf-shaped ceramic holder with sticks fanning up
  let out = '';
  const sticks: Array<[number, number]> = [
    [-42, -150],
    [-22, -186],
    [0, -204],
    [22, -180],
    [44, -146],
  ];
  for (const [tx, ty] of sticks) {
    out += stroke(`M ${tx * 0.3} -22 L ${tx} ${ty}`, INK, 9) + stroke(`M ${tx * 0.3} -22 L ${tx} ${ty}`, '#8A5D3D', 5);
    out += circ(tx, ty, 7, '#E8993B') + circ(tx, ty, 3.2, '#FFE7A8');
  }
  const smoke = `<path d="M 0 -212 C -34 -250 26 -276 0 -316 C -22 -350 30 -372 10 -414" fill="none" stroke="#8D8378" stroke-width="7" stroke-linecap="round" opacity="0.32" filter="url(#roughSoft)"/>`;
  const holder = shape('M -124 -8 C -116 -42 -60 -62 0 -62 C 60 -62 116 -42 124 -8 C 90 8 -90 8 -124 -8 Z', c.a, shadeFill('M 20 -70 C 80 -60 120 -40 140 -8 L 160 20 L 0 20 Z', darken(c.a, 0.5), 0.25) + gloss('M -84 -24 C -54 -42 -18 -48 14 -48', '#FFFFFF', 0.3, 8) + dotsScatter(-100, -56, 200, 44, 16, darken(c.a, 0.35), 1.4, 3, r, 0.45), { sw: 5.5 });
  const groove = stroke('M -56 -46 Q 0 -30 56 -46', INK, 4, { opacity: 0.65 });
  return out + smoke + holder + groove;
}

export function incenseCones(c: Ctx): string {
  const r = c.rng;
  let out = '';
  // box
  const box = shape('M -170 -8 L -150 -118 L 150 -118 L 170 -8 Z', c.b, dotsScatter(-150, -118, 300, 108, 18, lighten(c.b, 0.3), 2, 4.5, r, 0.6) + `<rect x="-116" y="-98" width="232" height="62" rx="6" fill="${c.n}" opacity="0.94"/><rect x="-104" y="-88" width="208" height="42" rx="4" fill="none" stroke="${darken(c.b, 0.3)}" stroke-width="2.5" opacity="0.6"/>` + flower(0, -67, 17, 8, c.a, darken(c.b, 0.2)) + shadeFill('M 80 -130 C 130 -100 140 -40 120 -4 L 190 -4 L 190 -130 Z', darken(c.b, 0.5), 0.22), { sw: 5.5 });
  out += box;
  out += shape('M -150 -118 L 150 -118 L 140 -134 L -140 -134 Z', lighten(c.b, 0.15), '', { sw: 5 });
  // cones in front
  const cone = (x: number, y: number, s: number, col: string) =>
    `<g transform="translate(${x} ${y}) scale(${s})">` +
    `<ellipse cx="6" cy="4" rx="52" ry="10" fill="#2A1A10" opacity="0.22" filter="url(#blur6)"/>` +
    shape('M -40 0 C -34 -34 -16 -84 0 -110 C 16 -84 34 -34 40 0 C 16 8 -16 8 -40 0 Z', col, shadeFill('M 8 -116 C 30 -70 42 -28 40 6 L 70 6 L 70 -116 Z', darken(col, 0.5), 0.25) + `<path d="M -30 -14 Q 0 -6 30 -14" fill="none" stroke="${darken(col, 0.4)}" stroke-width="3" opacity="0.6"/><path d="M -24 -36 Q 0 -28 24 -36" fill="none" stroke="${darken(col, 0.4)}" stroke-width="3" opacity="0.5"/>`, { sw: 5 }) +
    `</g>`;
  out += cone(-84, 52, 0.92, darken(c.a, 0.12)) + cone(24, 72, 1.0, c.a) + cone(118, 44, 0.8, lighten(c.a, 0.1));
  return out;
}

export function candleJar(c: Ctx, o: { label?: boolean; color?: string } = {}): string {
  const r = c.rng;
  const glass = o.color ?? c.a;
  const w = 118;
  const h = 252;
  const body = `M ${-w + 26} 0 C ${-w} 0 ${-w} -20 ${-w} -44 L ${-w} ${-h + 22} C ${-w} ${-h + 4} ${-w + 14} ${-h} ${-w + 30} ${-h} L ${w - 30} ${-h} C ${w - 14} ${-h} ${w} ${-h + 4} ${w} ${-h + 22} L ${w} -44 C ${w} -20 ${w} 0 ${w - 26} 0 Z`;
  let deco = `<rect x="${-w}" y="${-h + 40}" width="${w * 2}" height="${h - 70}" fill="${lighten(glass, 0.2)}" opacity="0.55"/>`;
  deco += shadeFill(`M 30 ${-h - 10} C 120 ${-h * 0.6} 110 -30 70 10 L 160 10 L 160 ${-h - 10} Z`, darken(glass, 0.55), 0.3);
  deco += `<rect x="${-w + 8}" y="${-h + 44}" width="20" height="${h - 110}" rx="10" fill="#FFFFFF" opacity="0.34"/>`;
  deco += `<rect x="-72" y="${-h + 116}" width="144" height="92" rx="8" fill="${c.n}" opacity="0.95"/>`;
  deco += `<rect x="-62" y="${-h + 126}" width="124" height="72" rx="4" fill="none" stroke="${darken(c.n, 0.3)}" stroke-width="2.5" opacity="0.7"/>`;
  deco += flower(0, -h + 162, 24, 8, c.b, darken(c.b, 0.2));
  const wax = ell(0, -h + 8, w - 18, 15, '#F6EFE0', { stroke: INK, sw: 4.5 });
  const wick = stroke('M 0 -h + 4 L 2 ' + (-h - 14), INK, 6);
  const fl = flame(2, -h - 12, 1.15, r);
  // little wooden coaster
  const coaster = shape('M -142 0 C -136 18 136 18 142 0 L 136 -12 C 80 4 -80 4 -136 -12 Z', mix(C.wood, C.woodLight, 0.4), '', { sw: 5 });
  return coaster + fl + shape(body, glass, deco, { sw: 5.5 }) + wax + wick;
}

export function candleTapers(c: Ctx): string {
  const r = c.rng;
  let out = '';
  // ceramic tray
  const tray = shape('M -200 -6 C -190 22 190 22 200 -6 L 190 -26 C 120 -12 -120 -12 -190 -26 Z', c.b, gloss('M -150 -12 C -100 -4 -50 0 0 0', '#FFFFFF', 0.3, 8), { sw: 5.5 });
  out += tray;
  const specs: Array<{ x: number; h: number; w: number }> = [
    { x: -96, h: 196, w: 42 },
    { x: 0, h: 252, w: 46 },
    { x: 98, h: 176, w: 40 },
  ];
  for (const s of specs) {
    const y0 = -24;
    const top = y0 - s.h;
    const body = `M ${s.x - s.w / 2} ${y0} L ${s.x - s.w / 2} ${top + s.w * 0.35} C ${s.x - s.w / 2} ${top - 6} ${s.x + s.w / 2} ${top - 6} ${s.x + s.w / 2} ${top + s.w * 0.35} L ${s.x + s.w / 2} ${y0} Z`;
    let deco = shadeFill(`M ${s.x + 4} ${top - 6} C ${s.x + s.w} ${top + 40} ${s.x + s.w} ${y0 - 30} ${s.x + s.w * 0.5} ${y0} L ${s.x + s.w + 14} ${y0} L ${s.x + s.w + 14} ${top - 6} Z`, darken(c.a, 0.5), 0.24);
    // honeycomb cells
    for (let row = 0; row < Math.floor(s.h / 24); row++) {
      for (let col = 0; col < 2; col++) {
        const hx = s.x - s.w / 4 + col * (s.w / 2) + (row % 2 ? s.w / 8 : 0) - s.w / 8;
        const hy = top + 28 + row * 22;
        deco += `<path d="M ${f(hx)} ${f(hy - 8)} l 7 4 l 0 8 l -7 4 l -7 -4 l 0 -8 Z" fill="none" stroke="${darken(c.a, 0.38)}" stroke-width="2.6" opacity="0.7"/>`;
      }
    }
    deco += gloss(`M ${s.x - s.w / 2 + 8} ${y0 - 18} L ${s.x - s.w / 2 + 8} ${top + 24}`, '#FFFFFF', 0.35, 7);
    out += shape(body, c.a, deco, { sw: 5 }) + stroke(`M ${s.x} ${top - 2} L ${s.x} ${top - 16}`, INK, 6) + flame(s.x, top - 14, 1.05, r);
  }
  return out;
}

export function candlePot(c: Ctx): string {
  const r = c.rng;
  // stoneware pot with candle inside
  const pot = 'M -118 0 C -156 -30 -160 -120 -128 -168 L -118 -186 L 118 -186 L 128 -168 C 160 -120 156 -30 118 0 C 60 12 -60 12 -118 0 Z';
  let deco = shadeFill('M 40 -200 C 140 -150 140 -40 70 10 L 180 10 L 180 -200 Z', darken(c.a, 0.55), 0.22);
  deco += dotsScatter(-130, -180, 260, 170, 26, lighten(c.a, 0.35), 1.5, 3.8, r, 0.45);
  deco += `<path d="M -150 -86 Q 0 -60 150 -86" fill="none" stroke="${darken(c.a, 0.38)}" stroke-width="3.5" opacity="0.45"/>`;
  deco += gloss('M -112 -30 C -128 -66 -128 -116 -112 -146', '#FFFFFF', 0.3, 12);
  const rim = ell(0, -186, 120, 22, darken(c.a, 0.14), { stroke: INK, sw: 5.5 });
  const wax = ell(0, -184, 92, 15, '#F4EBDA', { stroke: INK, sw: 4.5 });
  const wick = stroke('M 0 -182 L 0 -198', INK, 6);
  return flame(0, -196, 1.2, r) + shape(pot, c.a, deco) + rim + wax + wick;
}

export function oilBurner(c: Ctx): string {
  const r = c.rng;
  let out = '';
  // bowl base
  const bowl = 'M -128 -156 C -124 -80 -78 -22 -50 -12 L 50 -12 C 78 -22 124 -80 128 -156 Z';
  let deco = shadeFill('M 30 -160 C 100 -130 100 -40 54 -6 L 160 -6 L 160 -160 Z', darken(c.a, 0.55), 0.22) + gloss('M -98 -134 C -92 -92 -70 -56 -48 -38', '#FFFFFF', 0.3, 12) + dotsScatter(-120, -150, 240, 130, 18, darken(c.a, 0.38), 1.4, 3.4, r, 0.42);
  out += shape(bowl, c.a, deco);
  // stem/foot
  out += shape('M -64 -14 L -74 0 L 74 0 L 64 -14 Z', darken(c.a, 0.15), '', { sw: 5 });
  const rim = ell(0, -156, 128, 26, darken(c.a, 0.1), { stroke: INK, sw: 5.5 }) + ell(0, -155, 108, 18, darken(c.a, 0.48));
  out += rim;
  // pierced crown
  const crown = 'M -104 -164 C -108 -236 -70 -292 0 -292 C 70 -292 108 -236 104 -164 C 70 -148 -70 -148 -104 -164 Z';
  let cdeco = shadeFill('M 20 -300 C 90 -260 100 -190 84 -156 L 140 -156 L 140 -300 Z', darken(c.a, 0.5), 0.24);
  const holes: Array<[number, number, number]> = [[-44, -196, 11], [10, -206, 12], [54, -196, 11], [-26, -234, 11], [30, -236, 11], [2, -264, 12]];
  for (const [hx, hy, hr] of holes) cdeco += `<circle cx="${hx}" cy="${hy}" r="${hr}" fill="${darken(c.a, 0.62)}"/><path d="M ${hx - hr} ${hy} A ${hr} ${hr} 0 0 0 ${hx + hr} ${hy}" fill="none" stroke="${lighten(c.a, 0.3)}" stroke-width="3" opacity="0.5"/>`;
  cdeco += gloss('M -76 -192 C -72 -230 -50 -262 -18 -276', '#FFFFFF', 0.3, 11);
  out += shape(crown, c.a, cdeco, { sw: 5.5 });
  out += circ(0, -294, 14, lighten(c.a, 0.1), { stroke: INK, sw: 5 });
  // smoke curl from holes
  out += `<path d="M 2 -290 C -26 -330 30 -350 6 -392 C -14 -424 26 -444 10 -478" fill="none" stroke="#8B8176" stroke-width="7" stroke-linecap="round" opacity="0.3" filter="url(#roughSoft)"/>`;
  return out;
}

export function diffuserPot(c: Ctx): string {
  const r = c.rng;
  let out = '';
  // reeds
  const reeds: Array<[number, number]> = [[-78, -420], [-40, -452], [-10, -470], [26, -446], [64, -418], [92, -388]];
  for (const [tx, ty] of reeds) {
    out += stroke(`M ${tx * 0.18} -150 Q ${tx * 0.5} ${ty * 0.6} ${tx} ${ty}`, INK, 7.5) + stroke(`M ${tx * 0.18} -150 Q ${tx * 0.5} ${ty * 0.6} ${tx} ${ty}`, '#B48C5C', 4);
  }
  const body = 'M -122 -10 C -168 -60 -164 -200 -118 -236 C -104 -248 -92 -252 -92 -272 L -92 -282 L 92 -282 L 92 -272 C 92 -252 104 -248 118 -236 C 164 -200 168 -60 122 -10 C 70 8 -70 8 -122 -10 Z';
  let deco = shadeFill('M 40 -300 C 150 -230 150 -70 76 10 L 200 10 L 200 -300 Z', darken(c.a, 0.55), 0.22) + gloss('M -112 -50 C -140 -100 -138 -180 -108 -222', '#FFFFFF', 0.3, 14) + dotsScatter(-130, -250, 260, 240, 24, darken(c.a, 0.38), 1.4, 3.6, r, 0.42);
  deco += `<path d="M -158 -126 Q 0 -98 158 -126" fill="none" stroke="${darken(c.a, 0.35)}" stroke-width="3.5" opacity="0.35"/>`;
  deco += `<rect x="-56" y="-120" width="112" height="70" rx="6" fill="${c.n}" opacity="0.92"/><rect x="-46" y="-110" width="92" height="50" rx="4" fill="none" stroke="${darken(c.n, 0.3)}" stroke-width="2.5" opacity="0.6"/>` + sprig(0, -62, 46, -1.57, c.b, r, 0.9);
  const mouth = ell(0, -282, 92, 17, darken(c.a, 0.14), { stroke: INK, sw: 5.5 }) + ell(0, -281, 74, 11, darken(c.a, 0.5));
  return out + shape(body, c.a, deco) + mouth;
}

export function sprayBottle(c: Ctx): string {
  const r = c.rng;
  let out = '';
  // amber bottle
  const body = 'M -108 0 C -128 0 -132 -14 -132 -34 L -132 -278 C -132 -296 -118 -304 -96 -304 L -40 -304 C -36 -330 -30 -342 -30 -352 L 30 -352 C 30 -342 36 -330 40 -304 L 96 -304 C 118 -304 132 -296 132 -278 L 132 -34 C 132 -14 128 0 108 0 Z';
  let deco = `<rect x="-132" y="-280" width="264" height="190" fill="${lighten(c.a, 0.16)}" opacity="0.5"/>`;
  deco += shadeFill('M 40 -360 C 140 -280 140 -60 80 10 L 180 10 L 180 -360 Z', darken(c.a, 0.55), 0.26);
  deco += `<rect x="-114" y="-270" width="22" height="220" rx="11" fill="#FFFFFF" opacity="0.32"/>`;
  deco += `<rect x="-84" y="-206" width="168" height="108" rx="8" fill="${c.n}" opacity="0.96"/><rect x="-72" y="-194" width="144" height="84" rx="4" fill="none" stroke="${darken(c.n, 0.3)}" stroke-width="2.5" opacity="0.65"/>`;
  deco += sprig(0, -122, 56, -1.57, c.b, r, 1);
  const base = shape(body, c.a, deco, { sw: 5.5 });
  // neck collar + sprayer head
  const collar = shape('M -42 -352 L -46 -384 L 46 -384 L 42 -352 Z', c.metal ?? C.brass, gloss('M -34 -378 L -36 -358', '#FFFFFF', 0.4, 7), { sw: 5 });
  const head = shape('M -40 -384 L -40 -424 C -40 -442 -22 -450 0 -450 L 22 -450 C 46 -450 58 -438 58 -420 L 58 -398 L 40 -398 L 40 -410 C 40 -418 34 -424 24 -424 L 24 -384 Z', darken(c.metal ?? C.brass, 0.12), gloss('M -28 -436 L 22 -440', '#FFFFFF', 0.35, 7), { sw: 5 });
  const nozzle = shape('M 56 -426 L 92 -432 L 92 -412 L 56 -406 Z', c.d, '', { sw: 5 });
  const mist = [0, 1, 2, 3].map((i) => `<circle cx="${112 + i * 22}" cy="${-422 + (i % 2 ? 12 : -8) + i * 2}" r="${5 - i * 0.6}" fill="${C.sageDark}" opacity="${0.5 - i * 0.1}"/>`).join('');
  return base + collar + head + nozzle + mist;
}

export function copperBottle(c: Ctx): string {
  const r = c.rng;
  const body = 'M -62 0 C -92 -8 -106 -46 -106 -96 L -106 -330 C -106 -362 -88 -380 -58 -386 L -46 -394 L -46 -420 L 46 -420 L 46 -394 L 58 -386 C 88 -380 106 -362 106 -330 L 106 -96 C 106 -46 92 -8 62 0 Z';
  let deco = '';
  // hammered dimples
  for (let i = 0; i < 46; i++) {
    const hx = r.range(-88, 88);
    const hy = r.range(-360, -30);
    deco += `<path d="M ${f(hx - 11)} ${f(hy)} a 11 8 0 0 0 22 0" fill="none" stroke="${darken(c.a, 0.38)}" stroke-width="3" opacity="0.5"/>`;
    deco += `<path d="M ${f(hx - 7)} ${f(hy + 2)} a 7 5 0 0 0 14 0" fill="none" stroke="${lighten(c.a, 0.4)}" stroke-width="2.5" opacity="0.55"/>`;
  }
  deco += shadeFill('M 30 -430 C 110 -350 110 -80 60 10 L 160 10 L 160 -430 Z', darken(c.a, 0.55), 0.3);
  deco += gloss('M -84 -70 C -88 -140 -88 -260 -82 -330', '#FFFFFF', 0.42, 12);
  deco += `<path d="M -104 -120 Q 0 -96 104 -120" fill="none" stroke="${darken(c.a, 0.4)}" stroke-width="3" opacity="0.4"/><path d="M -104 -300 Q 0 -278 104 -300" fill="none" stroke="${darken(c.a, 0.4)}" stroke-width="3" opacity="0.4"/>`;
  const cap = shape('M -52 -414 C -54 -452 -30 -466 0 -466 C 30 -466 54 -452 52 -414 C 30 -400 -30 -400 -52 -414 Z', c.metal ?? C.brass, gloss('M -34 -436 C -20 -450 8 -452 24 -446', '#FFFFFF', 0.45, 8) + `<path d="M -40 -422 Q 0 -408 40 -422" fill="none" stroke="${darken(c.metal ?? C.brass, 0.4)}" stroke-width="3" opacity="0.6"/>`, { sw: 5.5 });
  return shape(body, c.a, deco) + cap;
}

export function bathSaltJar(c: Ctx): string {
  const r = c.rng;
  let out = '';
  // glass jar with salt + lavender + cork + scoop
  const jarD = 'M -118 -14 C -142 -14 -144 -36 -144 -58 L -144 -256 C -144 -276 -128 -284 -108 -284 L -80 -284 L -80 -308 L 80 -308 L 80 -284 L 108 -284 C 128 -284 144 -276 144 -256 L 144 -58 C 144 -36 142 -14 118 -14 Z';
  let deco = `<rect x="-144" y="-232" width="288" height="218" fill="${lighten(c.a, 0.2)}"/>`;
  deco += dotsScatter(-136, -224, 272, 196, 90, '#FFFFFF', 3, 7, r, 0.75);
  deco += dotsScatter(-130, -224, 260, 190, 40, darken(c.b, 0.05), 2.5, 5.5, r, 0.8);
  for (let i = 0; i < 9; i++) {
    const lx = r.range(-112, 112);
    const ly = r.range(-216, -44);
    deco += `<path d="M ${f(lx)} ${f(ly)} q 8 -10 4 -20" fill="none" stroke="${C.forestMid}" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="${f(lx + 4)}" cy="${f(ly - 22)}" rx="5" ry="9" fill="${C.mauve}"/>`;
  }
  deco += `<rect x="-126" y="-252" width="20" height="220" rx="10" fill="#FFFFFF" opacity="0.36"/>`;
  deco += shadeFill('M 60 -320 C 150 -240 150 -40 90 0 L 180 0 L 180 -320 Z', darken(c.a, 0.5), 0.2);
  deco += `<rect x="-80" y="-190" width="160" height="84" rx="8" fill="${c.n}" opacity="0.96"/><rect x="-68" y="-179" width="136" height="62" rx="4" fill="none" stroke="${darken(c.n, 0.3)}" stroke-width="2.5" opacity="0.65"/>` + sprig(0, -124, 46, -1.57, C.mauve, r, 1);
  out += shape(jarD, alpha(c.a, 1), deco, { sw: 5.5, fillOpacity: 0.9 });
  // cork
  out += shape('M -78 -308 L -72 -356 C -36 -366 36 -366 72 -356 L 78 -308 Z', mix(C.kraft, C.woodLight, 0.35), dotsScatter(-74, -360, 148, 50, 16, darken(C.kraft, 0.35), 1.5, 3.4, r, 0.6), { sw: 5.5 }) + ell(0, -356, 72, 12, lighten(C.kraft, 0.25), { stroke: INK, sw: 4.5 });
  // wooden scoop with lavender
  out += `<g transform="translate(150 4) rotate(-24)">` + sprig(46, -78, 120, -2.2, C.mauve, r, 0.8) + shape('M -4 -40 C 10 -56 34 -56 44 -38 C 54 -18 46 10 22 12 C 0 14 -16 -18 -4 -40 Z', C.wood, gloss('M 6 -34 C 18 -44 32 -40 38 -28', '#FFFFFF', 0.3, 6), { sw: 5 }) + stroke('M 38 -26 L 112 -78', INK, 17) + stroke('M 38 -26 L 112 -78', C.woodLight, 9) + `</g>`;
  return out;
}

export function steamers(c: Ctx): string {
  const r = c.rng;
  let out = '';
  // stack of 2 round steamers with lid
  const tier = (y: number, w: number) =>
    shape(`M ${-w} ${y} L ${-w} ${y - 72} C ${-w} ${y - 88} ${w} ${y - 88} ${w} ${y - 72} L ${w} ${y} Z`, c.a, `<ellipse cx="0" cy="${y - 34}" rx="${w}" ry="30" fill="none" stroke="${darken(c.a, 0.4)}" stroke-width="3" opacity="0.55"/><ellipse cx="0" cy="${y - 62}" rx="${w}" ry="30" fill="none" stroke="${darken(c.a, 0.4)}" stroke-width="3" opacity="0.45"/>` + gloss(`M ${-w + 18} ${y - 62} L ${-w + 18} ${y - 12}`, '#FFFFFF', 0.3, 12), { sw: 5.5 }) +
    ell(0, y, w, 26, darken(c.a, 0.16), { stroke: INK, sw: 5.5 });
  out += tier(0, 150) + tier(-84, 150);
  out += ell(0, -168, 154, 30, lighten(c.a, 10 ? 0.1 : 0.1), { stroke: INK, sw: 5.5 });
  out += shape('M -150 -172 C -140 -236 -70 -262 0 -262 C 70 -262 140 -236 150 -172 C 96 -150 -96 -150 -150 -172 Z', c.a, gloss('M -104 -190 C -84 -226 -44 -244 0 -246', '#FFFFFF', 0.32, 13) + `<path d="M -124 -196 Q 0 -176 124 -196" fill="none" stroke="${darken(c.a, 0.38)}" stroke-width="3" opacity="0.5"/>` + dotsScatter(-120, -250, 240, 70, 14, darken(c.a, 0.36), 1.4, 3.2, r, 0.45), { sw: 5.5 });
  out += shape('M -26 -256 C -30 -282 -12 -294 0 -294 C 12 -294 30 -282 26 -256 Z', darken(c.a, 0.1), '', { sw: 5 }) + ell(0, -294, 28, 9, lighten(c.a, 0.2), { stroke: INK, sw: 5 });
  return out;
}
