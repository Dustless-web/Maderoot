/**
 * Handmade paper & stationery drawers.
 * Journals, deckle-edge cards, sketchbooks, papier-mâché boxes,
 * tags, albums and bookmarks.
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
  sprig,
  stripesH,
  stripesV,
  stroke,
  type Rng,
} from './core';
import type { Ctx } from './types';
import { pattern, type PatKind } from './textiles';

export function copticJournal(c: Ctx, o: { open?: boolean; marbling?: boolean } = {}): string {
  const r = c.rng;
  const base = c.a;
  let out = '';
  // wooden display block or folded linen underneath
  out += shape('M -210 0 C -220 -20 220 -20 210 0 C 150 16 -150 16 -210 0 Z', C.woodLight, '', { sw: 5.5 });
  // thick hardback journal standing upright at slight 3/4 angle
  const jw = 176;
  const jh = 490;
  const spineW = 68;
  const topY = -jh;
  // back block shadow
  out += `<rect x="${-jw - 10}" y="${topY + 14}" width="${jw * 2 + 20}" height="${jh}" rx="12" fill="#2A1B12" opacity="0.18" filter="url(#blur14)"/>`;

  // exposed coptic spine on the left side
  const spD = `M ${-jw} ${topY + 16} L ${-jw + spineW} ${topY} L ${-jw + spineW} -6 L ${-jw} 10 Z`;
  let spDec = `<path d="${spD}" fill="#E8DEC9"/>`;
  // visible folded page signatures (layers of cream paper folded)
  for (let s = 0; s < 7; s++) {
    const y0 = topY + 14 + s * 68;
    spDec += `<line x1="${-jw}" y1="${y0}" x2="${-jw + spineW}" y2="${y0 - 16}" stroke="${darken('#E8DEC9', 0.28)}" stroke-width="3.5" opacity="0.6"/>`;
    // chain stitch knot loops across spine
    for (const sx of [-jw + 18, -jw + 46]) {
      spDec += `<path d="M ${sx} ${y0 + 10} C ${sx - 10} ${y0 + 26} ${sx + 10} ${y0 + 44} ${sx} ${y0 + 58}" fill="none" stroke="${C.terra}" stroke-width="4.5" stroke-linecap="round"/>`;
      spDec += `<circle cx="${sx}" cy="${y0 + 34}" r="3.2" fill="${C.cream}"/>`;
    }
  }
  out += shape(spD, 'none', spDec, { sw: 5.5 });

  // front cover panel
  const cvD = `M ${-jw + spineW} ${topY} L ${jw} ${topY + 28} L ${jw} 22 L ${-jw + spineW} -6 Z`;
  let cvDec = `<path d="${cvD}" fill="${base}"/>`;
  if (o.marbling) {
    // marbled combed patterns
    for (let k = 0; k < 6; k++) {
      const my = topY + 40 + k * 74;
      cvDec += `<path d="M ${-jw + spineW} ${my} Q 0 ${my - 30} ${jw} ${my + 28}" fill="none" stroke="${c.b}" stroke-width="12" opacity="0.7"/>`;
      cvDec += `<path d="M ${-jw + spineW} ${my + 16} Q 0 ${my - 14} ${jw} ${my + 44}" fill="none" stroke="${C.ochre}" stroke-width="7" opacity="0.75"/>`;
    }
  } else {
    // botanical letterpress / debossed motif
    cvDec += dotsScatter(-jw + spineW + 10, topY + 20, jw * 2 - spineW - 20, jh - 40, 26, darken(base, 0.22), 1.6, 3.4, r, 0.35);
    cvDec += `<g transform="translate(${jw * 0.24} ${topY + jh * 0.44}) rotate(-2)">`;
    cvDec += flower(0, 0, 56, 8, lighten(base, 0.22), darken(base, 0.3), { rotate: 12 });
    cvDec += circ(0, 0, 18, darken(base, 0.35), { stroke: lighten(base, 0.3), sw: 3 });
    cvDec += `<path d="M 0 36 C -18 64 -34 110 -28 156" fill="none" stroke="${darken(base, 0.4)}" stroke-width="5" stroke-linecap="round"/>`;
    cvDec += `<path d="${leafPath(-14, 80, 54, 20, -0.6)}" fill="${darken(base, 0.25)}" stroke="${INK}" stroke-width="3.5"/>`;
    cvDec += `<path d="${leafPath(-22, 120, 50, 18, 2.6)}" fill="${darken(base, 0.25)}" stroke="${INK}" stroke-width="3.5"/>`;
    cvDec += `</g>`;
    // debossed framed border
    cvDec += `<path d="M ${-jw + spineW + 18} ${topY + 24} L ${jw - 20} ${topY + 48} L ${jw - 20} 4 L ${-jw + spineW + 18} -18 Z" fill="none" stroke="${darken(base, 0.32)}" stroke-width="4.5" opacity="0.6"/>`;
  }
  // cover label plaque
  cvDec += `<g transform="translate(${jw * 0.24} ${topY + jh * 0.78}) rotate(3)">`;
  cvDec += `<rect x="-56" y="-22" width="112" height="44" rx="6" fill="#FDF7EA" stroke="${darken(base, 0.35)}" stroke-width="3.5"/>`;
  cvDec += `<line x1="-38" y1="-4" x2="38" y2="-4" stroke="${darken('#FDF7EA', 0.4)}" stroke-width="3" stroke-linecap="round"/>`;
  cvDec += `<line x1="-24" y1="8" x2="24" y2="8" stroke="${darken('#FDF7EA', 0.35)}" stroke-width="2.5" stroke-linecap="round"/>`;
  cvDec += `</g>`;
  cvDec += shadeFill(`M ${jw * 0.4} ${topY + 20} L ${jw + 10} ${topY + 30} L ${jw + 10} 24 L ${jw * 0.4} 20 Z`, '#1C120B', 0.22);
  cvDec += gloss(`M ${-jw + spineW + 10} ${topY + 16} L ${-jw + spineW + 10} -10`, '#FFFFFF', 0.3, 12);
  out += shape(cvD, 'none', cvDec, { sw: 5.5 });

  // wrapped linen cord closure with ceramic bead
  out += stroke(`M ${-jw + spineW - 4} ${topY + jh * 0.54} Q 10 ${topY + jh * 0.54 + 20} ${jw + 16} ${topY + jh * 0.54 + 40}`, INK, 12);
  out += stroke(`M ${-jw + spineW - 4} ${topY + jh * 0.54} Q 10 ${topY + jh * 0.54 + 20} ${jw + 16} ${topY + jh * 0.54 + 40}`, C.jute, 7);
  out += circ(jw + 16, topY + jh * 0.54 + 40, 16, C.terra, { stroke: INK, sw: 4.5 });
  out += circ(jw + 14, topY + jh * 0.54 + 37, 4.5, '#FFFFFF');
  return out;
}

export function sketchbook(c: Ctx): string {
  const r = c.rng;
  const base = c.a;
  let out = '';
  // wide landscape hardcover book lying flat with cover angled open or closed
  out += shape('M -240 0 C -250 -26 250 -26 240 0 C 180 14 -180 14 -240 0 Z', C.wood, '', { sw: 5.5 });
  // stacked deckle-edge paper block
  const by = -30;
  out += shape(`M -226 ${by} L -220 ${by - 120} L 220 ${by - 120} L 226 ${by} Z`, '#F4ECE0', stripesH(-224, by - 116, 448, 112, 10, darken('#F4ECE0', 0.22), 3, 0.55), { sw: 5 });
  // textured deckle edge along front
  for (let i = -20; i <= 20; i++) {
    const px = i * 11;
    out += `<circle cx="${px}" cy="${by - r.range(2, 6)}" r="3" fill="${darken('#F4ECE0', 0.15)}"/>`;
  }
  // top cover (folded back or closed with raw kraft texture)
  const topCover = `M -236 ${by - 120} L -228 ${by - 150} L 228 ${by - 150} L 236 ${by - 120} Z`;
  out += shape(topCover, darken(base, 0.12), '', { sw: 5.5 });

  // artist pencil and botanical sample resting across the book
  out += `<g transform="translate(40 ${by - 160}) rotate(-18)">`;
  // hexagonal cedar pencil
  out += shape('M -160 -8 L 120 -8 L 160 0 L 120 8 L -160 8 Z', '#D48C46', `<line x1="-160" y1="0" x2="120" y2="0" stroke="${darken('#D48C46', 0.25)}" stroke-width="3"/><path d="M 120 -8 L 160 0 L 120 8 Z" fill="#E8D5B5"/><path d="M 148 -2.5 L 160 0 L 148 2.5 Z" fill="${INK}"/>`, { sw: 4.5 });
  out += `<rect x="-172" y="-9" width="16" height="18" rx="3" fill="${C.brass}" stroke="${INK}" stroke-width="3.5"/>`;
  out += `<rect x="-192" y="-8" width="20" height="16" rx="4" fill="${C.rose}" stroke="${INK}" stroke-width="3.5"/>`;
  out += `</g>`;

  // pressed fern leaf lying on the book
  out += `<g transform="translate(-80 ${by - 146}) rotate(26)">`;
  out += sprig(0, 0, 160, -1.57, C.forest, r, 1.3);
  out += `</g>`;
  return out;
}

export function botanicalCards(c: Ctx): string {
  const r = c.rng;
  let out = '';
  // stack of 3 handmade deckle-edge greeting cards fanned out
  const card = (cx: number, cy: number, rot: number, plant: 'fern' | 'flower' | 'eucalyptus') => {
    let g = `<g transform="translate(${cx} ${cy}) rotate(${rot})">`;
    const cw = 200;
    const ch = 280;
    const d = `M ${-cw / 2} ${-ch / 2} L ${cw / 2} ${-ch / 2} L ${cw / 2} ${ch / 2} L ${-cw / 2} ${ch / 2} Z`;
    let deco = `<path d="${d}" fill="#FAF4E8"/>`;
    // deckle edge feathering
    deco += dotsScatter(-cw / 2 + 6, -ch / 2 + 6, cw - 12, ch - 12, 34, darken('#FAF4E8', 0.18), 1.2, 2.8, r, 0.4);
    // debossed framed border
    deco += `<rect x="${-cw / 2 + 14}" y="${-ch / 2 + 14}" width="${cw - 28}" height="${ch - 28}" rx="4" fill="none" stroke="${darken('#FAF4E8', 0.24)}" stroke-width="3" stroke-dasharray="4 6"/>`;
    // botanical specimen inside
    if (plant === 'fern') {
      deco += `<g transform="translate(0 30)">${sprig(0, 0, 120, -1.57, C.forest, r, 1.1)}</g>`;
      deco += `<line x1="-36" y1="84" x2="36" y2="84" stroke="${darken('#FAF4E8', 0.4)}" stroke-width="2.5" stroke-linecap="round"/>`;
    } else if (plant === 'flower') {
      deco += `<g transform="translate(0 -10)">${flower(0, 0, 38, 8, C.terra, C.ochre, { rotate: 8, stroke: INK, sw: 3.5 })}<path d="M 0 24 C -4 54 8 84 2 110" fill="none" stroke="${C.sageDark}" stroke-width="4" stroke-linecap="round"/><path d="${leafPath(-4, 56, 36, 14, -0.6)}" fill="${C.sage}" stroke="${INK}" stroke-width="3"/></g>`;
    } else {
      deco += `<g transform="translate(0 20)">${sprig(0, 0, 130, -1.57, C.sageDark, r, 1.2)}</g>`;
    }
    deco += gloss(`M ${-cw / 2 + 10} ${-ch / 2 + 10} L ${-cw / 2 + 10} ${ch / 2 - 10}`, '#FFFFFF', 0.35, 8);
    g += shape(d, 'none', deco, { sw: 5 }) + `</g>`;
    return g;
  };
  out += card(70, -220, 14, 'eucalyptus');
  out += card(-50, -200, -8, 'flower');
  out += card(10, -160, 2, 'fern');
  // kraft envelope tucked behind/underneath
  out += shape('M -160 0 L -160 -90 L 160 -90 L 160 0 Z', C.kraft, `<path d="M -160 -90 L 0 -10 L 160 -90" fill="none" stroke="${darken(C.kraft, 0.3)}" stroke-width="4.5"/>`, { sw: 5 });
  return out;
}

export function marbledNotebooks(c: Ctx): string {
  const r = c.rng;
  let out = '';
  // stack of 2 marbled pocket notebooks, top one slightly rotated
  const book = (cy: number, rot: number, colA: string, colB: string) => {
    let g = `<g transform="translate(0 ${cy}) rotate(${rot})">`;
    const w = 240;
    const h = 330;
    const d = `M ${-w / 2} ${-h / 2} L ${w / 2} ${-h / 2} L ${w / 2} ${h / 2} L ${-w / 2} ${h / 2} Z`;
    let deco = `<path d="${d}" fill="${colA}"/>`;
    // fine combed marbling waves
    for (let i = 0; i < 9; i++) {
      const yy = -h / 2 + 20 + i * 36;
      deco += `<path d="M ${-w / 2} ${yy} Q ${-w / 4} ${yy - 20} 0 ${yy} T ${w / 2} ${yy}" fill="none" stroke="${colB}" stroke-width="9" opacity="0.8" stroke-linecap="round"/>`;
      deco += `<path d="M ${-w / 2} ${yy + 12} Q ${-w / 4} ${yy - 8} 0 ${yy + 12} T ${w / 2} ${yy + 12}" fill="none" stroke="${C.brassLight}" stroke-width="4" opacity="0.6"/>`;
    }
    // spine cloth tape on left
    deco += `<rect x="${-w / 2}" y="${-h / 2}" width="34" height="${h}" fill="${darken(colA, 0.4)}" stroke="${INK}" stroke-width="4"/>`;
    // label
    deco += `<rect x="-44" y="-24" width="88" height="48" rx="6" fill="#FDF7EC" stroke="${darken(colA, 0.35)}" stroke-width="3.5"/>`;
    deco += `<line x1="-28" y1="-4" x2="28" y2="-4" stroke="${darken('#FDF7EC', 0.4)}" stroke-width="3" stroke-linecap="round"/>`;
    deco += `<line x1="-18" y1="8" x2="18" y2="8" stroke="${darken('#FDF7EC', 0.35)}" stroke-width="2.5" stroke-linecap="round"/>`;
    g += shape(d, 'none', deco, { sw: 5 }) + `</g>`;
    return g;
  };
  out += book(-140, -6, C.indigo, C.cream);
  out += book(-110, 8, C.terra, C.ochre);
  return out;
}

export function paperLampshade(c: Ctx): string {
  const base = c.a;
  let out = '';
  // hanging cord from ceiling
  out += stroke('M 0 -720 L 0 -540', INK, 10) + stroke('M 0 -720 L 0 -540', C.charcoalLight, 5);
  out += shape('M -26 -714 L 26 -714 L 18 -748 L -18 -748 Z', C.charcoal, '', { sw: 4.5 });
  // origami geometric pleated paper shade (lantern)
  // diamond accordion folds radiating from center
  const cy = -340;
  const rw = 220;
  const rh = 180;
  const topY = cy - rh;
  const botY = cy + rh;

  // polygon lantern silhouette
  const d = `M 0 ${topY} L ${rw * 0.7} ${topY + rh * 0.35} L ${rw} ${cy} L ${rw * 0.7} ${botY - rh * 0.35} L 0 ${botY} L ${-rw * 0.7} ${botY - rh * 0.35} L ${-rw} ${cy} L ${-rw * 0.7} ${topY + rh * 0.35} Z`;
  let deco = `<path d="${d}" fill="#FAF5E8"/>`;
  // warm internal candle glow
  deco += `<circle cx="0" cy="${cy}" r="110" fill="${C.honey}" opacity="0.45"/>`;

  // origami triangular facet shading
  // facets top half
  for (let i = -3; i <= 3; i++) {
    const x0 = (i / 3) * rw * 0.7;
    const x1 = ((i + 1) / 3) * rw * 0.7;
    const col = (i + 3) % 2 === 0 ? lighten('#FAF5E8', 0.1) : darken('#FAF5E8', 0.15);
    deco += `<polygon points="0,${topY} ${x0},${topY + rh * 0.35} ${x1},${topY + rh * 0.35}" fill="${col}" stroke="${darken('#FAF5E8', 0.3)}" stroke-width="2.5"/>`;
    deco += `<polygon points="${x0},${topY + rh * 0.35} ${x1},${topY + rh * 0.35} ${(x0 + x1) / 2},${cy}" fill="${col}" stroke="${darken('#FAF5E8', 0.3)}" stroke-width="2.5"/>`;
  }
  // facets bottom half
  for (let i = -3; i <= 3; i++) {
    const x0 = (i / 3) * rw * 0.7;
    const x1 = ((i + 1) / 3) * rw * 0.7;
    const col = (i + 3) % 2 === 1 ? lighten('#FAF5E8', 0.12) : darken('#FAF5E8', 0.18);
    deco += `<polygon points="0,${botY} ${x0},${botY - rh * 0.35} ${x1},${botY - rh * 0.35}" fill="${col}" stroke="${darken('#FAF5E8', 0.3)}" stroke-width="2.5"/>`;
    deco += `<polygon points="${x0},${botY - rh * 0.35} ${x1},${botY - rh * 0.35} ${(x0 + x1) / 2},${cy}" fill="${col}" stroke="${darken('#FAF5E8', 0.3)}" stroke-width="2.5"/>`;
  }
  deco += gloss(`M ${-rw * 0.6} ${cy - 40} L ${-rw * 0.2} ${topY + 30}`, '#FFFFFF', 0.35, 12);
  out += shape(d, 'none', deco, { sw: 5.5 });
  // small wooden bottom ring + tassel
  out += circ(0, botY + 12, 14, C.woodLight, { stroke: INK, sw: 4.5 });
  out += stroke(`M 0 ${botY + 24} L 0 ${botY + 84}`, C.terra, 6);
  return out;
}

export function papierMacheBox(c: Ctx): string {
  const r = c.rng;
  const base = c.a;
  let out = '';
  // small wooden display disc
  out += shape('M -170 0 C -180 -18 180 -18 170 0 C 120 12 -120 12 -170 0 Z', C.wood, '', { sw: 5.5 });
  // oval / pill-shaped papier-mâché box with domed lid
  const rimY = -180;
  const bw = 186;
  const bh = 140;
  // base body
  const body = `M ${-bw} ${rimY} C ${-bw - 8} ${rimY + bh * 0.6} ${-bw * 0.6} ${rimY + bh} 0 ${rimY + bh} C ${bw * 0.6} ${rimY + bh} ${bw + 8} ${rimY + bh * 0.6} ${bw} ${rimY} Z`;
  let bdec = `<path d="${body}" fill="${base}"/>`;
  // intricate floral jaali / kashmiri paper painting motifs
  for (let k = -2; k <= 2; k++) {
    bdec += flower(k * 54, rimY + 70, 26, 8, C.brassLight, C.madder, { rotate: k * 18 });
  }
  bdec += dotsGrid(-bw + 20, rimY + 14, bw * 2 - 40, bh - 30, 24, lighten(base, 0.35), 2.8, 0.7, true);
  bdec += shadeFill(`M 40 ${rimY} C ${bw} ${rimY + 30} ${bw} ${rimY + bh} 20 ${rimY + bh} L ${bw + 20} ${rimY + bh} L ${bw + 20} ${rimY} Z`, '#1E120A', 0.3);
  bdec += gloss(`M ${-bw + 24} ${rimY + 24} C ${-bw + 10} ${rimY + 70} ${-bw * 0.5} ${rimY + 110} -40 ${rimY + bh - 10}`, '#FFFFFF', 0.3, 14);
  out += shape(body, 'none', bdec, { sw: 5.5 });

  // domed lid sitting on top
  const lid = `M ${-bw - 8} ${rimY} C ${-bw - 8} ${rimY - 110} ${-bw * 0.4} ${rimY - 150} 0 ${rimY - 150} C ${bw * 0.4} ${rimY - 150} ${bw + 8} ${rimY - 110} ${bw + 8} ${rimY} Z`;
  let ldec = `<path d="${lid}" fill="${lighten(base, 0.08)}"/>`;
  // central medallion on lid
  ldec += flower(0, rimY - 80, 56, 12, C.brassLight, C.madder, { rotate: 8, stroke: INK, sw: 4 });
  ldec += flower(0, rimY - 80, 28, 8, C.madder, C.cream, { rotate: 16 });
  // radiating scrollwork
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ldec += `<line x1="${f(Math.cos(a) * 36)}" y1="${f(rimY - 80 + Math.sin(a) * 36)}" x2="${f(Math.cos(a) * 80)}" y2="${f(rimY - 80 + Math.sin(a) * 80)}" stroke="${C.brassLight}" stroke-width="3.5" opacity="0.8"/>`;
  }
  ldec += `<path d="M ${-bw - 4} ${rimY} C -80 ${rimY + 18} 80 ${rimY + 18} ${bw + 4} ${rimY}" fill="none" stroke="${INK}" stroke-width="12" stroke-linecap="round"/>`;
  ldec += `<path d="M ${-bw - 4} ${rimY} C -80 ${rimY + 18} 80 ${rimY + 18} ${bw + 4} ${rimY}" fill="none" stroke="${C.brass}" stroke-width="7" stroke-linecap="round"/>`;
  ldec += gloss(`M ${-bw * 0.7} ${rimY - 100} C -50 ${rimY - 136} 20 ${rimY - 136} 60 ${rimY - 120}`, '#FFFFFF', 0.35, 12);
  out += shape(lid, 'none', ldec, { sw: 5.5 });
  // finial on top of lid
  out += circ(0, rimY - 156, 16, C.brass, { stroke: INK, sw: 4.5 });
  return out;
}

export function giftTags(c: Ctx): string {
  const r = c.rng;
  let out = '';
  // set of 4 seed-paper gift tags tied with baker's twine
  const tag = (cx: number, cy: number, rot: number, col: string) => {
    let g = `<g transform="translate(${cx} ${cy}) rotate(${rot})">`;
    const tw = 110;
    const th = 190;
    // clipped corners at top
    const d = `M ${-tw / 2} ${-th / 2 + 28} L ${-tw / 2 + 28} ${-th / 2} L ${tw / 2 - 28} ${-th / 2} L ${tw / 2} ${-th / 2 + 28} L ${tw / 2} ${th / 2} L ${-tw / 2} ${th / 2} Z`;
    let deco = `<path d="${d}" fill="#FAF3E6"/>`;
    // embedded wildflower seeds & petal specks
    deco += dotsScatter(-tw / 2 + 10, -th / 2 + 10, tw - 20, th - 20, 24, col, 1.4, 3.2, r, 0.7);
    // punch hole
    deco += circ(0, -th / 2 + 24, 10, '#EAE0CE', { stroke: INK, sw: 3.5 });
    // plant sprig print
    deco += `<g transform="translate(0 34)">${sprig(0, 0, 74, -1.57, col, r, 0.9)}</g>`;
    // "handmade with love" dotted line
    deco += `<line x1="-30" y1="64" x2="30" y2="64" stroke="${darken('#FAF3E6', 0.35)}" stroke-width="2.5" stroke-dasharray="3 4"/>`;
    g += shape(d, 'none', deco, { sw: 4.5 });
    // twine loop through hole
    g += stroke(`M 0 ${-th / 2 + 24} C -16 ${-th / 2 - 20} 16 ${-th / 2 - 50} 0 ${-th / 2 - 70}`, INK, 8);
    g += stroke(`M 0 ${-th / 2 + 24} C -16 ${-th / 2 - 20} 16 ${-th / 2 - 50} 0 ${-th / 2 - 70}`, C.jute, 4.5);
    g += `</g>`;
    return g;
  };
  out += tag(-90, -140, -16, C.forest);
  out += tag(80, -150, 14, C.madder);
  out += tag(0, -110, 2, C.sageDark);
  return out;
}

export function accordionAlbum(c: Ctx): string {
  const r = c.rng;
  const base = c.a;
  let out = '';
  // concertina / zig-zag fold photo album fanned open
  out += shape('M -240 0 C -250 -20 250 -20 240 0 C 160 14 -160 14 -240 0 Z', C.woodLight, '', { sw: 5.5 });
  // zigzag folds: 5 panels angled back and forth
  const panels = [
    { x0: -190, y0: -280, x1: -110, y1: -240, col: '#FAF4E8', tilt: 1 },
    { x0: -110, y0: -240, x1: -30, y1: -290, col: '#F4ECE0', tilt: -1 },
    { x0: -30, y0: -290, x1: 50, y1: -240, col: '#FAF4E8', tilt: 1 },
    { x0: 50, y0: -240, x1: 130, y1: -290, col: '#F4ECE0', tilt: -1 },
    { x0: 130, y0: -290, x1: 200, y1: -250, col: '#FAF4E8', tilt: 1 },
  ];
  panels.forEach((p, i) => {
    const d = `M ${p.x0} ${p.y0} L ${p.x1} ${p.y1} L ${p.x1} 0 L ${p.x0} 0 Z`;
    let deco = `<path d="${d}" fill="${p.col}"/>`;
    // photo mount corner tabs or small botanical photo on panel
    const cx = (p.x0 + p.x1) / 2;
    const cy = (p.y0 + 0) / 2;
    deco += `<rect x="${cx - 26}" y="${cy - 36}" width="52" height="72" rx="4" fill="${darken(p.col, 0.12)}" stroke="${INK}" stroke-width="3"/>`;
    deco += flower(cx, cy, 18, 6, base, C.ochre, { rotate: i * 24 });
    out += shape(d, 'none', deco, { sw: 4.5 });
  });
  // hard covers at both ends
  const covL = `M -210 -290 L -180 -276 L -180 8 L -210 -4 Z`;
  out += shape(covL, base, gloss('M -206 -280 L -206 -10', '#FFFFFF', 0.4, 8), { sw: 5 });
  const covR = `M 194 -260 L 224 -246 L 224 16 L 194 4 Z`;
  out += shape(covR, base, shadeFill('M 200 -250 L 220 -240 L 220 14 L 200 4 Z', '#1A1008', 0.25), { sw: 5 });
  return out;
}
