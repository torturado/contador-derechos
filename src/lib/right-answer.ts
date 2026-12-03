// The «¿Todavía puedo…?» answer of one right and its share text, used by the list on the home page
// and by the right's own page.

import { ELECTION_DATE, daysBetween, madridToday } from './days.ts';
import { formatDay } from './format.ts';
import { latestRightLoss } from './status.ts';
import type { Finding, TrackedRight } from './status.ts';

export interface RightAnswer {
  /** Never «Sí.» while a change awaits review. */
  answer: 'Sí.' | 'No.' | 'Por confirmar.';
  /** The newest BOE change that cut the right, when the answer is «No.». */
  loss?: Finding;
  /** Share text with {dias} for the days since the election; none while a change awaits review. */
  shareTemplate?: string;
}

export function lawCitations(right: TrackedRight): string {
  return right.lawsWatched.map((law) => `${law.rank} ${law.number}`).join(' y ');
}

export function rightAnswer(right: TrackedRight): RightAnswer {
  const loss = latestRightLoss(right);
  if (right.status === 'perdido' && loss) {
    return {
      answer: 'No.',
      loss,
      shareTemplate: `Día {dias} desde el 29-N: ya no puedo ${right.stillCan}. Lo quitó el BOE del ${formatDay(loss.date)} (${loss.id}).`,
    };
  }
  if (right.status === 'pendiente') {
    return { answer: 'Por confirmar.' };
  }
  return {
    answer: 'Sí.',
    shareTemplate: `Día {dias} desde el 29-N y sigo pudiendo ${right.stillCan}. Comprobado en el BOE: ${lawCitations(right)}, en vigor.`,
  };
}

/** Path of the right's own page, which carries its certificate as the share card. */
export function rightPath(right: TrackedRight): string {
  return `/derechos/${right.id}/`;
}

/**
 * X share link. The build fills {dias} with today's count; the page script rebuilds the link in the
 * browser from data-share-template, so a page served days after its build stays right.
 */
export function shareHref(template: string, url: string): string {
  const text = template.replace('{dias}', String(daysBetween(ELECTION_DATE, madridToday())));
  return `https://x.com/intent/post?${new URLSearchParams({ text, url }).toString()}`;
}
