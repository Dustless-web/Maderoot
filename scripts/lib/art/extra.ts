import { C, INK, circ, darken, dotsScatter, ell, flower, leafPath, lighten, line, mix, rect, shape, stroke, svgDoc, defs, makeRng } from './core';
import type { Ctx } from './types';

// ---------------------------------------------------------------------------
// Leather Craft
// ---------------------------------------------------------------------------

export function leatherBag(c: Ctx, kind: 'satchel' | 'tote' | 'crossbody' | 'sleeve' | 'pouch' = 'satchel'): string {
  const body = c.a;
  const dark = darken(body, 0.25);
  const stitch = lighten(c.n, 0.1);
  if (kind === 'tote') {
    return (
      `<path d="M-110 -320 C-110 -455 110 -455 110 -320" fill="none" stroke="${dark}" stroke-width="24" stroke-linecap="round"/>` +
      `<path d="M-110 -320 C-110 -455 110 -455 110 -320" fill="none" stroke="${body}" stroke-width="14" stroke-linecap="round"/>` +
      shape('M-205 -320 L205 -320 L180 -10 L-180 -10 Z', body,
        `<path d="M-185 -300 L185 -300 L165 -26 L-165 -26 Z" fill="none" stroke="${stitch}" stroke-width="3" stroke-dasharray="10 8" opacity="0.7"/>` +
        `<rect x="-65" y="-200" width="130" height="90" rx="10" fill="${dark}" opacity="0.22"/>` +
        `<path d="M-65 -200 L65 -200 L65 -110 L-65 -110 Z" fill="none" stroke="${stitch}" stroke-width="2.5" stroke-dasharray="7 6" opacity="0.65"/>`,
        { sw: 5 }
      ) +
      rect(-18, -320, 36, 46, dark, { rx: 8 }) +
      circ(0, -296, 8, C.brassLight, { stroke: INK, sw: 2 })
    );
  }
  if (kind === 'crossbody' || kind === 'pouch') {
    const w = kind === 'pouch' ? 140 : 175;
    return (
      `<path d="M-${w - 20} -270 C-${w - 20} -465 ${w - 20} -465 ${w - 20} -270" fill="none" stroke="${dark}" stroke-width="12" stroke-linecap="round"/>` +
      shape(`M-${w} -270 L${w} -270 C${w + 10} -90 ${w - 10} -20 0 -12 C-${w - 10} -20 -${w + 10} -90 -${w} -270 Z`, body,
        `<path d="M-${w} -270 L${w} -270 C${w - 5} -160 ${w * 0.4} -115 0 -115 C-${w * 0.4} -115 -${w - 5} -160 -${w} -270 Z" fill="${mix(body, dark, 0.2)}"/>` +
        `<path d="M-${w - 18} -252 L${w - 18} -252 C${w - 24} -170 ${w * 0.36} -130 0 -130 C-${w * 0.36} -130 -${w - 24} -170 -${w - 18} -252 Z" fill="none" stroke="${stitch}" stroke-width="3" stroke-dasharray="9 7" opacity="0.72"/>`,
        { sw: 5 }
      ) +
      rect(-22, -165, 44, 62, dark, { rx: 10, stroke: INK, sw: 3 }) +
      rect(-16, -135, 32, 26, C.brass, { rx: 5, stroke: INK, sw: 2.5 })
    );
  }
  if (kind === 'sleeve') {
    return shape('M-165 -380 L165 -380 L165 -18 L-165 -18 Z', body,
      `<path d="M-165 -380 L165 -380 L145 -270 L-145 -270 Z" fill="${mix(body, dark, 0.22)}"/>` +
      `<path d="M-150 -365 L150 -365 L150 -34 L-150 -34 Z" fill="none" stroke="${stitch}" stroke-width="3" stroke-dasharray="10 7" opacity="0.7"/>`,
      { sw: 5 }
    ) + circ(0, -270, 14, C.brass, { stroke: INK, sw: 2.5 });
  }
  // satchel
  return (
    `<path d="M-75 -310 C-75 -375 75 -375 75 -310" fill="none" stroke="${dark}" stroke-width="22" stroke-linecap="round"/>` +
    `<path d="M-75 -310 C-75 -375 75 -375 75 -310" fill="none" stroke="${body}" stroke-width="12" stroke-linecap="round"/>` +
    shape('M-220 -305 L220 -305 L210 -22 L-210 -22 Z', body,
      `<path d="M-220 -305 L220 -305 L200 -145 L-200 -145 Z" fill="${mix(body, dark, 0.16)}"/>` +
      `<path d="M-202 -288 L202 -288 L194 -40 L-194 -40 Z" fill="none" stroke="${stitch}" stroke-width="3" stroke-dasharray="10 8" opacity="0.68"/>` +
      `<path d="M-198 -145 L198 -145" stroke="${INK}" stroke-width="4" opacity="0.45"/>`,
      { sw: 5 }
    ) +
    // two buckle straps
    rect(-128, -280, 34, 195, dark, { rx: 8, stroke: INK, sw: 2.5 }) +
    rect(94, -280, 34, 195, dark, { rx: 8, stroke: INK, sw: 2.5 }) +
    rect(-136, -126, 50, 36, C.brass, { rx: 6, stroke: INK, sw: 3 }) +
    rect(86, -126, 50, 36, C.brass, { rx: 6, stroke: INK, sw: 3 }) +
    rect(-124, -118, 26, 20, dark, { rx: 3 }) +
    rect(98, -118, 26, 20, dark, { rx: 3 })
  );
}

export function leatherSmall(c: Ctx, kind: 'wallet' | 'passport' | 'journal' | 'belt' | 'keyring' | 'strap' | 'organiser' | 'roll' | 'glasses' = 'wallet'): string {
  const body = c.a;
  const dark = darken(body, 0.25);
  const stitch = lighten(c.n, 0.12);
  if (kind === 'belt') {
    return (
      `<path d="M-210 -120 C-210 -290 210 -290 210 -120 C210 -20 90 -10 0 -10 C-90 -10 -210 -20 -210 -120 Z" fill="none" stroke="${dark}" stroke-width="64"/>` +
      `<path d="M-210 -120 C-210 -290 210 -290 210 -120 C210 -20 90 -10 0 -10 C-90 -10 -210 -20 -210 -120 Z" fill="none" stroke="${body}" stroke-width="48"/>` +
      `<path d="M-210 -120 C-210 -290 210 -290 210 -120 C210 -20 90 -10 0 -10 C-90 -10 -210 -20 -210 -120 Z" fill="none" stroke="${stitch}" stroke-width="3" stroke-dasharray="10 10" opacity="0.6"/>` +
      rect(-34, -46, 68, 72, C.brass, { rx: 10, stroke: INK, sw: 4 }) +
      rect(-16, -30, 32, 40, dark, { rx: 4 }) +
      line(0, -10, 26, -10, C.brassLight, 6)
    );
  }
  if (kind === 'keyring') {
    return (
      circ(0, -250, 56, 'none', { stroke: C.brass, sw: 16 }) +
      circ(0, -250, 56, 'none', { stroke: C.brassLight, sw: 4 }) +
      shape('M-28 -205 L28 -205 L44 -48 C44 -14 -44 -14 -44 -48 Z', body,
        `<path d="M-22 -192 L22 -192 L34 -56 C34 -32 -34 -32 -34 -56 Z" fill="none" stroke="${stitch}" stroke-width="3" stroke-dasharray="7 6" opacity="0.72"/>`,
        { sw: 4.5 }
      ) +
      circ(0, -172, 10, C.brass, { stroke: INK, sw: 2 })
    );
  }
  if (kind === 'strap') {
    return (
      `<path d="M-190 -40 C-170 -260 -60 -340 0 -340 C60 -340 170 -260 190 -40" fill="none" stroke="${body}" stroke-width="44" stroke-linecap="round"/>` +
      `<path d="M-190 -40 C-170 -260 -60 -340 0 -340 C60 -340 170 -260 190 -40" fill="none" stroke="${stitch}" stroke-width="3" stroke-dasharray="10 8" opacity="0.7"/>` +
      rect(-212, -72, 44, 62, dark, { rx: 8, stroke: INK, sw: 3 }) +
      rect(168, -72, 44, 62, dark, { rx: 8, stroke: INK, sw: 3 }) +
      circ(-190, -16, 18, 'none', { stroke: C.brass, sw: 6 }) +
      circ(190, -16, 18, 'none', { stroke: C.brass, sw: 6 })
    );
  }
  if (kind === 'roll') {
    return (
      `<g transform="rotate(-8 0 -140)">` +
      shape('M-190 -240 L190 -240 L190 -60 L-190 -60 Z', body,
        `<path d="M-172 -224 L172 -224 L172 -76 L-172 -76 Z" fill="none" stroke="${stitch}" stroke-width="3" stroke-dasharray="9 7" opacity="0.7"/>` +
        line(-70, -240, -70, -60, dark, 4, 0.5) +
        line(70, -240, 70, -60, dark, 4, 0.5),
        { sw: 5 }
      ) +
      rect(-28, -246, 56, 192, dark, { rx: 8, stroke: INK, sw: 3 }) +
      circ(0, -150, 12, C.brass, { stroke: INK, sw: 2.5 }) +
      `</g>`
    );
  }
  if (kind === 'organiser') {
    return shape('M-210 -150 L210 -150 L210 -24 L-210 -24 Z', body,
      `<path d="M-194 -136 L194 -136 L194 -38 L-194 -38 Z" fill="none" stroke="${stitch}" stroke-width="3" stroke-dasharray="9 7" opacity="0.7"/>` +
      rect(-208, -150, 30, 30, dark, { rx: 6 }) +
      circ(-188, -130, 7, C.brassLight, { stroke: INK, sw: 2 }) +
      circ(188, -130, 7, C.brassLight, { stroke: INK, sw: 2 }),
      { sw: 5 }
    );
  }
  if (kind === 'glasses') {
    return (
      `<g transform="rotate(-10 0 -170)">` +
      shape('M-165 -260 L165 -260 C210 -260 210 -80 165 -80 L-165 -80 C-210 -80 -210 -260 -165 -260 Z', body,
        `<path d="M-148 -244 L148 -244 C188 -244 188 -96 148 -96 L-148 -96 C-188 -96 -188 -244 -148 -244 Z" fill="none" stroke="${stitch}" stroke-width="3" stroke-dasharray="9 7" opacity="0.7"/>` +
        `<path d="M-160 -210 C-80 -130 80 -130 160 -210" fill="none" stroke="${dark}" stroke-width="4" opacity="0.5"/>`,
        { sw: 5 }
      ) +
      circ(0, -144, 12, C.brass, { stroke: INK, sw: 2.5 }) +
      `</g>`
    );
  }
  if (kind === 'journal' || kind === 'passport') {
    const w = kind === 'passport' ? 115 : 148;
    const h = kind === 'passport' ? 305 : 370;
    return (
      rect(-w + 18, -h - 2, w * 2 - 12, h - 18, '#F2E7D3', { rx: 8, stroke: INK, sw: 3 }) +
      shape(`M-${w} -${h} L${w - 6} -${h} L${w - 6} -16 L-${w} -16 Z`, body,
        `<path d="M-${w - 16} -${h - 18} L${w - 22} -${h - 18} L${w - 22} -34 L-${w - 16} -34 Z" fill="none" stroke="${stitch}" stroke-width="3" stroke-dasharray="9 7" opacity="0.72"/>` +
        `<rect x="-${w}" y="-${h}" width="26" height="${h - 16}" fill="${dark}" opacity="0.35"/>`,
        { sw: 5 }
      ) +
      circ(0, -h * 0.54, kind === 'passport' ? 28 : 22, 'none', { stroke: C.brassLight, sw: 3, opacity: 0.72 }) +
      (kind === 'journal' ? rect(w - 42, -h, 24, h - 16, dark, { rx: 4 }) : '')
    );
  }
  // wallet
  return (
    rect(-185, -245, 370, 210, body, { rx: 22, stroke: INK, sw: 5 }) +
    `<rect x="-165" y="-225" width="330" height="170" rx="16" fill="none" stroke="${stitch}" stroke-width="3" stroke-dasharray="10 8" opacity="0.72"/>` +
    `<path d="M-185 -140 C-70 -115 70 -115 185 -140" fill="none" stroke="${dark}" stroke-width="5" opacity="0.5"/>` +
    `<path d="M-185 -225 L185 -225" stroke="${lighten(body, 0.25)}" stroke-width="8" opacity="0.25"/>` +
    rect(45, -172, 110, 62, dark, { rx: 10, opacity: 0.25 })
  );
}

// ---------------------------------------------------------------------------
// Folk Art & Painting (framed gallery panels)
// ---------------------------------------------------------------------------

export function folkPainting(c: Ctx, tradition: 'gond' | 'madhubani' | 'warli', motif: string): string {
  const bg = tradition === 'warli' ? (c.a === C.charcoal ? '#432B20' : '#7D3E2D') : tradition === 'madhubani' ? '#F6EDD9' : '#EFE5D2';
  const fg = tradition === 'warli' ? '#FAF3E6' : c.a;
  const ac1 = c.b;
  const ac2 = c.c;
  const rng = c.rng;

  let art = '';
  if (tradition === 'warli') {
    // Sun/moon
    art += circ(115, -395, 28, fg, { opacity: 0.92 });
    // Dotted border frame
    for (let x = -170; x <= 170; x += 22) {
      art += circ(x, -455, 4, fg, { opacity: 0.7 });
      art += circ(x, -55, 4, fg, { opacity: 0.7 });
    }
    if (/tree/i.test(motif)) {
      art += line(0, -85, 0, -340, fg, 8);
      for (let i = 0; i < 14; i++) {
        const ang = (i / 14) * Math.PI * 2;
        const r = 80 + (i % 3) * 28;
        const tx = Math.cos(ang) * r;
        const ty = -280 + Math.sin(ang) * r * 0.85;
        art += line(0, -260, tx, ty, fg, 3.5, 0.88);
        art += `<path d="${leafPath(tx, ty, 24, 10, ang)}" fill="${fg}" opacity="0.9"/>`;
      }
    } else if (/dance|harvest|village|evening/i.test(motif)) {
      // Iconic Warli tarpa circle dance
      art += circ(0, -250, 56, 'none', { stroke: fg, sw: 3, opacity: 0.5 });
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const px = Math.cos(a) * 95;
        const py = -250 + Math.sin(a) * 85;
        art += circ(px, py - 24, 9, fg);
        art += `<polygon points="${px},${py - 14} ${px - 12},${py + 4} ${px + 12},${py + 4}" fill="${fg}"/>`;
        art += `<polygon points="${px},${py + 4} ${px - 12},${py + 22} ${px + 12},${py + 22}" fill="${fg}"/>`;
        art += line(px - 12, py - 10, px - 22, py - 2, fg, 2.5);
        art += line(px + 12, py - 10, px + 22, py - 2, fg, 2.5);
      }
      // Hut silhouettes at bottom
      for (const hx of [-115, 115]) {
        art += `<polygon points="${hx - 35},-100 ${hx},-142 ${hx + 35},-100" fill="${fg}" opacity="0.88"/>`;
        art += rect(hx - 24, -100, 48, 32, fg, { opacity: 0.78 });
      }
    } else {
      // Warli figures / fish
      art += line(-150, -140, 150, -140, fg, 3, 0.7);
      for (let i = -2; i <= 2; i++) {
        const fx = i * 58;
        const fy = -240 + (i % 2) * 32;
        art += ell(fx, fy, 20, 11, fg, { opacity: 0.9 });
        art += `<polygon points="${fx + 18},${fy} ${fx + 32},${fy - 10} ${fx + 32},${fy + 10}" fill="${fg}"/>`;
      }
    }
  } else if (tradition === 'madhubani') {
    // Double border
    art += rect(-170, -455, 340, 405, 'none', { stroke: INK, sw: 4 });
    art += rect(-154, -439, 308, 373, 'none', { stroke: ac1, sw: 3 });
    if (/sun|moon/i.test(motif)) {
      art += circ(0, -255, 76, C.ochre, { stroke: INK, sw: 4 });
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        art += `<polygon points="${Math.cos(a) * 82},${-255 + Math.sin(a) * 82} ${Math.cos(a + 0.1) * 116},${-255 + Math.sin(a + 0.1) * 116} ${Math.cos(a - 0.1) * 116},${-255 + Math.sin(a - 0.1) * 116}" fill="${i % 2 ? C.madder : C.ochre}" stroke="${INK}" stroke-width="2"/>`;
      }
      art += circ(-24, -268, 7, INK) + circ(24, -268, 7, INK) + circ(0, -238, 12, C.madder);
    } else if (/fish|lotus/i.test(motif)) {
      art += ell(-40, -270, 82, 40, C.madder, { stroke: INK, sw: 3.5, rotate: -18 });
      art += ell(42, -205, 82, 40, C.indigo, { stroke: INK, sw: 3.5, rotate: 16 });
      art += flower(-80, -140, 32, 8, C.rose, C.ochre, { stroke: INK, sw: 2 });
      art += flower(95, -365, 30, 8, C.rose, C.ochre, { stroke: INK, sw: 2 });
    } else {
      // Peacock / tree / elephant with jewel tones
      art += flower(0, -335, 48, 10, ac1, C.ochre, { stroke: INK, sw: 2.5 });
      art += flower(-82, -230, 36, 8, C.madder, C.ochre, { stroke: INK, sw: 2 });
      art += flower(82, -230, 36, 8, C.forest, C.ochre, { stroke: INK, sw: 2 });
      art += line(0, -90, 0, -285, INK, 6);
      art += `<path d="M-90 -130 Q0 -210 90 -130" fill="none" stroke="${ac2}" stroke-width="5"/>`;
    }
    art += dotsScatter(-145, -425, 290, 350, 28, INK, 2, 4, rng, 0.28);
  } else {
    // Gond art — rhythmic dashed lines & organic silhouettes
    if (/night|sky/i.test(motif)) {
      art += rect(-175, -460, 350, 412, C.indigo, { rx: 4 });
      art += circ(65, -360, 46, '#F4E6C5');
      art += dotsScatter(-160, -445, 320, 380, 45, '#F4E6C5', 2, 5, rng, 0.72);
    }
    const col1 = /night|sky/i.test(motif) ? C.terraLight : fg;
    art += `<path d="M0 -80 C-20 -180 -10 -240 0 -320" stroke="${col1}" stroke-width="18" fill="none" stroke-linecap="round"/>`;
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI + (i / 8) * Math.PI;
      const lx = Math.cos(a) * (105 + rng.range(-18, 22));
      const ly = -280 + Math.sin(a) * (105 + rng.range(-14, 24));
      const col = [col1, ac1, ac2, C.ochre, C.forest][i % 5];
      art += `<path d="M0 -280 Q${lx * 0.5} ${ly - 20} ${lx} ${ly}" fill="none" stroke="${INK}" stroke-width="2.5" opacity="0.5"/>`;
      art += ell(lx, ly, 36, 20, col, { stroke: INK, sw: 2.5, rotate: (a * 180) / Math.PI });
      art += line(lx - 14, ly, lx + 14, ly, '#FAF3E6', 2, 0.6);
    }
    if (/deer|bird|hornbill|fish|procession/i.test(motif)) {
      art += ell(0, -135, 64, 28, ac2, { stroke: INK, sw: 3 });
      art += circ(-52, -155, 16, ac2, { stroke: INK, sw: 3 });
      art += line(-28, -110, -32, -80, INK, 4);
      art += line(28, -110, 32, -80, INK, 4);
    }
    art += dotsScatter(-145, -420, 290, 340, 36, INK, 1.8, 3.4, rng, 0.22);
  }

  return (
    rect(-210, -495, 420, 480, C.woodDark, { rx: 8, stroke: INK, sw: 5 }) +
    rect(-190, -475, 380, 440, '#FAF5EA', { rx: 3 }) +
    rect(-175, -460, 350, 412, bg, { rx: 2, stroke: INK, sw: 2 }) +
    art
  );
}

// ---------------------------------------------------------------------------
// Embroidery & Threadwork
// ---------------------------------------------------------------------------

export function embroideryPiece(c: Ctx, kind: 'cushion' | 'art' | 'bag' | 'clutch' | 'pouch' | 'journal' | 'coasters' = 'cushion'): string {
  const base = c.a;
  const thread1 = base === '#F1E8D8' ? '#D6C8B0' : lighten(c.n, 0.15);
  const thread2 = c.b;
  const thread3 = c.c;

  if (kind === 'art') {
    return (
      rect(-195, -470, 390, 450, C.wood, { rx: 8, stroke: INK, sw: 5 }) +
      rect(-175, -450, 350, 410, base, { rx: 3 }) +
      `<path d="M0 -85 Q-5 -210 0 -365" stroke="${thread2}" stroke-width="6" fill="none" stroke-linecap="round"/>` +
      [-310, -245, -180].map((y, i) =>
        `<path d="${leafPath(-65, y, 72, 26, -32)}" fill="${i % 2 ? thread2 : thread3}" stroke="${INK}" stroke-width="2" opacity="0.9"/>` +
        `<path d="${leafPath(65, y, 72, 26, -148)}" fill="${i % 2 ? thread3 : thread2}" stroke="${INK}" stroke-width="2" opacity="0.9"/>`
      ).join('') +
      flower(0, -372, 34, 8, thread2, C.ochre, { stroke: INK, sw: 2 }) +
      `<path d="M-155 -430 L155 -430 L155 -60 L-155 -60 Z" fill="none" stroke="${thread1}" stroke-width="3" stroke-dasharray="8 8" opacity="0.75"/>`
    );
  }
  if (kind === 'coasters') {
    return [-110, 0, 110].map((x, i) =>
      circ(x, -95 - i * 24, 78, i === 1 ? base : mix(base, thread2, 0.3), { stroke: INK, sw: 4 }) +
      circ(x, -95 - i * 24, 62, 'none', { stroke: thread1, sw: 3 }) +
      flower(x, -95 - i * 24, 34, 8, i === 0 ? thread2 : thread3, C.ochre)
    ).join('');
  }
  if (kind === 'clutch' || kind === 'pouch') {
    return (
      shape('M-190 -240 L190 -240 L175 -50 L-175 -50 Z', base,
        `<path d="M-190 -240 L190 -240 L0 -128 Z" fill="${mix(base, thread2, 0.25)}" stroke="${INK}" stroke-width="3"/>` +
        flower(-90, -108, 28, 8, thread2, C.brassLight) +
        flower(0, -88, 30, 8, thread3, C.brassLight) +
        flower(90, -108, 28, 8, thread2, C.brassLight),
        { sw: 5 }
      ) +
      circ(0, -130, 10, C.brassLight, { stroke: INK, sw: 2 }) +
      [-150, -90, -30, 30, 90, 150].map((x) => line(x, -50, x, -26, thread2, 5, 0.9)).join('')
    );
  }
  // Embroidered cushion / bag / journal cover
  return (
    shape('M-185 -375 Q0 -395 185 -375 Q205 -195 185 -22 Q0 -8 -185 -22 Q-205 -195 -185 -375 Z', base,
      `<path d="M-162 -350 L162 -350 L162 -46 L-162 -46 Z" fill="none" stroke="${thread1}" stroke-width="3" stroke-dasharray="9 7" opacity="0.72"/>` +
      flower(0, -200, 74, 10, thread2, C.ochre, { stroke: INK, sw: 2, opacity: 0.92 }) +
      flower(-90, -120, 34, 6, thread3, C.brassLight, { opacity: 0.88 }) +
      flower(90, -120, 34, 6, thread3, C.brassLight, { opacity: 0.88 }) +
      flower(-90, -280, 34, 6, thread3, C.brassLight, { opacity: 0.88 }) +
      flower(90, -280, 34, 6, thread3, C.brassLight, { opacity: 0.88 }),
      { sw: 5 }
    )
  );
}

// ---------------------------------------------------------------------------
// Crochet, Macramé & Soft Crafts
// ---------------------------------------------------------------------------

export function macramePiece(c: Ctx, kind: 'wall' | 'hanger' | 'elephant' | 'bag' | 'booties' | 'coasters' | 'dreamcatcher' | 'blanket' | 'basket' = 'wall'): string {
  const cord = '#EFE5D1';
  const cordDark = '#CFC0A5';
  const accent = c.a;

  if (kind === 'elephant') {
    return (
      ell(0, -125, 118, 92, accent, { stroke: INK, sw: 5 }) +
      circ(-108, -195, 68, accent, { stroke: INK, sw: 5 }) +
      ell(-62, -200, 48, 62, mix(accent, cord, 0.3), { stroke: INK, sw: 4 }) +
      `<path d="M-162 -175 C-198 -165 -208 -110 -185 -85 C-170 -72 -152 -90 -158 -110" fill="none" stroke="${accent}" stroke-width="34" stroke-linecap="round"/>` +
      `<path d="M-162 -175 C-198 -165 -208 -110 -185 -85 C-170 -72 -152 -90 -158 -110" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>` +
      rect(-78, -68, 42, 56, accent, { rx: 14, stroke: INK, sw: 4 }) +
      rect(34, -68, 42, 56, accent, { rx: 14, stroke: INK, sw: 4 }) +
      circ(-128, -210, 6, INK) +
      dotsScatter(-70, -160, 140, 70, 18, cord, 2, 4, c.rng, 0.4)
    );
  }
  if (kind === 'dreamcatcher') {
    return (
      line(0, -520, 0, -455, cordDark, 4) +
      circ(0, -320, 136, 'none', { stroke: cordDark, sw: 18 }) +
      circ(0, -320, 136, 'none', { stroke: cord, sw: 10 }) +
      [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const a = (i / 8) * Math.PI * 2;
        return line(Math.cos(a) * 124, -320 + Math.sin(a) * 124, Math.cos(a + 2.2) * 124, -320 + Math.sin(a + 2.2) * 124, cord, 3, 0.85);
      }).join('') +
      circ(0, -320, 26, accent, { stroke: INK, sw: 3 }) +
      [-92, -36, 36, 92].map((x, i) =>
        line(x, -195, x, -90 + (i % 2) * 32, cordDark, 4) +
        `<path d="${leafPath(x, -85 + (i % 2) * 32, 48, 22, 90)}" fill="${i % 2 ? accent : cord}" stroke="${INK}" stroke-width="2.5"/>`
      ).join('')
    );
  }
  if (kind === 'hanger') {
    return (
      line(0, -540, 0, -450, cordDark, 7) +
      line(0, -450, -92, -210, cord, 6) +
      line(0, -450, 92, -210, cord, 6) +
      line(0, -450, -36, -210, cordDark, 5) +
      line(0, -450, 36, -210, cordDark, 5) +
      shape('M-94 -210 L94 -210 L68 -78 L-68 -78 Z', C.terra, '', { sw: 5 }) +
      `<path d="${leafPath(-40, -245, 76, 26, -128)}" fill="${C.forest}" stroke="${INK}" stroke-width="2.5"/>` +
      `<path d="${leafPath(38, -260, 82, 28, -56)}" fill="${C.sageDark}" stroke="${INK}" stroke-width="2.5"/>` +
      `<path d="${leafPath(0, -280, 90, 28, -90)}" fill="${C.forestMid}" stroke="${INK}" stroke-width="2.5"/>` +
      line(-68, -78, 0, -14, cord, 6) + line(68, -78, 0, -14, cord, 6)
    );
  }
  if (kind === 'coasters') {
    return [-92, 0, 92].map((x, i) =>
      circ(x, -110 - i * 18, 72, C.mustard, { stroke: INK, sw: 4 }) +
      circ(x, -110 - i * 18, 42, C.woodDark, { stroke: INK, sw: 3 }) +
      flower(x, -110 - i * 18, 56, 12, C.ochre, C.espresso, { stroke: INK, sw: 1.5, opacity: 0.7 })
    ).join('');
  }
  if (kind === 'bag') {
    return (
      `<path d="M-85 -340 C-85 -465 85 -465 85 -340" fill="none" stroke="${cordDark}" stroke-width="18" stroke-linecap="round"/>` +
      `<path d="M-85 -340 C-85 -465 85 -465 85 -340" fill="none" stroke="${cord}" stroke-width="10" stroke-linecap="round"/>` +
      shape('M-155 -330 L155 -330 C185 -140 165 -26 0 -18 C-165 -26 -185 -140 -155 -330 Z', cord,
        [0, 1, 2, 3, 4, 5].map((r) => line(-150, -290 + r * 44, 150, -290 + r * 44, cordDark, 4, 0.75)).join('') +
        [-110, -55, 0, 55, 110].map((x) => line(x, -325, x * 0.8, -32, cordDark, 4, 0.75)).join(''),
        { sw: 5 }
      )
    );
  }
  if (kind === 'basket') {
    return shape('M-148 -240 L148 -240 L124 -22 L-124 -22 Z', accent,
      [0, 1, 2, 3, 4, 5, 6].map((r) => line(-144, -214 + r * 30, 144, -214 + r * 30, darken(accent, 0.18), 5, 0.55)).join(''),
      { sw: 5 }
    ) + ell(0, -240, 148, 28, darken(accent, 0.22), { stroke: INK, sw: 5 });
  }
  // macrame wall hanging
  return (
    line(0, -510, -140, -420, cordDark, 5) +
    line(0, -510, 140, -420, cordDark, 5) +
    rect(-185, -432, 370, 22, C.wood, { rx: 10, stroke: INK, sw: 4 }) +
    `<polygon points="-155,-410 155,-410 0,-195" fill="${cord}" stroke="${INK}" stroke-width="4"/>` +
    `<polygon points="-110,-410 110,-410 0,-255" fill="${cordDark}" opacity="0.45"/>` +
    Array.from({ length: 17 }, (_, i) => {
      const x = -148 + i * 18.5;
      const top = -410 + (1 - Math.abs(x) / 155) * 212;
      const bot = -40 - Math.abs(x) * 0.65;
      return line(x, top, x, bot, i % 2 ? cord : cordDark, 8, 0.95);
    }).join('')
  );
}

// ---------------------------------------------------------------------------
// Maker Illustrated Portrait (4:5 warm editorial studio portrait)
// ---------------------------------------------------------------------------

export function renderMakerPortrait(slug: string, name: string, craftName: string, location: string, accent: string, seed: number): string {
  const rng = makeRng(seed);
  const bg = mix('#F5EDE0', accent, 0.14);
  const arch = mix(accent, '#FAF7F0', 0.55);
  const skinTones = ['#C9916B', '#B87E58', '#A96F4B', '#D39F7B', '#9D6442'];
  const skin = skinTones[seed % skinTones.length];
  const clothing = mix(accent, C.forest, rng.range(0.1, 0.45));
  const isFemale = /ananya|lakshmi|kavita|savitri|zubeida|nandini|sunita|shalini|tara|ritu/i.test(slug);
  const initials = name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

  const inner =
    rect(0, 0, 896, 1120, bg) +
    // Arch frame
    `<path d="M128 1120 L128 430 A320 320 0 0 1 768 430 L768 1120 Z" fill="${arch}"/>` +
    // Subtle sun disc
    circ(448, 410, 210, '#FAF7F0', { opacity: 0.45 }) +
    // Decorative studio pottery/branch silhouettes
    `<path d="${leafPath(170, 560, 120, 32, -62)}" fill="${mix(C.forest, bg, 0.4)}" opacity="0.55"/>` +
    `<path d="${leafPath(720, 540, 120, 32, -120)}" fill="${mix(C.terra, bg, 0.45)}" opacity="0.5"/>` +
    // Shoulders / kurta silhouette
    `<path d="M210 1120 C215 860 300 740 448 730 C596 740 681 860 686 1120 Z" fill="${clothing}" stroke="${INK}" stroke-width="5"/>` +
    // Sari/dupatta drape for women or collar for men
    (isFemale
      ? `<path d="M280 1120 L550 752 L600 772 L380 1120 Z" fill="${mix(C.terraLight, C.ivory, 0.3)}" opacity="0.72"/>`
      : `<path d="M405 732 L448 825 L491 732" fill="none" stroke="${C.ivory}" stroke-width="6" opacity="0.75"/>`) +
    // Neck
    rect(406, 615, 84, 130, darken(skin, 0.12), { rx: 32 }) +
    // Hair back
    (isFemale
      ? `<ellipse cx="448" cy="488" rx="134" ry="152" fill="#2A1D17"/>`
      : `<ellipse cx="448" cy="450" rx="118" ry="104" fill="#2A1D17"/>`) +
    // Head
    ell(448, 495, 108, 132, skin, { stroke: INK, sw: 4 }) +
    // Hair top / parting
    (isFemale
      ? `<path d="M336 485 C332 372 390 348 448 348 C506 348 564 372 560 485 C536 420 492 398 448 398 C404 398 360 420 336 485 Z" fill="#2A1D17"/>` +
        circ(448, 466, 7, C.terraDark)
      : `<path d="M338 468 C338 370 392 346 448 346 C504 346 558 370 558 468 C535 426 492 408 448 408 C404 408 361 426 338 468 Z" fill="#2A1D17"/>`) +
    // Gentle eyes & smile
    `<path d="M398 492 Q414 484 430 492" fill="none" stroke="#2A1D17" stroke-width="5" stroke-linecap="round"/>` +
    `<path d="M466 492 Q482 484 498 492" fill="none" stroke="#2A1D17" stroke-width="5" stroke-linecap="round"/>` +
    `<path d="M416 556 Q448 578 480 556" fill="none" stroke="#5A3323" stroke-width="4.5" stroke-linecap="round"/>` +
    // Editorial stamp
    `<rect x="64" y="64" width="768" height="992" fill="none" stroke="${INK}" stroke-width="2" opacity="0.16"/>` +
    `<text x="448" y="1028" text-anchor="middle" font-family="Georgia, serif" font-size="24" fill="${C.ivory}" opacity="0.94" letter-spacing="1.5">${initials} · ${craftName.toUpperCase().replace(/&/g, '&amp;')}</text>` +
    `<text x="448" y="1064" text-anchor="middle" font-family="sans-serif" font-size="18" fill="${C.ivory}" opacity="0.78" letter-spacing="2.5">${location.toUpperCase().replace(/&/g, '&amp;')}</text>`;

  return svgDoc(inner);
}

// ---------------------------------------------------------------------------
// Story Cover (1200x800 editorial graphic illustration)
// ---------------------------------------------------------------------------

export function renderStoryCover(slug: string, title: string, categorySlug: string | null, accent: string, seed: number): string {
  const rng = makeRng(seed);
  const bg = mix('#F5EEE1', accent, 0.16);
  const mid = mix(accent, '#241811', 0.18);
  const soft = mix(accent, '#FAF7F0', 0.52);

  let motif = '';
  for (let i = 0; i < 6; i++) {
    motif += circ(180 + i * 165, 420 + Math.sin(i * 1.4) * 90, 95 + rng.range(-18, 26), i % 2 ? soft : mid, { opacity: i % 2 ? 0.42 : 0.18 });
  }
  if (/ajrakh/i.test(slug)) {
    for (let x = 80; x < 1120; x += 140) {
      for (let y = 110; y < 690; y += 140) {
        motif += flower(x, y, 42, 8, '#FAF7F0', C.terra, { opacity: 0.35 });
      }
    }
  } else if (/moon-jar/i.test(slug)) {
    motif += ell(600, 440, 210, 196, '#EDE3D2', { stroke: INK, sw: 5 });
    motif += ell(600, 250, 74, 20, '#DCD0B8', { stroke: INK, sw: 4 });
  } else if (/gond/i.test(slug)) {
    motif += `<path d="M600 690 L600 220" stroke="${C.forest}" stroke-width="18" stroke-linecap="round"/>`;
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI + (i / 9) * Math.PI;
      motif += `<path d="${leafPath(600 + Math.cos(a) * 180, 360 + Math.sin(a) * 150, 120, 44, (a * 180) / Math.PI)}" fill="${i % 2 ? C.terra : C.ochre}" opacity="0.65"/>`;
    }
  } else {
    motif += `<path d="M360 660 A240 240 0 0 1 840 660 Z" fill="${mid}" opacity="0.22"/>`;
    motif += `<path d="M440 660 A160 160 0 0 1 760 660 Z" fill="${accent}" opacity="0.45"/>`;
  }

  return (
    `<?xml version="1.0" encoding="UTF-8"?>` +
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" width="1200" height="800">` +
    defs() +
    rect(0, 0, 1200, 800, bg) +
    motif +
    rect(46, 46, 1108, 708, 'none', { stroke: INK, sw: 2, opacity: 0.22 }) +
    `<text x="600" y="712" text-anchor="middle" font-family="Georgia, serif" font-size="22" fill="${INK}" opacity="0.58" letter-spacing="4">THE MADEROOT JOURNAL${categorySlug ? ' · ' + categorySlug.replace(/-/g, ' ').toUpperCase() : ''}</text>` +
    `</svg>`
  );
}

// ---------------------------------------------------------------------------
// Editorial Workshop Scenes (1200x800)
// ---------------------------------------------------------------------------

export function renderWorkshopScene(kind: 'pottery' | 'loom' | 'blockprint' | 'paper' | 'botanicals'): string {
  const palette: Record<typeof kind, { bg: string; wall: string; accent: string; label: string }> = {
    pottery: { bg: '#EFE6D7', wall: '#E5D5BE', accent: C.terra, label: 'PUNE · CERAMICS STUDIO' },
    loom: { bg: '#EAE3D6', wall: '#DCE1D8', accent: C.forest, label: 'MADURAI · HANDLOOM COURTYARD' },
    blockprint: { bg: '#EDE4D7', wall: '#DFD9CE', accent: C.indigo, label: 'AJRAKHPUR · DYE WORKSHOP' },
    paper: { bg: '#F2EBE0', wall: '#E6DEC9', accent: C.sandDark, label: 'JAIPUR · PAPER STUDIO' },
    botanicals: { bg: '#F0EAE0', wall: '#E1E4D9', accent: C.sageDark, label: 'COONOOR · BOTANICAL APOTHECARY' },
  };
  const p = palette[kind];
  let sceneSvg = '';

  // Window with warm morning light shaft
  sceneSvg += `<polygon points="780,90 1090,90 1090,460 780,460" fill="#FAF6EC" stroke="${C.woodDark}" stroke-width="10"/>`;
  sceneSvg += line(935, 90, 935, 460, C.woodDark, 8);
  sceneSvg += line(780, 275, 1090, 275, C.woodDark, 8);
  sceneSvg += `<polygon points="780,90 1090,90 620,660 220,660" fill="#FFF9EE" opacity="0.28"/>`;

  // Table / workbench
  sceneSvg += rect(0, 560, 1200, 240, '#D4BFA3');
  sceneSvg += line(0, 560, 1200, 560, C.woodDark, 5);

  if (kind === 'pottery') {
    // Wall shelves with vessels
    sceneSvg += rect(110, 210, 560, 18, C.woodDark, { rx: 4 });
    sceneSvg += rect(110, 390, 560, 18, C.woodDark, { rx: 4 });
    sceneSvg += ell(200, 175, 36, 48, C.terra, { stroke: INK, sw: 3.5 });
    sceneSvg += ell(305, 165, 28, 56, '#EDE3D2', { stroke: INK, sw: 3.5 });
    sceneSvg += ell(420, 178, 44, 42, C.terraDark, { stroke: INK, sw: 3.5 });
    sceneSvg += ell(550, 168, 34, 52, C.sage, { stroke: INK, sw: 3.5 });
    sceneSvg += ell(240, 355, 46, 44, '#E8DAC2', { stroke: INK, sw: 3.5 });
    sceneSvg += ell(390, 346, 38, 54, C.terra, { stroke: INK, sw: 3.5 });
    sceneSvg += ell(535, 358, 48, 38, C.indigo, { stroke: INK, sw: 3.5 });
    // Centerpiece moon jar & bottle on table
    sceneSvg += ell(460, 520, 118, 108, '#EFE6D6', { stroke: INK, sw: 4.5 });
    sceneSvg += ell(460, 420, 44, 14, '#DCD0BA', { stroke: INK, sw: 4 });
    sceneSvg += ell(710, 505, 68, 120, C.terra, { stroke: INK, sw: 4.5 });
    sceneSvg += rect(690, 362, 40, 42, C.terra, { rx: 6, stroke: INK, sw: 4 });
  } else if (kind === 'loom') {
    // Wooden handloom frame & stretched warp threads
    sceneSvg += rect(150, 120, 26, 460, C.woodDark, { rx: 4 });
    sceneSvg += rect(650, 120, 26, 460, C.woodDark, { rx: 4 });
    sceneSvg += rect(130, 120, 570, 28, C.wood, { rx: 4, stroke: INK, sw: 3 });
    for (let x = 195; x <= 635; x += 18) {
      sceneSvg += line(x, 148, x, 560, x % 36 === 0 ? C.indigo : C.terra, 3, 0.72);
    }
    sceneSvg += rect(176, 400, 474, 160, C.forest, { opacity: 0.85, stroke: INK, sw: 3 });
    sceneSvg += rect(176, 430, 474, 24, C.terraLight, { opacity: 0.9 });
    sceneSvg += rect(176, 488, 474, 24, C.ivory, { opacity: 0.75 });
  } else if (kind === 'blockprint') {
    // Draped Ajrakh cloth + carved wooden stamps + dye bowls
    sceneSvg += rect(140, 140, 260, 420, C.indigo, { rx: 8, stroke: INK, sw: 4 });
    for (let x = 185; x < 380; x += 70) {
      for (let y = 190; y < 530; y += 70) {
        sceneSvg += flower(x, y, 22, 8, '#FAF3E6', C.madder, { opacity: 0.75 });
      }
    }
    sceneSvg += rect(450, 180, 220, 380, C.madder, { rx: 8, stroke: INK, sw: 4 });
    for (let x = 495; x < 650; x += 65) {
      for (let y = 225; y < 530; y += 65) {
        sceneSvg += flower(x, y, 18, 6, '#FAF3E6', C.indigo, { opacity: 0.7 });
      }
    }
    // Carved wood blocks on table
    sceneSvg += rect(210, 585, 130, 58, C.woodDark, { rx: 8, stroke: INK, sw: 3.5 });
    sceneSvg += rect(380, 600, 110, 52, C.wood, { rx: 8, stroke: INK, sw: 3.5 });
    sceneSvg += ell(660, 610, 74, 28, C.indigo, { stroke: INK, sw: 4 });
    sceneSvg += ell(840, 616, 68, 26, C.madder, { stroke: INK, sw: 4 });
  } else if (kind === 'paper') {
    // Stacked cotton rag sheets + coptic journal + botanicals
    sceneSvg += rect(150, 220, 240, 340, '#FAF5EA', { rx: 6, stroke: INK, sw: 3 });
    sceneSvg += rect(170, 240, 240, 340, '#F0E5D1', { rx: 6, stroke: INK, sw: 3 });
    sceneSvg += rect(490, 410, 195, 220, C.forest, { rx: 10, stroke: INK, sw: 4 });
    sceneSvg += rect(520, 410, 155, 220, '#F6EFE0', { rx: 4, stroke: INK, sw: 2 });
    [450, 495, 540, 585].forEach((y) => { sceneSvg += line(485, y, 525, y, C.terraLight, 4); });
    sceneSvg += `<path d="${leafPath(780, 520, 110, 32, -55)}" fill="${C.sageDark}" opacity="0.78"/>`;
  } else {
    // Botanical apothecary table
    sceneSvg += rect(190, 380, 86, 180, C.amber, { rx: 16, stroke: INK, sw: 4 });
    sceneSvg += rect(212, 345, 42, 38, C.espresso, { rx: 6, stroke: INK, sw: 3 });
    sceneSvg += rect(320, 425, 110, 135, '#EDE3D2', { rx: 14, stroke: INK, sw: 4 });
    sceneSvg += rect(480, 440, 96, 120, C.terra, { rx: 14, stroke: INK, sw: 4 });
    sceneSvg += ell(680, 545, 76, 30, C.brass, { stroke: INK, sw: 4 });
    sceneSvg += `<path d="${leafPath(820, 490, 130, 36, -110)}" fill="${C.forest}" opacity="0.72"/>`;
    sceneSvg += `<path d="${leafPath(855, 500, 115, 32, -68)}" fill="${C.sageDark}" opacity="0.72"/>`;
  }

  return (
    `<?xml version="1.0" encoding="UTF-8"?>` +
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" width="1200" height="800">` +
    defs() +
    rect(0, 0, 1200, 800, p.wall) +
    sceneSvg +
    rect(42, 42, 1116, 716, 'none', { stroke: INK, sw: 2, opacity: 0.16 }) +
    `<text x="600" y="742" text-anchor="middle" font-family="Georgia, serif" font-size="22" fill="${INK}" opacity="0.58" letter-spacing="4">${p.label}</text>` +
    `</svg>`
  );
}

