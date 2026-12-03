const dayFormat = new Intl.DateTimeFormat('es-ES', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'Europe/Madrid',
});

const dateTimeFormat = new Intl.DateTimeFormat('es-ES', {
  day: 'numeric',
  month: 'long',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Europe/Madrid',
});

/** "24 nov 2026" from an ISO date. Dates are read at noon UTC so the day never shifts. */
export function formatDay(isoDate: string): string {
  return dayFormat.format(new Date(`${isoDate}T12:00:00Z`)).replace('.', '');
}

/** "2 de diciembre, 22:58" in Madrid time. */
export function formatDateTime(isoTimestamp: string): string {
  return dateTimeFormat.format(new Date(isoTimestamp));
}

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

export function plural(count: number, singular: string, pluralForm: string): string {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}
