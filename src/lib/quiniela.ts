// Resolves a «quiniela del BOE» ticket: a bet that, by a given day, a right will or will not have been
// cut in the BOE. Runs in the browser; no data imports.

import { addDays, daysBetween } from './days.ts';

export interface BetRight {
  /** BOE date of the first change that cut the right, if any. */
  lossDate?: string;
  /** BOE dates of changes still awaiting a verdict. */
  pendingDates: Array<string>;
}

export interface Bet {
  /** true: «ya no podré»; false: «todavía podré». */
  cut: boolean;
  /** The day the bet is about: the right must be cut by a change published before it. */
  by: string;
  /** The day the ticket says it was filled in. Nothing verifies it. */
  madeOn: string;
}

export type BetOutcome =
  | { kind: 'nula'; lossDate: string }
  | { kind: 'recortado'; won: boolean; lossDate: string }
  | { kind: 'en_pie'; won: boolean }
  | { kind: 'por_revisar' }
  | { kind: 'por_comprobar' }
  | { kind: 'en_juego'; daysLeft: number };

/**
 * `lastDayRead` is the last BOE gazette read. A ticket only settles as «en pie» once every gazette
 * before its day has been read and none of their changes awaits review.
 */
export function resolveBet(bet: Bet, right: BetRight, lastDayRead: string | undefined, today: string): BetOutcome {
  if (right.lossDate !== undefined && right.lossDate <= bet.madeOn) {
    return { kind: 'nula', lossDate: right.lossDate };
  }
  if (right.lossDate !== undefined && right.lossDate < bet.by) {
    return { kind: 'recortado', won: bet.cut, lossDate: right.lossDate };
  }
  if (bet.by > today) {
    return { kind: 'en_juego', daysLeft: daysBetween(today, bet.by) };
  }
  if (lastDayRead === undefined || addDays(lastDayRead, 1) < bet.by) {
    return { kind: 'por_comprobar' };
  }
  if (right.pendingDates.some((date) => date < bet.by)) {
    return { kind: 'por_revisar' };
  }
  return { kind: 'en_pie', won: !bet.cut };
}

const isoDatePattern = /^\d{4}-\d{2}-\d{2}$/;

/** True for a real calendar date written as YYYY-MM-DD. */
export function isIsoDate(value: string): boolean {
  return isoDatePattern.test(value) && new Date(`${value}T12:00:00Z`).toISOString().startsWith(value);
}
