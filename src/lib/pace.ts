// The «ritmo de la motosierra» line, shared by the build and the browser, which recomputes it
// because a built page is served for a day or more. No data imports, to keep the browser bundle small.

import { ELECTION_DATE, daysBetween } from './days.ts';
import { formatDay, plural } from './format.ts';

/**
 * Last day of the legislature elected on 29 November 2026: the Constitution (art. 68.4) ends the
 * mandate four years after the election, unless the Cortes are dissolved earlier.
 */
export const LEGISLATURE_END = '2030-11-29';

/** Whole days, at least one, so a pace never reads «uno cada 0 días». */
function everyDays(days: number, count: number): number {
  return Math.max(1, Math.round(days / count));
}

export function chainsawPace(lost: number, total: number, today: string): string {
  const daysSoFar = daysBetween(ELECTION_DATE, today);
  const daysLeft = daysBetween(today, LEGISLATURE_END);
  const remaining = total - lost;
  const soFar = `${plural(lost, 'derecho', 'derechos')} en ${plural(daysSoFar, 'día', 'días')}`;

  if (remaining === 0) {
    return `Los ${total} derechos han caído en ${plural(daysSoFar, 'día', 'días')}.`;
  }
  if (daysLeft === 0) {
    return `La legislatura acabó el ${formatDay(LEGISLATURE_END)} con ${lost} de ${total} derechos perdidos.`;
  }
  const required =
    daysLeft >= remaining
      ? `uno cada ${plural(everyDays(daysLeft, remaining), 'día', 'días')}`
      : `${Math.ceil(remaining / daysLeft)} al día`;
  const deadline = `Para quitar ${lost === 0 ? `los ${total}` : `los ${remaining} que quedan`} antes de que acabe la legislatura, el ${formatDay(LEGISLATURE_END)}, tendrían que quitar ${required}.`;
  if (lost === 0) {
    return `Llevan ${soFar}. ${deadline}`;
  }
  const observedEvery = everyDays(Math.max(daysSoFar, 1), lost);
  const allGoneOn = new Date(Date.parse(ELECTION_DATE) + observedEvery * total * 86_400_000);
  const pace = lost === 1 ? '' : `, uno cada ${plural(observedEvery, 'día', 'días')}`;
  return `Llevan ${soFar}${pace}. A ese ritmo, los ${total} caerían en ${allGoneOn.getUTCFullYear()}. ${deadline}`;
}
