/**
 * Textile drawers: saris, stoles, dupattas, cushions, runners, folded stacks,
 * towels, aprons, curtains, yardage, bandanas and gift-wrap sets.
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
  line,
  mix,
  rect,
  shape,
  shadeFill,
  stripesH,
  stripesV,
  stroke,
  wave,
  type Rng,
} from './core';
import type { Ctx } from './types';

export type PatKind =
  | 'vine'
  | 'lattice'
  | 'medallion'
  | 'buti'
  | 'temple'
  | 'stripes'
  | 'vstripes'
  | 'diamond'
  | 'dots'
  | 'zigzag'
  | 'plain'
  | 'floral'
  | 'ikat'
  | 'honeycomb'
  | 'chikan'
  | 'phulkari'
  | 'mirror'
  | 'scallop'
  | 'stars'
  | 'trellis';

export const diamondPath = (cx: number, cy: number, rx: number, ry: number) =>
  `M ${f(cx)} ${f(cy - ry)} L ${f(cx + rx)} ${f(cy)} L ${f(cx)} ${f(cy + ry)} L ${f(cx - rx)} ${f(cy)} Z`;

/** Draw a repeating textile pattern inside the box (x,y,w,h). Intended for clipped layers. */
export function pattern(kind: PatKind, x: number, y: number, w: number, h: number, col: string, col2: string, c: Ctx, scale = 1): string {
  const r = c.rng;
  let out = '';
  switch (kind) {
    case 'vine': {
      const step = 96 * scale;
      const cols = Math.max(1, Math.round(w / (170 * scale)));
      for (let i = 0; i < cols; i++) {
        const sx = x + ((i + 0.5) * w) / cols;
        let d = `M ${f(sx)} ${f(y + h + 10)}`;
        const seg = h / 4;
        for (let k = 0; k < 4; k++) {
          const dir = (k + i) % 2 ? 1 : -1;
          d += ` Q ${f(sx + dir * 34 * scale)} ${f(y + h - seg * (k + 0.5))} ${f(sx)} ${f(y + h - seg * (k + 1))}`;
        }
        out += `<path d="${d}" fill="none" stroke="${col}" stroke-width="${f(4.5 * scale)}" stroke-linecap="round"/>`;
        for (let k = 0; k < 7; k++) {
          const t = (k + 0.5) / 7;
          const py = y + h - t * h;
          const side = (k + i) % 2 ? 1 : -1;
          const ang = side > 0 ? -0.5 : Math.PI + 0.5;
          if (k % 3 === 1) {
            out += flower(sx + side * 20 * scale, py, 19 * scale, 6, col, col2, { rotate: k * 23 });
          } else {
            out += `<path d="${leafPath(sx + side * 8 * scale, py, 34 * scale, 12 * scale, ang)}" fill="${col}" opacity="0.9"/>`;
          }
        }
      }
      break;
    }
    case 'trellis': {
      const s = 70 * scale;
      for (let d = -h; d < w + h; d += s) {
        out += `<line x1="${f(x + d)}" y1="${f(y)}" x2="${f(x + d + h)}" y2="${f(y + h)}" stroke="${col}" stroke-width="${f(3.4 * scale)}"/>`;
        out += `<line x1="${f(x + d)}" y1="${f(y + h)}" x2="${f(x + d + h)}" y2="${f(y)}" stroke="${col}" stroke-width="${f(3.4 * scale)}"/>`;
      }
      for (let iy = 0; iy <= h / s; iy++) {
        for (let ix = 0; ix <= w / s; ix++) {
          const ox = x + (iy % 2 ? s / 2 : 0) + ix * s;
          const oy = y + iy * s;
          out += flower(ox, oy, 13 * scale, 6, col2, col, { rotate: ix * 31 });
        }
      }
      break;
    }
    case 'lattice': {
      const s = 62 * scale;
      for (let d = -h; d < w + h; d += s) {
        out += `<line x1="${f(x + d)}" y1="${f(y)}" x2="${f(x + d + h)}" y2="${f(y + h)}" stroke="${col}" stroke-width="${f(4 * scale)}" opacity="0.9"/>`;
        out += `<line x1="${f(x + d)}" y1="${f(y + h)}" x2="${f(x + d + h)}" y2="${f(y)}" stroke="${col}" stroke-width="${f(4 * scale)}" opacity="0.9"/>`;
      }
      for (let iy = 0; iy <= h / s; iy++) {
        for (let ix = 0; ix <= w / s; ix++) {
          const ox = x + (iy % 2 ? s / 2 : 0) + ix * s;
          const oy = y + iy * s;
          out += `<circle cx="${f(ox)}" cy="${f(oy)}" r="${f(5.5 * scale)}" fill="${col2}"/>`;
        }
      }
      break;
    }
    case 'medallion': {
      const cx = x + w / 2;
      const cy = y + h / 2;
      const R = Math.min(w, h) * 0.28;
      out += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R * 1.75)}" fill="none" stroke="${col}" stroke-width="${f(4 * scale)}" stroke-dasharray="2 12" stroke-linecap="round"/>`;
      out += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R * 1.42)}" fill="none" stroke="${col2}" stroke-width="${f(5 * scale)}"/>`;
      out += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R * 1.22)}" fill="${col}" opacity="0.22"/>`;
      out += flower(cx, cy, R, 12, col2, col, { stroke: col, sw: 2 });
      out += flower(cx, cy, R * 0.55, 8, col, col2, { rotate: 22 });
      // corner quarter flowers
      for (const [sx, sy] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]] as const) {
        const dx = sx === x ? 1 : -1;
        const dy = sy === y ? 1 : -1;
        out += flower(sx + dx * R * 0.95, sy + dy * R * 0.95, R * 0.72, 8, col, col2, { rotate: 15 });
      }
      out += dotsGrid(x + 18 * scale, y + 18 * scale, w - 36 * scale, h - 36 * scale, 44 * scale, col2, 2.4 * scale, 0.55, true);
      break;
    }
    case 'buti': {
      const s = 86 * scale;
      let row = 0;
      for (let oy = y + s * 0.55; oy <= y + h; oy += s * 0.85, row++) {
        for (let ox = x + (row % 2 ? s / 2 : 0) + 20; ox <= x + w; ox += s) {
          const rot = r.range(0, 60);
          out += flower(ox, oy, 15 * scale, 6, col, col2, { rotate: rot });
          out += `<path d="${leafPath(ox + 16 * scale, oy + 8 * scale, 20 * scale, 6 * scale, 0.6 + rot * 0.01)}" fill="${col}" opacity="0.8"/>`;
          out += `<circle cx="${f(ox - 20 * scale)}" cy="${f(oy + 16 * scale)}" r="${f(3.2 * scale)}" fill="${col2}" opacity="0.85"/>`;
        }
      }
      break;
    }
    case 'floral': {
      const s = 150 * scale;
      let row = 0;
      for (let oy = y + s * 0.45; oy <= y + h; oy += s * 0.86, row++) {
        for (let ox = x + (row % 2 ? s / 2 : 0) + s * 0.3; ox <= x + w + 30; ox += s) {
          const colA = row % 2 ? col : col2;
          out += `<path d="${leafPath(ox - 14, oy + 30, 60 * scale, 16 * scale, -0.6)}" fill="${lighten(colA, 0.1)}" opacity="0.75"/>`;
          out += `<path d="${leafPath(ox + 16, oy + 32, 56 * scale, 15 * scale, -2.3)}" fill="${colA}" opacity="0.7"/>`;
          out += flower(ox, oy, 42 * scale, 7, colA, col2, { rotate: ox * 0.1 });
          out += flower(ox, oy, 24 * scale, 5, col2, colA, { rotate: 31 });
        }
      }
      break;
    }
    case 'temple': {
      // bands at top and bottom with temple teeth pointing inward
      const band = 30 * scale;
      out += rect(x, y, w, band, col);
      out += rect(x, y + h - band, w, band, col);
      out += rect(x, y + band, w, 8 * scale, col2, { opacity: 0.85 });
      out += rect(x, y + h - band - 8 * scale, w, 8 * scale, col2, { opacity: 0.85 });
      const teeth = 13 * scale;
      for (let tx = x; tx < x + w + teeth; tx += teeth * 2) {
        out += `<path d="M ${f(tx)} ${f(y + band + 8 * scale)} L ${f(tx + teeth)} ${f(y + band + 8 * scale + 25 * scale)} L ${f(tx + teeth * 2)} ${f(y + band + 8 * scale)} Z" fill="${col}"/>`;
        out += `<path d="M ${f(tx)} ${f(y + h - band - 8 * scale)} L ${f(tx + teeth)} ${f(y + h - band - 8 * scale - 25 * scale)} L ${f(tx + teeth * 2)} ${f(y + h - band - 8 * scale)} Z" fill="${col}"/>`;
      }
      // fine stripes inside body edges
      out += stripesH(x, y + band + 42 * scale, w, 18 * scale, 9 * scale, col2, 3 * scale, 0.8);
      out += stripesH(x, y + h - band - 66 * scale, w, 18 * scale, 9 * scale, col2, 3 * scale, 0.8);
      break;
    }
    case 'stripes':
      out += stripesH(x, y, w, h, 54 * scale, col, 16 * scale, 0.92);
      out += stripesH(x, y + 27 * scale, w, h, 54 * scale, col2, 4 * scale, 0.9);
      break;
    case 'vstripes':
      out += stripesV(x, y, w, h, 46 * scale, col, 14 * scale, 0.9);
      out += stripesV(x + 23 * scale, y, w, h, 46 * scale, col2, 4 * scale, 0.85);
      break;
    case 'diamond': {
      const s = 110 * scale;
      let row = 0;
      for (let oy = y + s * 0.35; oy <= y + h + s; oy += s * 0.72, row++) {
        for (let ox = x + (row % 2 ? s / 2 : 0) - s * 0.3; ox <= x + w + s; ox += s) {
          out += `<path d="${diamondPath(ox, oy, 44 * scale, 56 * scale)}" fill="none" stroke="${col}" stroke-width="${f(4.5 * scale)}"/>`;
          out += `<path d="${diamondPath(ox, oy, 24 * scale, 31 * scale)}" fill="${col2}" opacity="0.8"/>`;
          out += `<path d="${diamondPath(ox, oy, 10 * scale, 13 * scale)}" fill="${col}"/>`;
        }
      }
      break;
    }
    case 'ikat': {
      const s = 120 * scale;
      let row = 0;
      for (let oy = y + s * 0.4; oy <= y + h + s; oy += s * 0.8, row++) {
        for (let ox = x + (row % 2 ? s / 2 : 0) - s * 0.4; ox <= x + w + s; ox += s) {
          // feathered diamond: main diamond + jagged dashes on edges
          out += `<path d="${diamondPath(ox, oy, 30 * scale, 46 * scale)}" fill="${col}" opacity="0.92"/>`;
          out += `<path d="${diamondPath(ox, oy, 15 * scale, 24 * scale)}" fill="${col2}" opacity="0.95"/>`;
          for (let k = -2; k <= 2; k++) {
            out += `<line x1="${f(ox + k * 9 * scale - 6)}" y1="${f(oy - 52 * scale)}" x2="${f(ox + k * 9 * scale + 6)}" y2="${f(oy - 52 * scale)}" stroke="${col}" stroke-width="${f(4 * scale)}"/>`;
            out += `<line x1="${f(ox + k * 9 * scale - 6)}" y1="${f(oy + 52 * scale)}" x2="${f(ox + k * 9 * scale + 6)}" y2="${f(oy + 52 * scale)}" stroke="${col}" stroke-width="${f(4 * scale)}"/>`;
          }
          out += `<circle cx="${f(ox)}" cy="${f(oy)}" r="${f(5 * scale)}" fill="${col2}"/>`;
        }
      }
      // feathered stripes
      out += stripesH(x, y + 8 * scale, w, 6 * scale, 22 * scale, col, 5 * scale, 0.55);
      break;
    }
    case 'dots':
    case 'stars': {
      const s = 46 * scale;
      for (let iy = y + s / 2; iy <= y + h; iy += s) {
        for (let ix = x + s / 2; ix <= x + w + s; ix += s) {
          const px = ix;
          const py = iy;
          if (kind === 'dots') {
            out += circ(px, py, 7 * scale, col, { opacity: 0.92 });
          } else {
            out += `<path d="M ${f(px)} ${f(py - 11 * scale)} Q ${f(px + 2)} ${f(py - 2)} ${f(px + 11 * scale)} ${f(py)} Q ${f(px + 2)} ${f(py + 2)} ${f(px)} ${f(py + 11 * scale)} Q ${f(px - 2)} ${f(py + 2)} ${f(px - 11 * scale)} ${f(py)} Q ${f(px - 2)} ${f(py - 2)} ${f(px)} ${f(py - 11 * scale)} Z" fill="${col}"/>`;
          }
        }
      }
      break;
    }
    case 'zigzag': {
      const step = 44 * scale;
      for (let row = 0; row < 3; row++) {
        const yy = y + 24 * scale + row * 62 * scale;
        const colR = row % 2 ? col2 : col;
        let d = `M ${f(x - 10)} ${f(yy)}`;
        let up = true;
        for (let xx = x - 10 + step / 2; xx <= x + w + step; xx += step / 2) {
          d += ` L ${f(xx)} ${f(yy + (up ? -22 : 22) * scale)}`;
          up = !up;
        }
        out += `<path d="${d}" fill="none" stroke="${colR}" stroke-width="${f(6 * scale)}" stroke-linejoin="round" stroke-linecap="round" opacity="0.85"/>`;
      }
      break;
    }
    case 'honeycomb': {
      const s = 26 * scale;
      for (let row = 0; row < Math.ceil(h / (s * 0.86)) + 1; row++) {
        for (let col = 0; col < Math.ceil(w / s) + 2; col++) {
          const hx = x + col * s + (row % 2 ? s / 2 : 0);
          const hy = y + row * s * 0.86;
          out += `<path d="M ${f(hx)} ${f(hy - s * 0.5)} L ${f(hx + s * 0.43)} ${f(hy - s * 0.25)} L ${f(hx + s * 0.43)} ${f(hy + s * 0.25)} L ${f(hx)} ${f(hy + s * 0.5)} L ${f(hx - s * 0.43)} ${f(hy + s * 0.25)} L ${f(hx - s * 0.43)} ${f(hy - s * 0.25)} Z" fill="none" stroke="${col}" stroke-width="${f(3.6 * scale)}" opacity="0.75"/>`;
        }
      }
      break;
    }
    case 'chikan': {
      // white-on-white shadow work: slightly shaded thread + scattered floral butis
      const s = 96 * scale;
      let row = 0;
      for (let oy = y + s * 0.5; oy <= y + h; oy += s * 0.82, row++) {
        for (let ox = x + (row % 2 ? s / 2 : 0) + 24; ox <= x + w; ox += s) {
          const rot = ox * 0.1;
          out += flower(ox + 3, oy + 4, 21 * scale, 6, alpha(col, 0.45), col, { rotate: rot });
          out += flower(ox, oy, 22 * scale, 6, col2, col, { rotate: rot, stroke: col, sw: 2.4 });
          out += `<path d="M ${f(ox)} ${f(oy + 22 * scale)} q 14 ${f(18 * scale)} 30 ${f(10 * scale)}" fill="none" stroke="${col}" stroke-width="${f(3.4 * scale)}" stroke-linecap="round"/>`;
          out += `<path d="${leafPath(ox + 16 * scale, oy + 26 * scale, 26 * scale, 7 * scale, -0.5)}" fill="${col}"/>`;
          out += `<path d="${leafPath(ox + 26 * scale, oy + 24 * scale, 22 * scale, 6 * scale, -2.4)}" fill="${col}" opacity="0.8"/>`;
          out += circ(ox - 22 * scale, oy + 14 * scale, 3.6 * scale, col);
          out += circ(ox + 6 * scale, oy - 28 * scale, 3 * scale, col);
        }
      }
      break;
    }
    case 'phulkari': {
      // dense geometric silk-floss flowers & diamonds
      const s = 74 * scale;
      let row = 0;
      const cols = [col, col2, '#F2E7D2', c.c || C.forest];
      const mod = (v: number, n: number) => ((v % n) + n) % n;
      for (let oy = y + s * 0.45; oy <= y + h + s; oy += s * 0.8, row++) {
        for (let ox = x + (row % 2 ? s / 2 : 0) - 20; ox <= x + w + s; ox += s) {
          const cc = cols[mod(row * 3 + Math.round(ox / s), cols.length)];
          const cc2 = cols[mod(row * 3 + Math.round(ox / s) + 2, cols.length)];
          // 8-point star built from overlapping diamonds
          out += `<path d="${diamondPath(ox, oy, 30 * scale, 30 * scale)}" fill="${cc}" stroke="${lighten(cc, 0.4)}" stroke-width="${f(3 * scale)}"/>`;
          out += `<path d="${diamondPath(ox, oy, 16 * scale, 16 * scale)}" fill="${cc2}"/>`;
          out += `<path d="${diamondPath(ox, oy, 30 * scale, 30 * scale)}" fill="none" stroke="#FFF8EA" stroke-width="${f(2.4 * scale)}" stroke-dasharray="5 6"/>`;
          for (const [dx, dy] of [[30, 0], [-30, 0], [0, 30], [0, -30]] as const) {
            out += `<path d="${leafPath(ox + dx * 0.8, oy + dy * 0.8, 22 * scale, 7 * scale, Math.atan2(dy, dx))}" fill="${lighten(cc, 0.25)}"/>`;
          }
        }
      }
      break;
    }
    case 'mirror': {
      const s = 74 * scale;
      let row = 0;
      for (let oy = y + s * 0.5; oy <= y + h; oy += s * 0.86, row++) {
        for (let ox = x + (row % 2 ? s / 2 : 0) + 12; ox <= x + w; ox += s) {
          out += `<circle cx="${f(ox)}" cy="${f(oy)}" r="${f(15 * scale)}" fill="#DDE7E3" stroke="${col}" stroke-width="${f(5 * scale)}"/>`;
          out += `<path d="M ${f(ox - 8 * scale)} ${f(oy - 4 * scale)} A ${f(11 * scale)} ${f(11 * scale)} 0 0 1 ${f(ox + 4 * scale)} ${f(oy - 10 * scale)}" fill="none" stroke="#FFFFFF" stroke-width="${f(3 * scale)}" stroke-linecap="round" opacity="0.8"/>`;
          for (const [dx, dy] of [[-26, 0], [26, 0], [0, -26], [0, 26]] as const) {
            out += `<line x1="${f(ox + dx - 5)}" y1="${f(oy + dy - 5)}" x2="${f(ox + dx + 5)}" y2="${f(oy + dy + 5)}" stroke="${col2}" stroke-width="${f(3.2 * scale)}" stroke-linecap="round"/>`;
            out += `<line x1="${f(ox + dx + 5)}" y1="${f(oy + dy - 5)}" x2="${f(ox + dx - 5)}" y2="${f(oy + dy + 5)}" stroke="${col2}" stroke-width="${f(3.2 * scale)}" stroke-linecap="round"/>`;
          }
        }
      }
      break;
    }
    case 'scallop': {
      const s = 46 * scale;
      const rows = Math.ceil(h / (s * 0.72)) + 1;
      for (let row = 0; row <= rows; row++) {
        const yy = y + row * s * 0.72;
        const off = row % 2 ? s / 2 : 0;
        let d = '';
        for (let ox = x - s + off; ox < x + w + s; ox += s) {
          d += `M ${f(ox)} ${f(yy)} A ${f(s / 2)} ${f(s / 2)} 0 0 0 ${f(ox + s)} ${f(yy)} `;
        }
        out += `<path d="${d}" fill="none" stroke="${col}" stroke-width="${f(3.6 * scale)}" stroke-linecap="round" opacity="0.85"/>`;
        if (row < rows) {
          const off2 = row % 2 ? 0 : s / 2;
          for (let ox = x + off2; ox < x + w + s; ox += s) out += circ(ox, yy + s * 0.36, 3.4 * scale, col2);
        }
      }
      break;
    }
    case 'plain':
    default:
      break;
  }
  return out;
}

// ---------------------------------------------------------------------------
// Hanging saris & drapes
// ---------------------------------------------------------------------------

export interface SareeOpts {
  /** pallu colour override */
  pallu?: string;
  border?: string;
  pattern?: PatKind;
  /** 0 = no motifs on body, 1 = full */
  bodyPat?: PatKind;
  seedShift?: number;
}

export function sareeHang(c: Ctx, o: SareeOpts = {}): string {
  const r = c.rng;
  const base = c.a;
  const pallu = o.pallu ?? c.b;
  const border = o.border ?? c.c;
  const borderCol = border === base ? lighten(base, 0.35) : border;
  let out = '';
  // wall hook + hanger
  out += stroke('M 0 -560 C 0 -598 30 -610 36 -630', INK, 12) + stroke('M 0 -560 C 0 -598 30 -610 36 -630', C.brass, 6);
  out += stroke('M -166 -552 Q 0 -590 166 -552', INK, 26) + stroke('M -166 -552 Q 0 -590 166 -552', C.woodLight, 17);
  out += stroke('M -160 -552 L -104 -572 M 160 -552 L 104 -572', INK, 12) + stroke('M -160 -552 L -104 -572 M 160 -552 L 104 -572', C.wood, 6);

  // pleated front panel
  const front = 'M -150 -548 L 30 -560 C 38 -380 46 -170 54 -10 C 4 -22 -60 -14 -128 -2 C -142 -180 -152 -380 -150 -548 Z';
  let fDeco = '';
  fDeco += `<path d="M -150 -548 L 30 -560 C 38 -380 46 -170 54 -10 C 4 -22 -60 -14 -128 -2 C -142 -180 -152 -380 -150 -548 Z" fill="${base}"/>`;
  // pleat shading
  const pleats = 6;
  for (let i = 0; i < pleats; i++) {
    const x0 = -150 + (i * 180) / pleats;
    fDeco += `<path d="M ${f(x0)} -552 C ${f(x0 + 4)} -380 ${f(x0 + 8)} -180 ${f(x0 + 12)} -12" fill="none" stroke="${darken(base, 0.4)}" stroke-width="5" opacity="${i % 2 ? 0.28 : 0.16}"/>`;
    fDeco += `<path d="M ${f(x0 + 16)} -552 C ${f(x0 + 20)} -380 ${f(x0 + 24)} -180 ${f(x0 + 28)} -12" fill="none" stroke="${lighten(base, 0.5)}" stroke-width="4" opacity="0.3"/>`;
  }
  if (o.bodyPat && o.bodyPat !== 'plain') fDeco += pattern(o.bodyPat, -150, -520, 210, 400, mix(base, C.ivory, 0.55), borderCol, c, 0.9);
  // bottom border
  fDeco += rect(-160, -96, 240, 104, borderCol);
  fDeco += rect(-160, -112, 240, 12, lighten(borderCol, 0.35));
  fDeco += rect(-160, -92, 240, 6, darken(borderCol, 0.3));
  for (let i = 0; i < 7; i++) {
    const bx = -142 + i * 32;
    fDeco += flower(bx + (i % 2 ? 0 : 2), -52, 15, 8, lighten(borderCol, 0.45), borderCol, { rotate: i * 14 });
  }
  out += shape(front, 'none', fDeco, { sw: 5.5 });

  // pallu panel (hangs longer, to the right)
  const palluD = 'M 30 -560 L 178 -548 C 186 -380 196 -190 214 -30 C 168 -16 108 -8 56 -10 C 50 -180 40 -380 30 -560 Z';
  let pDeco = '';
  pDeco += `<path d="${palluD}" fill="${pallu}"/>`;
  pDeco += shadeFill('M 96 -570 C 110 -380 122 -180 140 -10 L 240 -30 L 190 -560 Z', darken(pallu, 0.5), 0.18);
  pDeco += pattern(o.pattern ?? 'buti', 30, -540, 180, 500, lighten(pallu, 0.42), darken(pallu, 0.25), c, 0.92);
  // pallu border along right edge + bottom
  pDeco += `<path d="M 150 -548 L 178 -548 C 186 -380 196 -190 214 -30 L 186 -24 C 172 -190 164 -380 150 -548 Z" fill="${borderCol}"/>`;
  pDeco += rect(40, -100, 190, 96, borderCol);
  pDeco += rect(40, -114, 190, 12, lighten(borderCol, 0.4));
  pDeco += rect(40, -94, 190, 7, darken(borderCol, 0.28));
  pDeco += rect(40, -14, 190, 14, darken(borderCol, 0.12));
  for (let i = 0; i < 5; i++) {
    pDeco += flower(64 + i * 34, -52, 16, 8, lighten(borderCol, 0.4), darken(borderCol, 0.15), { rotate: i * 17 });
  }
  // fine stripes on border edge
  pDeco += stripesH(40, -92, 190, 6, 12, lighten(borderCol, 0.5), 3, 0.8);
  out += shape(palluD, 'none', pDeco, { sw: 5.5 });
  // pallu fringe
  out += fringe(60, -9, 212, -29, 22, 26, darken(borderCol, 0.18), r, { sw: 4, sway: 5 });
  // soft fold over hanger
  out += shape('M -150 -552 Q -60 -578 30 -562 Q 100 -560 178 -552 L 176 -530 Q 100 -540 30 -540 Q -60 -552 -148 -534 Z', lighten(base, 0.12), '', { sw: 5 });
  // sheen along pleats
  out += gloss('M -118 -500 C -126 -360 -122 -200 -108 -60', '#FFFFFF', 0.2, 10);
  out += gloss('M 128 -500 C 132 -340 144 -180 158 -70', '#FFFFFF', 0.18, 10);
  return out;
}

export interface DrapeOpts {
  pattern?: PatKind;
  fringeColor?: string;
  /** for a stole/scarf draped over a rod */
  rod?: boolean;
  sheer?: boolean;
  border?: string;
  motifCol?: string;
}

/** A stole / dupatta / scarf draped over a wooden rod (two panels, front shorter). */
export function drapeHang(c: Ctx, o: DrapeOpts = {}): string {
  const r = c.rng;
  const base = c.a;
  const border = o.border ?? c.c;
  const motif = o.motifCol ?? lighten(base, 0.5);
  const kind = o.pattern ?? 'buti';
  let out = '';
  if (o.rod !== false) {
    out += stroke('M -168 -566 L 168 -566', INK, 24) + stroke('M -168 -566 L 168 -566', C.woodLight, 15);
    out += circ(-168, -566, 17, C.wood, { stroke: INK, sw: 5.5 }) + circ(168, -566, 17, C.wood, { stroke: INK, sw: 5.5 });
  }
  const mk = (d: string, clipBox: [number, number, number, number], side: 'l' | 'r', len: number): string => {
    let deco = `<path d="${d}" fill="${base}"/>`;
    deco += shadeFill(side === 'l' ? `M ${clipBox[0]} -580 L ${clipBox[0] + 34} -580 L ${clipBox[0] + 28} ${len + 30} L ${clipBox[0] - 20} ${len + 30} Z` : `M ${clipBox[0] + clipBox[2] - 44} -580 L ${clipBox[0] + clipBox[2] + 20} -580 L ${clipBox[0] + clipBox[2] + 20} ${len + 30} L ${clipBox[0] + clipBox[2] - 36} ${len + 30} Z`, darken(base, 0.5), 0.16);
    deco += pattern(kind, clipBox[0], clipBox[1], clipBox[2], clipBox[3], motif, o.border ?? c.b, c, 0.95);
    // side stripes
    deco += rect(clipBox[0], clipBox[1], 16, clipBox[3], border, { opacity: 0.95 });
    deco += rect(clipBox[0] + clipBox[2] - 16, clipBox[1], 16, clipBox[3], border, { opacity: 0.95 });
    deco += rect(clipBox[0] + 20, clipBox[1], 5, clipBox[3], border, { opacity: 0.6 });
    deco += rect(clipBox[0] + clipBox[2] - 25, clipBox[1], 5, clipBox[3], border, { opacity: 0.6 });
    // hem border
    deco += rect(clipBox[0], len - 70, clipBox[2], 74, border, { opacity: 0.96 });
    deco += rect(clipBox[0], len - 82, clipBox[2], 8, lighten(border, 0.4));
    for (let i = 0; i < 4; i++) deco += flower(clipBox[0] + 40 + i * 48, len - 34, 14, 8, lighten(border, 0.45), border, { rotate: i * 13 });
    deco += gloss(`M ${clipBox[0] + 40} -520 C ${clipBox[0] + 36} -360 ${clipBox[0] + 42} -180 ${clipBox[0] + 36} -90`, '#FFFFFF', 0.22, 9);
    return shape(d, 'none', deco, { sw: 5.5, opacity: o.sheer ? 0.94 : 1 });
  };
  // back panel (right side, hangs longer)
  const right = 'M 2 -552 C 40 -548 118 -548 156 -556 C 164 -360 158 -160 150 -4 C 116 6 66 8 26 0 C 14 -170 4 -360 2 -552 Z';
  out += mk(right, [2, -560, 154, 560], 'r', 0);
  out += fringe(30, 2, 148, -2, 17, 36, o.fringeColor ?? darken(border, 0.1), r, { sw: 4.2, sway: 5 });
  // front panel (left side, shorter)
  const left = 'M -156 -552 C -118 -548 -44 -548 -4 -556 C -8 -380 -14 -230 -22 -116 C -56 -104 -106 -104 -150 -114 C -158 -260 -162 -400 -156 -552 Z';
  out += `<ellipse cx="-78" cy="-100" rx="86" ry="16" fill="#2A1A10" opacity="0.13" filter="url(#blur6)"/>`;
  out += mk(left, [-158, -560, 156, 460], 'l', -116);
  out += fringe(-148, -114, -24, -116, 15, 34, o.fringeColor ?? darken(border, 0.1), r, { sw: 4.2, sway: 5 });
  // fold over the rod
  out += shape('M -156 -554 C -110 -572 -40 -572 -2 -556 L 0 -536 C -40 -552 -110 -550 -154 -534 Z', lighten(base, 0.1), '', { sw: 5 });
  out += shape('M 2 -554 C 40 -570 116 -570 156 -556 L 156 -536 C 116 -548 44 -548 4 -534 Z', lighten(base, 0.06), '', { sw: 5 });
  return out;
}

// ---------------------------------------------------------------------------
// Cushions
// ---------------------------------------------------------------------------

export interface CushionOpts {
  pattern?: PatKind;
  motif?: string;
  border?: string;
  motifCol?: string;
  /** border style */
  frame?: 'temple' | 'scallop' | 'piping' | 'double' | 'none';
  tassels?: boolean;
  /** upright square pillow (default) or a smaller bolster */
  shape?: 'square' | 'rect';
  base?: string;
}

export function cushion(c: Ctx, o: CushionOpts = {}): string {
  const r = c.rng;
  const base = o.base ?? c.a;
  const ivoryBase = base === '#F1E8D8' || base === c.n || base === C.ivory;
  const motif = o.motifCol ?? (ivoryBase ? c.a : c.b);
  const border = o.border ?? c.b;
  const W2 = o.shape === 'rect' ? 194 : 164;
  const H2 = o.shape === 'rect' ? 132 : 158;
  const topY = -H2 * 2 - 6;
  const d = [
    `M ${-W2} -10`,
    `C ${-W2 - 14} ${-H2 * 0.75} ${-W2 - 10} ${-H2 * 1.35} ${-W2 + 18} ${topY + 14}`,
    `C ${-W2 + 24} ${topY + 2} ${-W2 + 36} ${topY - 2} ${-W2 + 54} ${topY + 2}`,
    `C ${-W2 * 0.35} ${topY - 10} ${W2 * 0.35} ${topY - 10} ${W2 - 54} ${topY + 2}`,
    `C ${W2 - 36} ${topY - 2} ${W2 - 24} ${topY + 2} ${W2 - 18} ${topY + 14}`,
    `C ${W2 + 10} ${-H2 * 1.35} ${W2 + 14} ${-H2 * 0.75} ${W2} -10`,
    `C ${W2 * 0.5} 8 ${-W2 * 0.5} 8 ${-W2} -10 Z`,
  ].join(' ');
  const x0 = -W2 - 8;
  const boxW = W2 * 2 + 16;
  const boxH = -topY + 8;
  let deco = `<path d="${d}" fill="${base}"/>`;
  deco += shadeFill(`M ${W2 * 0.4} ${topY - 14} C ${W2 + 26} ${topY + 40} ${W2 + 26} -40 ${W2 * 0.5} 10 L ${W2 + 60} 10 L ${W2 + 60} ${topY - 20} Z`, darken(base, 0.5), 0.16);
  const inset = 22;
  if (o.frame === 'temple') {
    deco += rect(x0, topY - 10, boxW, 40, border);
    deco += rect(x0, -58, boxW, 60, border);
    deco += rect(x0, -90, boxW, 9, lighten(border, 0.4));
    const tooth = (W2 * 2) / 13;
    for (let i = 0; i < 13; i++) {
      const tx = -W2 + 4 + i * tooth;
      deco += `<path d="M ${f(tx)} ${f(topY + 26)} L ${f(tx + tooth / 2)} ${f(topY + 58)} L ${f(tx + tooth)} ${f(topY + 26)} Z" fill="${border}"/>`;
      deco += `<path d="M ${f(tx)} -90 L ${f(tx + tooth / 2)} -122 L ${f(tx + tooth)} -90 Z" fill="${border}"/>`;
    }
    deco += pattern(o.pattern ?? 'plain', -W2 + 14, topY + 60, W2 * 2 - 28, -H2 * 2 - 154, motif, o.border ?? c.c, c, 0.92);
  } else if (o.frame === 'scallop') {
    const sc = o.motifCol ?? lighten(base, 0.22);
    const n = 9;
    const dx = (W2 * 2 - 44) / n;
    let sd = `M ${-W2 + 22} ${f(topY + 22)}`;
    for (let i = 0; i < n; i++) sd += ` q ${f(dx / 2)} -24 ${f(dx)} 0`;
    deco += `<path d="${sd}" fill="none" stroke="${sc}" stroke-width="7" stroke-linecap="round" opacity="0.92"/>`;
    let sd2 = `M ${-W2 + 22} ${f(-8)}`;
    for (let i = 0; i < n; i++) sd2 += ` q ${f(dx / 2)} 22 ${f(dx)} 0`;
    deco += `<path d="${sd2}" fill="none" stroke="${sc}" stroke-width="7" stroke-linecap="round" opacity="0.92"/>`;
    deco += `<rect x="${-W2 + 26}" y="${f(topY + 32)}" width="${W2 * 2 - 52}" height="${f(-H2 * 2 - 56)}" fill="none" stroke="${sc}" stroke-width="4" stroke-dasharray="3 12" stroke-linecap="round" opacity="0.8"/>`;
    deco += pattern(o.pattern ?? 'chikan', -W2 + 18, topY + 36, W2 * 2 - 36, -H2 * 2 - 56, o.motifCol ?? darken(base, 0.24), lighten(base, 0.3), c, 0.95);
  } else {
    if (o.frame !== 'none') {
      deco += `<rect x="${-W2 + inset}" y="${f(topY + inset + 6)}" width="${W2 * 2 - inset * 2}" height="${f(-topY - inset * 2)}" fill="none" stroke="${border}" stroke-width="10"/>`;
      deco += `<rect x="${-W2 + inset + 10}" y="${f(topY + inset + 16)}" width="${W2 * 2 - inset * 2 - 20}" height="${f(-topY - inset * 2 - 20)}" fill="none" stroke="${lighten(border, 0.35)}" stroke-width="3"/>`;
    }
    deco += pattern(o.pattern ?? 'buti', x0 + 8, topY + 6, boxW - 16, boxH - 6, o.motifCol ?? motif, o.border ?? c.c, c, 1);
  }
  // soft creases & sheen
  deco += `<path d="M ${-W2 + 8} ${f(-H2)} C ${-W2 * 0.4} ${f(-H2 * 1.45)} 0 ${f(-H2 * 1.1)} ${f(W2 * 0.3)} ${f(-H2 * 0.9)}" fill="none" stroke="${darken(base, 0.35)}" stroke-width="4" opacity="0.2"/>`;
  deco += gloss(`M ${-W2 + 22} ${f(-H2 * 1.7)} C ${-W2 + 18} ${f(-H2 * 1.3)} ${-W2 + 22} ${f(-H2 * 0.9)} ${-W2 + 34} ${f(-H2 * 0.5)}`, '#FFFFFF', 0.24, 12);
  let out = shape(d, 'none', deco, { sw: 5.5 });
  if (o.tassels) {
    for (const sx of [-W2 + 4, W2 - 4]) {
      const tx = sx < 0 ? -W2 + 2 : W2 - 2;
      out += circ(tx, topY + 14, 8, border, { stroke: INK, sw: 4 }) + fringe(tx, topY + 20, tx, topY + 21, 4, 30, border, r, { sw: 4, sway: 8 });
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Folded stacks, runners, towels, placemats
// ---------------------------------------------------------------------------

export interface FoldOpts {
  layers?: number;
  pattern?: PatKind;
  /** side where fringe hangs */
  fringeSide?: 'left' | 'right' | 'none';
  motifCol?: string;
  border?: string;
  width?: number;
  /** quilted stitching lines */
  quilt?: boolean;
  /** colours per layer bottom → top */
  colors?: string[];
}

export function fabricStack(c: Ctx, o: FoldOpts = {}): string {
  const r = c.rng;
  const layers = o.layers ?? 3;
  const w = o.width ?? 400;
  const lh = 52;
  let out = '';
  const colors = o.colors ?? [darken(c.a, 0.08), lighten(c.a, 0.08), c.a, c.b];
  for (let i = 0; i < layers; i++) {
    const y = -i * lh;
    const col = colors[i % colors.length];
    const spread = (i % 2 ? 1 : -1) * r.range(4, 14);
    const d = `M ${-w / 2 + 26 + spread} ${y} C ${-w / 2 + 8 + spread} ${y - 8} ${-w / 2 + 14} ${y - lh + 8} ${-w / 2 + 34} ${y - lh + 2} C ${-w * 0.2} ${y - lh - 4} ${w * 0.2} ${y - lh - 4} ${w / 2 - 34 + spread} ${y - lh + 2} C ${w / 2 - 12} ${y - lh + 8} ${w / 2 - 8} ${y - 6} ${w / 2 - 24} ${y} C ${w * 0.2} ${y + 8} ${-w * 0.2} ${y + 8} ${-w / 2 + 26 + spread} ${y} Z`;
    let deco = `<path d="${d}" fill="${col}"/>`;
    deco += shadeFill(`M ${w * 0.18} ${y - lh - 6} C ${w / 2} ${y - lh + 10} ${w / 2 + 10} ${y - 10} ${w * 0.3} ${y + 10} L ${w / 2 + 30} ${y + 10} L ${w / 2 + 30} ${y - lh - 8} Z`, darken(col, 0.5), 0.2);
    if (i === layers - 1) {
      // visible top surface of the top fold with pattern running along it
      if (o.pattern && o.pattern !== 'plain') deco += pattern(o.pattern, -w / 2, y - lh, w, lh, o.motifCol ?? lighten(col, 0.45), o.border ?? darken(col, 0.3), c, 0.72);
      deco += `<path d="M ${-w / 2 + 30} ${y - lh + 2} C ${-w * 0.2} ${y - lh - 4} ${w * 0.2} ${y - lh - 4} ${w / 2 - 30} ${y - lh + 2}" fill="none" stroke="${darken(col, 0.35)}" stroke-width="3.5" opacity="0.6"/>`;
    } else {
      // edge stripes hint at the pattern
      deco += `<path d="M ${-w / 2 + 30} ${y - lh + 12} C ${-w * 0.2} ${y - lh + 8} ${w * 0.2} ${y - lh + 8} ${w / 2 - 30} ${y - lh + 12}" fill="none" stroke="${o.motifCol ?? lighten(col, 0.45)}" stroke-width="4" stroke-dasharray="2 14" stroke-linecap="round" opacity="0.7"/>`;
    }
    if (o.quilt) {
      for (let k = -3; k <= 3; k++) deco += `<line x1="${f(k * 56)}" y1="${y + 10}" x2="${f(k * 56 + 30)}" y2="${y - lh - 6}" stroke="${lighten(col, 0.4)}" stroke-width="3" stroke-dasharray="7 8" opacity="0.7"/>`;
    }
    deco += gloss(`M ${-w / 2 + 34} ${y - lh + 12} C ${-w * 0.2} ${y - lh + 8} ${-w * 0.05} ${y - lh + 7} ${w * 0.1} ${y - lh + 9}`, '#FFFFFF', 0.24, 8);
    out += shape(d, 'none', deco, { sw: 5.5 });
  }
  const topY = -(layers - 1) * lh - lh;
  if (o.fringeSide && o.fringeSide !== 'none') {
    const col = o.border ?? darken(c.a, 0.15);
    if (o.fringeSide === 'right') out += fringe(w / 2 - 28, topY + 10, w / 2 - 30, topY + 44, 12, 44, col, r, { sw: 4, sway: 7 });
    else out += fringe(-w / 2 + 28, topY + 12, -w / 2 + 30, topY + 44, 12, 44, col, r, { sw: 4, sway: 7 });
  }
  return out;
}

export interface RunnerOpts {
  pattern?: PatKind;
  border?: string;
  motifCol?: string;
  tassels?: boolean;
  /** runner width (canvas x) */
  width?: number;
  /** nominal runner depth on the table */
  depth?: number;
  /** optional end bands colour */
  endColor?: string;
  /** 3 for big table cloth / bedcover-ish drape */
  style?: 'runner' | 'mat' | 'cloth';
}

/** A cloth laid flat on the table, seen slightly from above with tasselled ends. */
export function tableCloth(c: Ctx, o: RunnerOpts = {}): string {
  const r = c.rng;
  const base = c.a;
  const border = o.border ?? c.b;
  const motif = o.motifCol ?? (base === '#F1E8D8' || base === c.n ? c.b : lighten(base, 0.5));
  const Wd = o.width ?? 540;
  const D = o.depth ?? 148;
  const cy = -D * 0.56;
  const skew = 10;
  const topW = Wd * 0.9;
  const d = `M ${-topW / 2} ${cy - D / 2} C ${-Wd * 0.2} ${cy - D / 2 - 8} ${Wd * 0.2} ${cy - D / 2 - 8} ${topW / 2} ${cy - D / 2} C ${Wd / 2 - 14} ${cy - D * 0.2} ${Wd / 2 + 4} ${cy + D * 0.25} ${Wd / 2} ${cy + D / 2} C ${Wd * 0.2} ${cy + D / 2 + 10} ${-Wd * 0.2} ${cy + D / 2 + 10} ${-Wd / 2} ${cy + D / 2} C ${-Wd / 2 - 4} ${cy + D * 0.25} ${-Wd / 2 + 14} ${cy - D * 0.2} ${-topW / 2} ${cy - D / 2} Z`;
  let deco = `<path d="${d}" fill="${base}"/>`;
  deco += shadeFill(`M ${-Wd / 2} ${cy} L ${Wd / 2} ${cy} L ${Wd / 2 + 10} ${cy + D} L ${-Wd / 2 - 10} ${cy + D} Z`, darken(base, 0.5), 0.12);
  // end bands
  const band = Math.max(34, D * 0.3);
  deco += `<path d="M ${-Wd / 2 - 6} ${cy - D} L ${-Wd / 2 + band} ${cy - D} L ${-Wd / 2 + band + 8} ${cy + D} L ${-Wd / 2 - 16} ${cy + D} Z" fill="${o.endColor ?? border}"/>`;
  deco += `<path d="M ${Wd / 2 + 6} ${cy - D} L ${Wd / 2 - band} ${cy - D} L ${Wd / 2 - band - 8} ${cy + D} L ${Wd / 2 + 16} ${cy + D} Z" fill="${o.endColor ?? border}"/>`;
  deco += pattern(o.pattern ?? 'stripes', -Wd / 2 + band + 22, cy - D / 2 - 6, Wd - band * 2 - 44, D + 12, motif, o.endColor ?? c.c, c, 0.8);
  // borders along long edges
  deco += `<path d="M ${-topW / 2} ${cy - D / 2} C ${-Wd * 0.2} ${cy - D / 2 - 8} ${Wd * 0.2} ${cy - D / 2 - 8} ${topW / 2} ${cy - D / 2}" fill="none" stroke="${border}" stroke-width="12"/>`;
  deco += `<path d="M ${-Wd / 2} ${cy + D / 2} C ${-Wd * 0.2} ${cy + D / 2 + 10} ${Wd * 0.2} ${cy + D / 2 + 10} ${Wd / 2} ${cy + D / 2}" fill="none" stroke="${border}" stroke-width="14"/>`;
  deco += `<path d="M ${-topW / 2 + 10} ${cy - D / 2 + 12} C ${-Wd * 0.2} ${cy - D / 2 + 4} ${-Wd * 0.1} ${cy - D / 2 + 4} 0 ${cy - D / 2 + 4}" fill="none" stroke="${lighten(base, 0.5)}" stroke-width="4" opacity="0.5" stroke-linecap="round"/>`;
  // soft wrinkles
  for (let i = 0; i < 3; i++) {
    const wx = -Wd * 0.25 + i * Wd * 0.25;
    deco += `<path d="M ${f(wx - 30)} ${cy - D * 0.25} q 30 ${D * 0.22} 8 ${D * 0.42}" fill="none" stroke="${darken(base, 0.35)}" stroke-width="4" opacity="0.22" stroke-linecap="round"/>`;
  }
  let out = shape(d, 'none', deco, { sw: 5.5, ...(o.style === 'mat' ? {} : {}) });
  if (o.tassels !== false) {
    const tc = o.endColor ? darken(o.endColor, 0.12) : darken(border, 0.1);
    out += fringe(-topW / 2 + 2, cy - D / 2 + 4, -Wd / 2 + 2, cy + D / 2 - 2, 9, 34, tc, r, { sw: 4, sway: 6 });
    out += fringe(topW / 2 - 2, cy - D / 2 + 4, Wd / 2 - 2, cy + D / 2 - 2, 9, 34, tc, r, { sw: 4, sway: 6 });
  }
  return out;
}

/** Towels or napkins folded over a wooden rail. */
export function towelRail(c: Ctx, o: { towels?: number; pattern?: PatKind; stripe?: string; motifCol?: string; } = {}): string {
  const r = c.rng;
  const n = o.towels ?? 2;
  const base = c.a;
  const stripe = o.stripe ?? c.b;
  let out = '';
  // rail
  out += stroke('M -190 -612 L 190 -612', INK, 26) + stroke('M -190 -612 L 190 -612', C.woodLight, 17);
  out += circ(-190, -612, 19, C.wood, { stroke: INK, sw: 5.5 }) + circ(190, -612, 19, C.wood, { stroke: INK, sw: 5.5 });
  const cols = [base, lighten(base, 0.1), darken(base, 0.06), stripe];
  for (let i = 0; i < n; i++) {
    const cx = n === 1 ? 0 : -110 + i * 220;
    const wHalf = n === 1 ? 150 : 96;
    const frontLen = n === 1 ? 470 : 380 + i * 60;
    const col = i === 0 ? cols[0] : cols[i % 2 === 0 ? 2 : 1];
    const backLen = frontLen - 90;
    // back panel
    const backD = `M ${cx - wHalf} -608 L ${cx + wHalf} -608 L ${cx + wHalf + 8} ${-612 + backLen} C ${cx + wHalf - 30} ${-604 + backLen} ${cx - wHalf + 30} ${-604 + backLen} ${cx - wHalf - 4} ${-612 + backLen} Z`;
    out += shape(backD, darken(col, 0.1), '', { sw: 5.5 });
    // front panel
    const yb = -622 + frontLen;
    const frontD = `M ${cx - wHalf - 4} -612 C ${cx - wHalf - 10} -480 ${cx - wHalf - 8} -330 ${cx - wHalf - 2} ${yb} C ${cx - wHalf + 36} ${yb + 12} ${cx + wHalf - 36} ${yb + 10} ${cx + wHalf + 4} ${yb - 4} C ${cx + wHalf + 8} -340 ${cx + wHalf + 10} -480 ${cx + wHalf + 4} -612 Z`;
    let deco = `<path d="${frontD}" fill="${col}"/>`;
    // woven texture lines
    for (let k = 0; k < 12; k++) {
      deco += `<line x1="${cx - wHalf}" y1="${f(-580 + k * (frontLen / 12))}" x2="${cx + wHalf}" y2="${f(-580 + k * (frontLen / 12))}" stroke="${darken(col, 0.3)}" stroke-width="2" opacity="0.12"/>`;
    }
    if (o.pattern === 'honeycomb') deco += pattern('honeycomb', cx - wHalf, -600, wHalf * 2, frontLen - 10, darken(col, 0.22), stripe, c, 0.8);
    else if (o.pattern) deco += pattern(o.pattern, cx - wHalf, -600, wHalf * 2, frontLen - 10, o.motifCol ?? stripe, stripe, c, 0.85);
    // stripes near hem
    deco += rect(cx - wHalf - 10, yb - 74, wHalf * 2 + 20, 18, stripe);
    deco += rect(cx - wHalf - 10, yb - 48, wHalf * 2 + 20, 7, stripe, { opacity: 0.85 });
    deco += rect(cx - wHalf - 10, yb - 34, wHalf * 2 + 20, 4, stripe, { opacity: 0.7 });
    deco += shadeFill(`M ${cx + wHalf * 0.3} -624 C ${cx + wHalf + 20} -520 ${cx + wHalf + 12} -300 ${cx + wHalf * 0.5} ${yb + 16} L ${cx + wHalf + 40} ${yb + 16} L ${cx + wHalf + 40} -624 Z`, darken(col, 0.5), 0.16);
    deco += gloss(`M ${cx - wHalf + 18} -590 C ${cx - wHalf + 14} -470 ${cx - wHalf + 16} -360 ${cx - wHalf + 20} -260`, '#FFFFFF', 0.26, 10);
    out += shape(frontD, 'none', deco, { sw: 5.5 });
    // hanging loop
    out += stroke(`M ${cx + wHalf - 26} ${yb - 4} q 4 -26 24 -22`, INK, 10) + stroke(`M ${cx + wHalf - 26} ${yb - 4} q 4 -26 24 -22`, stripe, 5);
    // fold over rail
    out += shape(`M ${cx - wHalf - 4} -612 C ${cx - wHalf - 6} -640 ${cx + wHalf + 6} -640 ${cx + wHalf + 4} -612 C ${cx + wHalf - 30} -598 ${cx - wHalf + 30} -598 ${cx - wHalf - 4} -612 Z`, lighten(col, 0.14), '', { sw: 5.5 });
  }
  void r;
  return out;
}

/** Flat stacked placemats / napkins / coasters with pattern. */
export function flatStack(c: Ctx, o: { pattern?: PatKind; count?: number; w?: number; d?: number; motifCol?: string; border?: string; shape?: 'rect' | 'round'; offset?: number; } = {}): string {
  const r = c.rng;
  const n = o.count ?? 4;
  const w = o.w ?? 300;
  const h = o.d ?? 200;
  const base = c.a;
  const border = o.border ?? c.b;
  const motif = o.motifCol ?? (base === '#F1E8D8' || base === c.n ? c.b : lighten(base, 0.48));
  let out = '';
  for (let i = n - 1; i >= 0; i--) {
    const off = (i - (n - 1) / 2) * (o.offset ?? 16);
    const cx = off;
    const cy = -h / 2 - 6 - i * 12;
    if (o.shape === 'round') {
      const R = w / 2 - i * 3;
      const d = `M ${-R} ${cy} A ${R} ${h / 2} 0 1 0 ${R} ${cy} A ${R} ${h / 2} 0 1 0 ${-R} ${cy} Z`;
      let deco = `<path d="${d}" fill="${i === 0 ? lighten(base, 0.1) : base}"/>`;
      if (i === 0) {
        deco += pattern(o.pattern ?? 'medallion', -R, cy - h / 2, R * 2, h, motif, border, c, 0.78);
        deco += `<ellipse cx="0" cy="${cy}" rx="${R - 12}" ry="${h / 2 - 10}" fill="none" stroke="${border}" stroke-width="7"/>`;
      }
      out += shape(d, 'none', deco, { sw: 5.5 });
    } else {
      const d = `M ${cx - w / 2 + 10} ${cy - h / 2} L ${cx + w / 2 - 10} ${cy - h / 2} Q ${cx + w / 2} ${cy - h / 2} ${cx + w / 2} ${cy - h / 2 + 10} L ${cx + w / 2} ${cy + h / 2 - 8} Q ${cx + w / 2} ${cy + h / 2} ${cx + w / 2 - 12} ${cy + h / 2} L ${cx - w / 2 + 12} ${cy + h / 2} Q ${cx - w / 2} ${cy + h / 2} ${cx - w / 2} ${cy + h / 2 - 8} L ${cx - w / 2} ${cy - h / 2 + 10} Q ${cx - w / 2} ${cy - h / 2} ${cx - w / 2 + 10} ${cy - h / 2} Z`;
      let deco = `<path d="${d}" fill="${i === 0 ? lighten(base, 0.08) : base}"/>`;
      if (i === 0) {
        deco += `<rect x="${cx - w / 2 + 16}" y="${cy - h / 2 + 16}" width="${w - 32}" height="${h - 32}" fill="none" stroke="${border}" stroke-width="8"/>`;
        deco += pattern(o.pattern ?? 'stripes', cx - w / 2 + 36, cy - h / 2 + 36, w - 72, h - 72, motif, border, c, 0.75);
      } else {
        deco += `<line x1="${cx - w / 2 + 24}" y1="${cy + h / 2 - 6}" x2="${cx + w / 2 - 24}" y2="${cy + h / 2 - 6}" stroke="${darken(base, 0.3)}" stroke-width="4" opacity="0.4"/>`;
      }
      out += shape(d, 'none', deco, { sw: 5.5 });
    }
  }
  void r;
  return out;
}

// ---------------------------------------------------------------------------
// Apron, curtain, yardage, bandana, gift wrap
// ---------------------------------------------------------------------------

export function apron(c: Ctx, o: { pattern?: PatKind; pocket?: boolean; motifCol?: string; border?: string } = {}): string {
  const r = c.rng;
  const base = c.a;
  const motif = o.motifCol ?? lighten(base, 0.5);
  const border = o.border ?? c.b;
  let out = '';
  // hook
  out += stroke('M 0 -640 C 0 -664 22 -670 28 -652', INK, 12) + stroke('M 0 -640 C 0 -664 22 -670 28 -652', C.brass, 6);
  // neck strap
  out += stroke('M -58 -560 C -70 -646 -30 -662 0 -662 C 30 -662 70 -646 58 -560', INK, 26) + stroke('M -58 -560 C -70 -646 -30 -662 0 -662 C 30 -662 70 -646 58 -560', darken(base, 0.08), 15);
  // waist ties
  out += stroke('M -150 -300 C -220 -318 -252 -292 -262 -250', INK, 24) + stroke('M -150 -300 C -220 -318 -252 -292 -262 -250', darken(base, 0.08), 14);
  out += stroke('M 150 -300 C 220 -318 252 -292 262 -250', INK, 24) + stroke('M 150 -300 C 220 -318 252 -292 262 -250', darken(base, 0.08), 14);
  // body (bib + skirt)
  const d = 'M -128 -560 C -70 -548 70 -548 128 -560 C 122 -470 118 -400 124 -336 C 190 -320 214 -280 216 -210 C 220 -140 232 -70 236 -14 C 150 8 -150 8 -236 -14 C -232 -70 -220 -140 -216 -210 C -214 -280 -190 -320 -124 -336 C -118 -400 -122 -470 -128 -560 Z';
  let deco = `<path d="${d}" fill="${base}"/>`;
  deco += shadeFill('M 90 -570 C 122 -420 170 -330 180 -20 L 250 -10 L 240 -570 Z', darken(base, 0.5), 0.15);
  deco += pattern(o.pattern ?? 'buti', -236, -560, 472, 566, motif, border, c, 1);
  // hem band
  deco += rect(-240, -58, 480, 60, border);
  deco += rect(-240, -66, 480, 8, lighten(border, 0.4));
  deco += stripesH(-240, -36, 480, 10, 14, lighten(border, 0.4), 3, 0.8);
  // pocket
  if (o.pocket !== false) {
    const pd = 'M -86 -238 L 86 -238 L 86 -136 C 86 -118 72 -106 54 -106 L -54 -106 C -72 -106 -86 -118 -86 -136 Z';
    let pdeco = `<path d="${pd}" fill="${darken(base, 0.06)}"/>`;
    pdeco += stroke('M -86 -238 L 86 -238', border, 9) + stroke('M 0 -238 L 0 -110', darken(base, 0.28), 5, { dash: '8 8' });
    pdeco += `<rect x="-70" y="-222" width="56" height="96" fill="none" stroke="${lighten(base, 0.3)}" stroke-width="3" opacity="0.5"/>`;
    deco += shape(pd, 'none', pdeco, { sw: 4.5 });
  }
  deco += gloss('M -104 -520 C -100 -450 -100 -390 -104 -350', '#FFFFFF', 0.24, 10);
  out += shape(d, 'none', deco, { sw: 5.5 });
  // metal grommet where bib meets strap
  out += circ(-56, -556, 9, C.brass, { stroke: INK, sw: 4 }) + circ(56, -556, 9, C.brass, { stroke: INK, sw: 4 });
  void r;
  return out;
}

export function curtain(c: Ctx, o: { pattern?: PatKind; base?: string; border?: string; motifCol?: string } = {}): string {
  const r = c.rng;
  const base = o.base ?? c.a;
  const border = o.border ?? c.b;
  const motif = o.motifCol ?? lighten(base, 0.5);
  let out = '';
  // rod
  out += stroke('M -220 -624 L 220 -624', INK, 24) + stroke('M -220 -624 L 220 -624', C.woodLight, 15);
  out += circ(-220, -624, 22, C.wood, { stroke: INK, sw: 5.5 }) + circ(220, -624, 22, C.wood, { stroke: INK, sw: 5.5 });
  // rings
  for (const rx of [-142, -74, -6, 62, 130]) {
    out += circ(rx, -612, 15, 'none', { stroke: INK, sw: 12 }) + circ(rx, -612, 15, 'none', { stroke: C.brass, sw: 5 });
  }
  // panel outline with wavy hem
  const d = 'M -156 -610 L 152 -610 C 160 -430 156 -240 168 -26 C 120 -8 76 6 40 -12 C 4 4 -36 8 -72 -10 C -108 4 -140 -6 -166 -20 C -158 -230 -162 -430 -156 -610 Z';
  let deco = `<path d="${d}" fill="${base}"/>`;
  // folds as vertical wavy strips
  const foldCols = [darken(base, 0.35), lighten(base, 0.3), darken(base, 0.35), lighten(base, 0.3), darken(base, 0.35)];
  for (let i = 0; i < 5; i++) {
    const fx = -156 + (i + 0.5) * (312 / 5);
    const wv = 12;
    deco += `<path d="M ${f(fx)} -610 C ${f(fx + wv)} -420 ${f(fx - wv)} -220 ${f(fx + 4)} -6" fill="none" stroke="${foldCols[i]}" stroke-width="18" opacity="0.2" stroke-linecap="round"/>`;
    deco += `<path d="M ${f(fx + 14)} -610 C ${f(fx + wv + 14)} -420 ${f(fx - wv + 14)} -220 ${f(fx + 18)} -6" fill="none" stroke="#FFFFFF" stroke-width="8" opacity="0.18" stroke-linecap="round"/>`;
  }
  deco += pattern(o.pattern ?? 'buti', -160, -606, 320, 590, motif, border, c, 1);
  // hem border
  deco += `<path d="M -164 -70 C -108 -54 -36 -48 4 -62 C 44 -48 118 -54 168 -72 L 172 -20 C 118 -4 44 2 4 -14 C -36 4 -108 -6 -168 -26 Z" fill="${border}"/>`;
  deco += `<path d="M -164 -84 C -108 -68 -36 -62 4 -76 C 44 -62 118 -68 168 -86" fill="none" stroke="${lighten(border, 0.4)}" stroke-width="6" stroke-linecap="round"/>`;
  for (let i = 0; i < 6; i++) deco += flower(-120 + i * 48, -36 - (i % 2 ? 2 : 0), 14, 8, lighten(border, 0.42), border, { rotate: i * 17 });
  // heading pleats
  deco += rect(-166, -610, 326, 36, darken(base, 0.1));
  for (let i = 0; i < 8; i++) deco += `<line x1="${-150 + i * 42}" y1="-606" x2="${-146 + i * 42}" y2="-578" stroke="${lighten(base, 0.35)}" stroke-width="4" opacity="0.6"/>`;
  deco += `<rect x="-166" y="-574" width="326" height="7" fill="${border}" opacity="0.8"/>`;
  void r;
  out += shape(d, 'none', deco, { sw: 5.5 });
  return out;
}

export function fabricBolt(c: Ctx, o: { pattern?: PatKind; motifCol?: string; border?: string; /** show hanging length rather than roll */ sheet?: boolean } = {}): string {
  const base = c.a;
  const border = o.border ?? c.b;
  const motif = o.motifCol ?? lighten(base, 0.5);
  let out = '';
  // bolt roll lying at back, partly wrapped by the unrolling sheet
  const rollY = -288;
  out += shape(`M -158 ${rollY} C -158 ${rollY - 76} 158 ${rollY - 76} 158 ${rollY} L 158 ${rollY + 40} C 158 ${rollY + 110} -158 ${rollY + 110} -158 ${rollY + 40} Z`, darken(base, 0.06), stripesV(-158, rollY - 76, 316, 186, 28, boundaryColor(base), 7, 0.25) + gloss(`M -138 ${rollY + 4} L -138 ${rollY + 34}`, '#FFFFFF', 0.3, 12), { sw: 5.5 });
  out += ell(158, rollY + 20, 26, 48, lighten(base, 0.18), { stroke: INK, sw: 5.5 }) + ell(158, rollY + 20, 12, 25, darken(base, 0.38), { stroke: INK, sw: 4 });
  out += ell(158, rollY + 20, 5, 11, lighten(base, 0.3));
  // sheet unrolling forward from the bolt onto the table
  const sheet = 'M -158 -304 C -84 -338 84 -338 158 -306 C 178 -232 198 -118 216 0 C 122 24 -108 26 -216 6 C -196 -118 -176 -232 -158 -304 Z';
  let deco = `<path d="${sheet}" fill="${base}"/>`;
  deco += pattern(o.pattern ?? 'buti', -224, -330, 448, 370, motif, border, c, 0.92);
  // selvedge stripes
  deco += `<path d="M -158 -304 C -176 -232 -196 -118 -216 6" fill="none" stroke="${border}" stroke-width="16" opacity="0.9"/>`;
  deco += `<path d="M 158 -306 C 178 -232 198 -118 216 0" fill="none" stroke="${border}" stroke-width="16" opacity="0.9"/>`;
  deco += `<path d="M -136 -304 C -154 -232 -174 -120 -192 6" fill="none" stroke="${lighten(border, 0.4)}" stroke-width="4" opacity="0.8"/>`;
  deco += `<path d="M 136 -306 C 156 -234 176 -122 192 0" fill="none" stroke="${lighten(border, 0.4)}" stroke-width="4" opacity="0.8"/>`;
  // fold wave shading
  deco += `<path d="M -118 -308 C -94 -196 -86 -92 -92 16" fill="none" stroke="${darken(base, 0.35)}" stroke-width="10" opacity="0.2" stroke-linecap="round"/>`;
  deco += `<path d="M 46 -322 C 66 -210 82 -100 96 14" fill="none" stroke="${darken(base, 0.35)}" stroke-width="12" opacity="0.18" stroke-linecap="round"/>`;
  deco += `<path d="M -46 -322 C -56 -210 -56 -96 -48 18" fill="none" stroke="#FFFFFF" stroke-width="8" opacity="0.16" stroke-linecap="round"/>`;
  // rolled edge at the top of the sheet
  deco += `<path d="M -150 -318 C -84 -350 84 -350 150 -320" fill="none" stroke="${lighten(base, 0.3)}" stroke-width="14" opacity="0.6" stroke-linecap="round"/>`;
  out += shape(sheet, 'none', deco, { sw: 5.5 });
  return out;
}

function boundaryColor(c: string): string {
  return mix(c, C.charcoal, 0.3);
}

export function bandana(c: Ctx, o: { pattern?: PatKind; motifCol?: string; border?: string } = {}): string {
  const base = c.a;
  const border = o.border ?? c.b;
  const motif = o.motifCol ?? lighten(base, 0.5);
  // folded triangle kerchief: base sits on the table, apex points up
  const d = 'M -238 0 C -120 -14 120 -14 238 0 C 150 -80 76 -158 0 -226 C -76 -158 -150 -80 -238 0 Z';
  const back = `<g transform="translate(14 -26) rotate(7) scale(0.95)">${shape(d, lighten(border, 0.1), pattern('stars', -238, -230, 476, 230, lighten(border, 0.48), base, c, 0.9), { sw: 5.5 })}</g>`;
  let deco = `<path d="${d}" fill="${base}"/>`;
  deco += pattern(o.pattern ?? 'stars', -238, -226, 476, 230, motif, border, c, 0.9);
  // border along the V edges
  deco += `<path d="M -238 0 C -150 -80 -76 -158 0 -226 C 76 -158 150 -80 238 0" fill="none" stroke="${border}" stroke-width="22" stroke-linejoin="round"/>`;
  deco += `<path d="M -206 -8 C -130 -78 -66 -144 0 -200 C 66 -144 130 -78 206 -8" fill="none" stroke="${lighten(border, 0.4)}" stroke-width="5" stroke-dasharray="3 12" stroke-linecap="round"/>`;
  deco += `<path d="M -238 0 C -120 -14 120 -14 238 0" fill="none" stroke="${border}" stroke-width="16"/>`;
  // stacked-fold hint at the base
  deco += `<path d="M -206 2 C -100 -8 100 -8 206 2" fill="none" stroke="${darken(base, 0.35)}" stroke-width="4" opacity="0.45"/>`;
  deco += gloss('M -150 -46 C -100 -98 -54 -138 -18 -176', '#FFFFFF', 0.22, 9);
  return `<g transform="rotate(-3)">${back}${shape(d, 'none', deco, { sw: 5.5 })}</g>`;
}

export function giftWrapSet(c: Ctx): string {
  const cols = [c.a, c.b, c.c, lighten(c.a, 0.2)];
  const pats: PatKind[] = ['buti', 'lattice', 'diamond', 'stars'];
  let out = '';
  // three rolled sheets standing
  const rolls = [
    { x: -150, h: 520, tilt: -7, col: cols[0], pat: pats[0] },
    { x: -48, h: 580, tilt: 2, col: cols[1], pat: pats[1] },
    { x: 58, h: 540, tilt: 6, col: cols[2], pat: pats[2] },
  ];
  rolls.forEach((rl, i) => {
    const d = `M ${rl.x - 44} 0 L ${rl.x - 44} ${-rl.h + 20} C ${rl.x - 44} ${-rl.h - 4} ${rl.x + 44} ${-rl.h - 4} ${rl.x + 44} ${-rl.h + 20} L ${rl.x + 44} 0 Z`;
    let deco = `<path d="${d}" fill="${rl.col}"/>`;
    deco += pattern(rl.pat, rl.x - 44, -rl.h - 10, 88, rl.h, lighten(rl.col, 0.45), darken(rl.col, 0.25), c, 0.7);
    deco += shadeFill(`M ${rl.x + 8} ${-rl.h - 10} C ${rl.x + 52} ${-rl.h + 80} ${rl.x + 52} -80 ${rl.x + 20} 10 L ${rl.x + 70} 10 L ${rl.x + 70} ${-rl.h - 10} Z`, darken(rl.col, 0.5), 0.2);
    deco += gloss(`M ${rl.x - 28} -30 L ${rl.x - 28} ${-rl.h + 30}`, '#FFFFFF', 0.3, 10);
    out += `<g transform="rotate(${rl.tilt} ${rl.x} 0)">${shape(d, 'none', deco, { sw: 5.5 })}</g>`;
    // rolled spiral top
    const topY = -rl.h + 22;
    out += `<g transform="rotate(${rl.tilt} ${rl.x} 0)">${ell(rl.x, topY - 12, 44, 14, lighten(rl.col, 0.18), { stroke: INK, sw: 5 })}${stroke(`M ${rl.x - 26} ${topY - 12} C ${rl.x - 14} ${topY - 22} ${rl.x + 10} ${topY - 22} ${rl.x + 18} ${topY - 14} C ${rl.x + 22} ${topY - 8} ${rl.x + 4} ${topY - 4} ${rl.x - 4} ${topY - 10}`, darken(rl.col, 0.3), 4)}</g>`;
    void i;
  });
  // flat folded sheets leaning at right
  for (let i = 0; i < 2; i++) {
    const x = 146 + i * 20;
    const col = cols[(i + 1) % cols.length];
    const d = `M ${x} 0 L ${x + 4} -420 L ${x + 76} -406 L ${x + 72} 2 Z`;
    let deco = `<path d="${d}" fill="${col}"/>`;
    deco += pattern(pats[(i + 2) % pats.length], x, -430, 86, 430, lighten(col, 0.45), darken(col, 0.25), c, 0.6);
    deco += gloss(`M ${x + 14} -20 L ${x + 16} -380`, '#FFFFFF', 0.25, 8);
    out += shape(d, 'none', deco, { sw: 5.5 });
  }
  // twine spool in front
  out += shape('M -150 -44 L -150 -8 C -150 6 -56 6 -56 -8 L -56 -44 Z', C.jute, stripesH(-150, -44, 94, 40, 9, darken(C.jute, 0.25), 3, 0.7) + gloss('M -136 -36 L -136 -12', '#FFFFFF', 0.25, 8), { sw: 5.5 });
  out += ell(-103, -44, 47, 13, C.kraft, { stroke: INK, sw: 5 }) + ell(-103, -44, 14, 5, darken(C.kraft, 0.4));
  out += stroke('M -60 -20 C -20 -34 24 -8 60 -22 C 92 -34 120 -22 150 -30', INK, 8, {}) + stroke('M -60 -20 C -20 -34 24 -8 60 -22 C 92 -34 120 -22 150 -30', C.jute, 4.5);
  return out;
}
