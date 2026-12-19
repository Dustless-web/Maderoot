import type { Rng } from './core';

/** Colour + randomness context handed to every illustration drawer. */
export interface Ctx {
  rng: Rng;
  /** primary */
  a: string;
  /** secondary */
  b: string;
  /** tertiary */
  c: string;
  /** neutral: ivory / cream / white */
  n: string;
  /** deep tone of the material */
  d: string;
  /** optional metal tone (brass / silver / copper) */
  metal?: string;
  /** detail-shot variant */
  detail?: boolean;
}

export type Drawer = (c: Ctx) => string;
