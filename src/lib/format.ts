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

export function plural(count: number, singular: string, pluralForm: string): string {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}

/** «Faltan 3 días» before a date, «Es hoy» on it. */
export function untilLabel(days: number): string {
  return days === 0 ? 'Es hoy' : days === 1 ? 'Falta 1 día' : `Faltan ${days} días`;
}
