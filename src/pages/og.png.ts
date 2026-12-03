// Share card with the day count, built with each daily deploy. Social networks cache cards by URL,
// so the page links it with the day in the query string.

import type { APIRoute } from 'astro';

import { ELECTION_DATE, daysBetween, madridToday } from '../lib/days.ts';
import { CARD_HEIGHT, CARD_WIDTH, INK, MUTED, PAPER, STATUS_COLOR, box, pngResponse } from '../lib/share-card.ts';
import { STATUS_ORDER, countByStatus, latestLoss, timeline, trackedRights } from '../lib/status.ts';

export const GET: APIRoute = async () => {
  const changes = timeline(trackedRights);
  const counts = countByStatus(trackedRights);
  const lost = counts.perdido;
  const streak = daysBetween(latestLoss(changes)?.date ?? ELECTION_DATE, madridToday());
  const answer = lost > 0 ? 'Sí.' : counts.pendiente > 0 ? 'Por confirmar.' : 'Todavía no.';
  const worstFirst = [...STATUS_ORDER].reverse();
  const barRights = [...trackedRights].sort((a, b) => worstFirst.indexOf(a.status) - worstFirst.indexOf(b.status));

  // Satori adds padding to the width, so the frame is a fixed box with an inset column inside.
  return pngResponse(
    box(
      { width: CARD_WIDTH, height: CARD_HEIGHT, background: PAPER, color: INK, fontFamily: 'Archivo' },
      box(
        { position: 'absolute', top: 60, right: 72, bottom: 60, left: 72, flexDirection: 'column' },
        box({ fontSize: 40, fontWeight: 600 }, '¿Han quitado PP y Vox algún derecho?'),
        box(
          { fontSize: 148, fontWeight: 800, letterSpacing: -4, lineHeight: 1, color: lost > 0 ? STATUS_COLOR.perdido : INK, marginTop: 18 },
          answer,
        ),
        box(
          { marginTop: 'auto', alignSelf: 'flex-start', alignItems: 'stretch', border: `4px solid ${INK}` },
          box({ background: INK, color: PAPER, fontSize: 96, fontWeight: 800, padding: '4px 36px', alignItems: 'center' }, String(streak)),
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
    ),
  );
};
