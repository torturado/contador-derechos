// Share card with the day count, built with each daily deploy. Social networks cache cards by URL,
// so the page links it with the day in the query string.

import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { Resvg } from '@resvg/resvg-js';
import type { APIRoute } from 'astro';
import satori from 'satori';

import { ELECTION_DATE, daysBetween, madridToday } from '../lib/days.ts';
import { STATUS_ORDER, countByStatus, latestLoss, timeline, trackedRights } from '../lib/status.ts';
import type { Status } from '../lib/status.ts';

const WIDTH = 1200;
const HEIGHT = 630;

// Light-mode values of the tokens in src/styles/global.css; keep both in step.
const INK = '#1a1e3a';
const PAPER = '#ffffff';
const MUTED = '#565b72';
const STATUS_COLOR: Record<Status, string> = {
  advertido: '#cfc8ea',
  prometido: '#7c66c4',
  en_tramite: '#3f2a85',
  pendiente: '#d48a00',
  perdido: '#c62828',
};

// The fontsource package exports only its CSS, so the font files are read from node_modules.
// Builds run from the project root.
async function font(weight: 600 | 800): Promise<Buffer> {
  return readFile(join(process.cwd(), `node_modules/@fontsource/archivo/files/archivo-latin-${weight}-normal.woff`));
}

interface Node {
  type: string;
  props: { style?: Record<string, string | number>; children?: Array<Node | string> | Node | string };
}

function box(style: Record<string, string | number>, ...children: Array<Node | string>): Node {
  return { type: 'div', props: { style: { display: 'flex', ...style }, children } };
}

export const GET: APIRoute = async () => {
  const changes = timeline(trackedRights);
  const counts = countByStatus(trackedRights);
  const lost = counts.perdido;
  const streak = daysBetween(latestLoss(changes)?.date ?? ELECTION_DATE, madridToday());
  const answer = lost > 0 ? 'Sí.' : counts.pendiente > 0 ? 'Por confirmar.' : 'Todavía no.';
  const worstFirst = [...STATUS_ORDER].reverse();
  const barRights = [...trackedRights].sort((a, b) => worstFirst.indexOf(a.status) - worstFirst.indexOf(b.status));

  // Satori adds padding to the width, so the frame is a fixed box with an inset column inside.
  const card = box(
    { width: WIDTH, height: HEIGHT, background: PAPER, color: INK, fontFamily: 'Archivo' },
    box(
    { position: 'absolute', top: 60, right: 72, bottom: 60, left: 72, flexDirection: 'column' },
    box({ fontSize: 40, fontWeight: 600 }, '¿Han quitado PP y Vox algún derecho?'),
    box({ fontSize: 148, fontWeight: 800, letterSpacing: -4, lineHeight: 1, color: lost > 0 ? STATUS_COLOR.perdido : INK, marginTop: 18 }, answer),
    box(
      { marginTop: 'auto', alignSelf: 'flex-start', alignItems: 'stretch', border: `4px solid ${INK}` },
      box(
        { background: INK, color: PAPER, fontSize: 96, fontWeight: 800, padding: '4px 36px', alignItems: 'center' },
        String(streak),
      ),
      box(
        { flexDirection: 'column', justifyContent: 'center', padding: '0 32px', fontSize: 40, fontWeight: 600 },
        `${streak === 1 ? 'día' : 'días'} sin perder ningún derecho`,
        box({ fontSize: 26, color: MUTED, marginTop: 6 }, `${lost} de ${trackedRights.length} perdidos · comprobado en el BOE`),
      ),
    ),
    box(
      { marginTop: 36, height: 18, gap: 6 },
      ...barRights.map((right) => box({ flex: 1, background: STATUS_COLOR[right.status], borderRadius: 3 })),
    ),
    ),
  );

  const svg = await satori(card, {
    width: WIDTH,
    height: HEIGHT,
    fonts: [
      { name: 'Archivo', data: await font(600), weight: 600, style: 'normal' },
      { name: 'Archivo', data: await font(800), weight: 800, style: 'normal' },
    ],
  });
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: WIDTH } }).render().asPng();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
