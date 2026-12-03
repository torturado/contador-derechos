// «Certificado de vigencia» of one right: the share card of its page and a download. It is rebuilt with
// each daily deploy and carries its issue date, because an old copy can circulate after a change.

import type { APIRoute, GetStaticPaths } from 'astro';

import { madridToday } from '../../../lib/days.ts';
import { formatDay } from '../../../lib/format.ts';
import { CARD_HEIGHT, CARD_WIDTH, INK, LINE, MUTED, PAPER, PENDING_TEXT, STATUS_COLOR, box, pngResponse } from '../../../lib/share-card.ts';
import type { Node } from '../../../lib/share-card.ts';
import { latestRightLoss, scannedThrough, trackedRights, watch } from '../../../lib/status.ts';
import type { TrackedRight } from '../../../lib/status.ts';

// The registry stamp pad: the --en-tramite violet, the darkest of the ladder.
const STAMP_INK = '#3f2a85';

export const getStaticPaths = (() => trackedRights.map((right) => ({ params: { id: right.id }, props: { right } }))) satisfies GetStaticPaths;

interface Stamp {
  text: string;
  color: string;
}

function stampFor(right: TrackedRight): Stamp {
  if (right.status === 'perdido') {
    return { text: latestRightLoss(right)?.review?.verdict === 'suprime' ? 'SUPRIMIDO' : 'RECORTADO', color: STATUS_COLOR.perdido };
  }
  if (right.status === 'pendiente') {
    return { text: 'EN REVISIÓN', color: PENDING_TEXT };
  }
  return { text: 'VIGENTE', color: STAMP_INK };
}

// Satori joins sibling strings into one text run, so every line gets its own box.
function row(label: string, ...values: Array<string>): Node {
  return box(
    { alignItems: 'baseline' },
    box({ width: 280, flexShrink: 0, fontSize: 24, color: MUTED }, label),
    box({ flexDirection: 'column', fontSize: 27, fontWeight: 600 }, ...values.map((value) => box({}, value))),
  );
}

export const GET: APIRoute<{ right: TrackedRight }> = async ({ props, site }) => {
  const { right } = props;
  const issued = formatDay(madridToday());
  const stamp = stampFor(right);
  const pageAddress = `${site?.host ?? ''}/derechos/${right.id}`;

  return pngResponse(
    box(
      { width: CARD_WIDTH, height: CARD_HEIGHT, background: PAPER, color: INK, fontFamily: 'Archivo' },
      // Double rule, like a printed form.
      box({ position: 'absolute', top: 22, right: 22, bottom: 22, left: 22, border: `3px solid ${INK}` }),
      box({ position: 'absolute', top: 30, right: 30, bottom: 30, left: 30, border: `1px solid ${INK}` }),
      box(
        { position: 'absolute', top: 64, right: 72, bottom: 58, left: 72, flexDirection: 'column' },
        box({ fontSize: 26, fontWeight: 600, color: MUTED }, 'Certificado de vigencia en el BOE'),
        box({ marginTop: 14, fontSize: 54, fontWeight: 800, lineHeight: 1.08, letterSpacing: -1 }, right.title),
        box(
          // Kept clear of the stamp, which sits to the right.
          { marginTop: 'auto', flexDirection: 'column', gap: 10, width: 730 },
          row(right.lawsWatched.length === 1 ? 'Norma' : 'Normas', ...right.lawsWatched.map((law) => `${law.rank} ${law.number}`)),
          row('Cambios desde el 29-N', String(right.findings.length)),
          row('Comprobado el', formatDay(watch.checkedAt.slice(0, 10))),
          row('Último diario leído', scannedThrough ? formatDay(scannedThrough) : 'Ninguno'),
        ),
        box(
          { marginTop: 22, paddingTop: 14, borderTop: `1px solid ${LINE}`, fontSize: 22, color: MUTED, justifyContent: 'space-between' },
          box({}, `Válido solo a fecha de emisión, ${issued}.`),
          box({}, pageAddress),
        ),
      ),
      box(
        {
          position: 'absolute',
          right: 84,
          bottom: 128,
          flexDirection: 'column',
          alignItems: 'center',
          padding: '12px 26px 14px',
          border: `6px solid ${stamp.color}`,
          borderRadius: 10,
          color: stamp.color,
          transform: 'rotate(-8deg)',
          opacity: 0.92,
        },
        box({ fontSize: stamp.text.length > 9 ? 46 : 58, fontWeight: 800, letterSpacing: 3, lineHeight: 1 }, stamp.text),
        box({ marginTop: 8, paddingTop: 6, borderTop: `3px solid ${stamp.color}`, fontSize: 24, fontWeight: 800, letterSpacing: 2 }, issued.toUpperCase()),
      ),
    ),
  );
};
