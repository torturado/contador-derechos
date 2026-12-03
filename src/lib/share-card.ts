// Shared pieces of the PNG cards (the home page card and each right's certificate), drawn with
// satori and rasterised with resvg at build time.

import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { Resvg } from '@resvg/resvg-js';
import satori from 'satori';

import type { Status } from './status.ts';

export const CARD_WIDTH = 1200;
export const CARD_HEIGHT = 630;

// Light-mode values of the tokens in src/styles/global.css; keep both in step.
export const INK = '#1a1e3a';
export const PAPER = '#ffffff';
export const MUTED = '#565b72';
export const LINE = '#dcdee6';
export const STATUS_COLOR: Record<Status, string> = {
  advertido: '#cfc8ea',
  prometido: '#7c66c4',
  en_tramite: '#3f2a85',
  pendiente: '#d48a00',
  perdido: '#c62828',
};
/** Amber dark enough for text on white, the --pendiente-text token. */
export const PENDING_TEXT = '#8a5300';
/** Registry stamp ink, the --en-tramite violet: the darkest of the ladder. */
export const STAMP_INK = '#3f2a85';
/** Small print on an ink plate, the --on-ink-muted token. */
export const ON_INK_MUTED = '#c3c6d8';

export type Style = Record<string, string | number>;

export interface Node {
  type: string;
  props: { style?: Style; children?: Array<Node | string> | Node | string };
}

/** A flex box: satori lays out every element with flexbox. */
export function box(style: Style, ...children: Array<Node | string>): Node {
  return { type: 'div', props: { style: { display: 'flex', ...style }, children } };
}

// The fontsource package exports only its CSS, so the font files are read from node_modules.
// Builds run from the project root.
async function font(weight: 600 | 800): Promise<Buffer> {
  return readFile(join(process.cwd(), `node_modules/@fontsource/archivo/files/archivo-latin-${weight}-normal.woff`));
}

/** Renders a card of CARD_WIDTH by CARD_HEIGHT as a PNG response. */
export async function pngResponse(card: Node): Promise<Response> {
  const svg = await satori(card, {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    fonts: [
      { name: 'Archivo', data: await font(600), weight: 600, style: 'normal' },
      { name: 'Archivo', data: await font(800), weight: 800, style: 'normal' },
    ],
  });
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: CARD_WIDTH } }).render().asPng();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
}
