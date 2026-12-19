import { C } from './lib/art/core';
import { renderSheet, type SheetItem } from './_sheet';
import * as T from './lib/art/textiles';

const weave = 'handloom-weaves';
const wa = C.forest;
const items: SheetItem[] = [
  { title: 'Kanchi Cotton Sari in Forest', cat: weave, accent: wa, draw: (c) => T.sareeHang({ ...c, a: C.forest, b: C.terra, c: C.ochre }, { pattern: 'buti', bodyPat: 'plain' }), scale: 0.98 },
  { title: 'Temple Border Sari in Sand', cat: weave, accent: wa, draw: (c) => T.sareeHang({ ...c, a: '#E2CFAF', b: C.forest, c: C.madder }, { pattern: 'temple', bodyPat: 'stripes' }), scale: 0.98 },
  { title: 'Madurai Table Runner', cat: weave, accent: wa, draw: (c) => T.tableCloth({ ...c, a: '#EADFCB', b: C.terra, c: C.forest }, { pattern: 'stripes', border: C.terra, endColor: C.terra, width: 520, depth: 120 }), scale: 1.1 },
  { title: 'Odisha Ikat Runner', cat: weave, accent: wa, draw: (c) => T.tableCloth({ ...c, a: '#E8D9BE', b: C.terra, c: C.charcoal }, { pattern: 'ikat', border: C.madder, endColor: C.madder, width: 520, depth: 118 }), scale: 1.1 },
  { title: 'Sand & Sage Throw', cat: weave, accent: wa, draw: (c) => T.fabricStack({ ...c, a: '#DCC9A8', b: C.sage }, { pattern: 'stripes', layers: 3, fringeSide: 'right', motifCol: C.sageDark, colors: ['#CDB896', '#E3D3B6', '#D8C4A2', C.sage] }), scale: 1.12 },
  { title: 'Rust Ikat Bedcover', cat: weave, accent: wa, draw: (c) => T.fabricStack({ ...c, a: C.terra, b: '#EADCC3' }, { pattern: 'ikat', layers: 3, fringeSide: 'left', quilt: true, motifCol: '#F3E6CF', colors: [C.terraDark, C.terra, '#D08063', '#EADCC3'] }), scale: 1.1 },
  { title: 'Indigo Dusk Dupatta', cat: weave, accent: wa, draw: (c) => T.drapeHang({ ...c, a: C.indigo, b: C.indigoLight, c: C.silver }, { pattern: 'stars', border: C.indigoDark, motifCol: '#C9D2E0' }), scale: 1.0 },
  { title: 'Lucknowi Chikankari Stole', cat: weave, accent: wa, draw: (c) => T.drapeHang({ ...c, a: '#F3EBDD', b: C.sage, c: C.sageDark }, { pattern: 'chikan', border: '#D9CDB8', motifCol: '#CFC2AD' }), scale: 1.0 },
  { title: 'Chettinad Cushion Cover', cat: weave, accent: wa, draw: (c) => T.cushion({ ...c, a: '#E9DCC6', b: C.madder, c: C.forest }, { pattern: 'buti', frame: 'temple', border: C.madder, motifCol: C.forest }), scale: 1.15 },
  { title: 'Madder Bloom Cushion Cover', cat: 'block-print-natural-dye', accent: C.indigo, draw: (c) => T.cushion({ ...c, a: '#F1E7D6', b: C.madder, c: C.madderDark }, { pattern: 'vine', frame: 'double', border: C.madder, motifCol: C.madder }), scale: 1.15 },
  { title: 'Indigo Square Cushion Cover', cat: 'block-print-natural-dye', accent: C.indigo, draw: (c) => T.cushion({ ...c, a: C.indigo, b: '#E9DCC4', c: C.indigoLight }, { pattern: 'lattice', frame: 'piping', border: '#E9DCC4', motifCol: '#D9C9AC', tassels: true }), scale: 1.15 },
  { title: 'Chikankari Ivory Cushion Cover', cat: 'embroidery-threadwork', accent: C.terra, draw: (c) => T.cushion({ ...c, a: '#F2E9DA', b: C.sageDark, c: C.sageDark, n: '#FAF4E8' }, { pattern: 'chikan', frame: 'scallop', border: '#E3D6C0', motifCol: '#D8CBB4', tassels: true }), scale: 1.15 },
  { title: 'Phulkari Cushion Cover', cat: 'embroidery-threadwork', accent: C.terra, draw: (c) => T.cushion({ ...c, a: '#7E3B34', b: C.mustard, c: '#2F5745' }, { pattern: 'phulkari', frame: 'piping', border: C.mustard, motifCol: C.mustard, tassels: false }), scale: 1.15 },
  { title: 'Kitchen Towels', cat: weave, accent: wa, draw: (c) => T.towelRail({ ...c, a: '#EFE5D2', b: C.terra }, { towels: 2, pattern: 'stripes', stripe: C.terra, motifCol: C.sage }), scale: 1.02 },
  { title: 'Handwoven Bath Towel', cat: weave, accent: wa, draw: (c) => T.towelRail({ ...c, a: '#EADFC9', b: C.terra }, { towels: 1, stripe: C.terra }), scale: 1.0 },
  { title: 'Harvest Placemats', cat: weave, accent: wa, draw: (c) => T.flatStack({ ...c, a: '#D9C3A0', b: C.olive, c: C.terra }, { pattern: 'stripes', count: 4 }), scale: 1.1 },
  { title: 'Bandhani Dot Napkins', cat: 'block-print-natural-dye', accent: C.indigo, draw: (c) => T.flatStack({ ...c, a: C.terra, b: '#F1E4CE', c: '#F1E4CE' }, { pattern: 'dots', count: 3, w: 280, d: 190, motifCol: '#F5E8D2', border: '#F5E8D2' }), scale: 1.1 },
  { title: 'Kantha Table Mats', cat: 'embroidery-threadwork', accent: C.terra, draw: (c) => T.flatStack({ ...c, a: C.madder, b: '#F0E2CC', c: C.ochre }, { pattern: 'buti', count: 2, w: 330, d: 210, motifCol: '#F3E5CC', border: '#E8C98A' }), scale: 1.1 },
  { title: 'Hand Block Kitchen Apron', cat: 'block-print-natural-dye', accent: C.indigo, draw: (c) => T.apron({ ...c, a: C.indigo, b: '#EFE2CC', c: '#EFE2CC' }, { pattern: 'buti', border: '#E9DAC0', motifCol: '#E4D4B8' }), scale: 1.0 },
  { title: 'Block Print Curtain Panel', cat: 'block-print-natural-dye', accent: C.indigo, draw: (c) => T.curtain({ ...c, a: '#F0E5D2', b: C.indigo, c: C.indigo }, { pattern: 'buti', border: C.indigo, motifCol: C.indigo }), scale: 0.98 },
  { title: 'Kutch Ajrakh Yardage', cat: 'block-print-natural-dye', accent: C.indigo, draw: (c) => T.fabricBolt({ ...c, a: C.indigo, b: C.madder, c: C.madderDark }, { pattern: 'lattice', border: C.madder, motifCol: '#E9D7BC' }), scale: 1.05 },
  { title: 'Ikat Fabric Yardage', cat: weave, accent: wa, draw: (c) => T.fabricBolt({ ...c, a: '#EDE1CC', b: C.charcoal, c: C.charcoal }, { pattern: 'ikat', border: C.charcoal, motifCol: C.charcoal }), scale: 1.05 },
  { title: 'Natural Dye Bandana', cat: 'block-print-natural-dye', accent: C.indigo, draw: (c) => T.bandana({ ...c, a: C.madder, b: C.charcoal, c: C.charcoal }, { pattern: 'stars', border: C.charcoal, motifCol: '#F3E6CF' }), scale: 1.1 },
  { title: 'Hand Block Gift Wrap Set', cat: 'block-print-natural-dye', accent: C.indigo, draw: (c) => T.giftWrapSet({ ...c, a: C.indigo, b: C.madder, c: C.sage, n: '#F3E9D8' }), scale: 1.0 },
];

const which = process.argv[2];
renderSheet(which ?? 'textiles', which ? items.filter((_, i) => String(i) === which) : items, { cols: 4, full: Boolean(which) }).catch((e) => {
  console.error(e);
  process.exit(1);
});
