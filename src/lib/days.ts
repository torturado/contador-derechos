// Day counts shared by the build and the browser, which recomputes them because a built page is
// served for a day or more. Keep this module free of data imports so the browser bundle stays small.

/** Day of the general election; the day counts start here. */
export const ELECTION_DATE = '2026-11-29';

const isoDayFormat = new Intl.DateTimeFormat('en-CA', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  timeZone: 'Europe/Madrid',
});

/** Today's date in Madrid as YYYY-MM-DD, whatever the reader's time zone. */
export function madridToday(now: Date = new Date()): string {
  return isoDayFormat.format(now);
}

/**
 * Calendar days from one ISO date to another, never below zero (a reader's clock can run behind).
 * Both dates are read as UTC, so DST never adds or removes an hour.
 */
export function daysBetween(fromIsoDate: string, toIsoDate: string): number {
  return Math.max(0, Math.round((Date.parse(toIsoDate) - Date.parse(fromIsoDate)) / 86_400_000));
}

/** The ISO date a number of calendar days after another. */
export function addDays(isoDate: string, days: number): string {
  return new Date(Date.parse(isoDate) + days * 86_400_000).toISOString().slice(0, 10);
}
