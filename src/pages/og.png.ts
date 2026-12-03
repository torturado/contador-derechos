// Share card with the day count, built with each daily deploy. Social networks cache cards by URL,
// so the page links it with the day in the query string. It repeats the home page's hero: the answer,
// the registry stamp, the streak board and the bar of rights.

import type { APIRoute } from 'astro';

import { ELECTION_DATE, daysBetween, madridToday } from '../lib/days.ts';
import { formatDay } from '../lib/format.ts';
import { CARD_HEIGHT, CARD_WIDTH, INK, ON_INK_MUTED, PAPER, STAMP_INK, STATUS_COLOR, box, pngResponse } from '../lib/share-card.ts';
import { STATUS_ORDER, checkedDay, countByStatus, latestLoss, timeline, trackedRights } from '../lib/status.ts';

// Font size at which each answer fills the card's width in Archivo 800.
const ANSWER_SIZE = { 'Sí.': 250, 'Por confirmar.': 146, 'Todavía no.': 186 } as const;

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
        { position: 'absolute', top: 54, right: 64, bottom: 54, left: 64, flexDirection: 'column' },
        box({ fontSize: 38, fontWeight: 600 }, '¿Han quitado PP y Vox algún derecho?'),
        box(
          { fontSize: ANSWER_SIZE[answer], fontWeight: 800, letterSpacing: -5, lineHeight: 1, color: lost > 0 ? STATUS_COLOR.perdido : INK, marginTop: 10 },
          answer,
        ),
        box(
          { marginTop: 'auto', alignSelf: 'flex-start', alignItems: 'center', background: INK, color: PAPER, borderRadius: 10, padding: '18px 34px 18px 18px' },
          box(
            { gap: 6 },
            ...String(streak)
              .split('')
              .map((digit) =>
                box({ background: PAPER, color: INK, borderRadius: 6, fontSize: 92, fontWeight: 800, lineHeight: 1, padding: '14px 18px 6px' }, digit),
              ),
          ),
          box(
            { flexDirection: 'column', justifyContent: 'center', marginLeft: 28, fontSize: 40, fontWeight: 600 },
            `${streak === 1 ? 'día' : 'días'} sin perder ningún derecho`,
            box({ fontSize: 26, color: ON_INK_MUTED, marginTop: 6 }, `${lost} de ${trackedRights.length} derechos perdidos`),
          ),
        ),
        box(
          { marginTop: 30, height: 30, gap: 5 },
          ...barRights.map((right) => box({ flex: 1, background: STATUS_COLOR[right.status], borderRadius: 3 })),
        ),
      ),
      box(
        {
          position: 'absolute',
          top: 272,
          right: 58,
          flexDirection: 'column',
          alignItems: 'center',
          padding: '10px 20px 10px',
          border: `5px solid ${STAMP_INK}`,
          borderRadius: 10,
          color: STAMP_INK,
          transform: 'rotate(-7deg)',
          opacity: 0.9,
        },
        box({ fontSize: 24, fontWeight: 800, letterSpacing: 2, lineHeight: 1.1 }, 'COMPROBADO EN EL BOE'),
        box(
          { marginTop: 6, paddingTop: 5, borderTop: `3px solid ${STAMP_INK}`, fontSize: 19, fontWeight: 800, letterSpacing: 2 },
          formatDay(checkedDay).toUpperCase(),
        ),
      ),
    ),
  );
};
